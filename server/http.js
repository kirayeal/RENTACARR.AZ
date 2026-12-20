// @ts-check
// Small helpers every /api handler uses: JSON answers, errors, body reading and the same-origin check.

/** Largest JSON body an endpoint accepts, in bytes. */
const MAX_BODY = 20000;

/**
 * An error whose message is safe to show to the visitor.
 * @param {number} status HTTP status code
 * @param {string} message Azerbaijani text shown on the site
 */
export function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

/**
 * @param {import("node:http").ServerResponse} res
 * @param {number} status
 * @param {unknown} data
 */
export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

/**
 * Writes to the API only come from this site's own pages.
 * The Origin header must name this site. Browsers that leave Origin out of a same-site request still send
 * Sec-Fetch-Site, so "same-origin" there is accepted too; a request with neither is refused.
 * @param {import("node:http").IncomingMessage} req
 */
export function assertOrigin(req) {
  const origin = req.headers.origin;
  const protocol = process.env.VERCEL
    ? "https"
    : String(req.headers["x-forwarded-proto"] || "http").split(",")[0];
  const sameSite = origin ? origin === `${protocol}://${req.headers.host}` : req.headers["sec-fetch-site"] === "same-origin";
  if (!sameSite) throw httpError(403, "Sorğu mənbəyi təsdiqlənmədi.");
}

/**
 * Reads the JSON body (Vercel may have parsed it already).
 * @param {import("node:http").IncomingMessage & { body?: unknown }} req
 * @returns {Promise<Record<string, any>>}
 */
export async function readBody(req) {
  if (req.body && typeof req.body === "object") return /** @type {Record<string, any>} */ (req.body);
  /** @type {Buffer[]} */
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw httpError(413, "Sorğu çox böyükdür.");
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString() || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("not an object");
    return value;
  } catch {
    throw httpError(400, "Məlumat formatı düzgün deyil.");
  }
}

/**
 * The query string of a request as URLSearchParams.
 * @param {import("node:http").IncomingMessage} req
 */
export function query(req) {
  return new URL(req.url || "/", "http://local").searchParams;
}

/**
 * Wraps a handler so that every failure becomes a JSON error with a readable message.
 * Unexpected errors never leak their details to the visitor.
 * @param {(req: any, res: import("node:http").ServerResponse) => Promise<unknown>} handler
 */
export function endpoint(handler) {
  return async (/** @type {any} */ req, /** @type {import("node:http").ServerResponse} */ res) => {
    try {
      res.setHeader("X-Content-Type-Options", "nosniff");
      await handler(req, res);
    } catch (error) {
      const status = /** @type {{ status?: number }} */ (error).status;
      if (!status) console.error(error);
      json(res, status || 503, {
        error: status
          ? /** @type {Error} */ (error).message
          : "Xidmət hazırda əlçatan deyil. Bir az sonra yenidən yoxlayın.",
      });
    }
  };
}

/** @param {unknown} value */
export function validEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 ? email : "";
}
