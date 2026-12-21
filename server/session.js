// @ts-check
// Sign-in sessions: a signed cookie (rc_session) checked against the user's session_version,
// so a password reset signs every other device out.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { httpError } from "./http.js";

/** The one account that gets the admin panel. */
/** Admin hesabının poçtu: serverdə ADMIN_EMAIL ilə dəyişilə bilər. */
export const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || "rentacarr.az@gmail.com").trim().toLowerCase();
const DAY = 24 * 60 * 60 * 1000;

/** @param {unknown} email */
export const isAdminEmail = (email) => String(email || "").trim().toLowerCase() === ADMIN_EMAIL;

/** Email and password accounts need a database and a long secret. */
export const accountsConfigured = () =>
  Boolean(process.env.DATABASE_URL && (process.env.AUTH_SECRET?.length || 0) >= 32);

/** Google sign-in is off unless it is switched on and fully set up. */
export const googleConfigured = () =>
  Boolean(process.env.GOOGLE_LOGIN_ENABLED === "true" && process.env.GOOGLE_CLIENT_ID && accountsConfigured());

/**
 * @param {{ headers: Record<string, any> }} req
 * @param {string} name
 */
export function readCookie(req, name) {
  const entry = String(req.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(name + "="));
  return entry?.slice(name.length + 1) || "";
}

/** @param {string} text */
function signature(text) {
  const key = process.env.AUTH_SECRET;
  if (!key || key.length < 32) throw new Error("AUTH_SECRET is missing or shorter than 32 characters");
  return createHmac("sha256", key).update(text).digest("base64url");
}

/**
 * HMAC (hex) with the site secret, for stored keys that must not reveal an email, IP or code.
 * @param {string} text
 */
export function secretHash(text) {
  signature(""); // throws the same clear error when the secret is missing
  return createHmac("sha256", /** @type {string} */ (process.env.AUTH_SECRET)).update(text).digest("hex");
}

/** @param {Record<string, unknown>} value */
export function sign(value) {
  const text = Buffer.from(JSON.stringify(value)).toString("base64url");
  return text + "." + signature(text);
}

/** @param {string} token @returns {Record<string, any> | null} */
export function verify(token) {
  try {
    const [text, sig, ...extra] = String(token).split(".");
    if (extra.length || !sig) return null;
    const expected = Buffer.from(signature(text));
    const actual = Buffer.from(sig);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const value = JSON.parse(Buffer.from(text, "base64url").toString());
    if (!Number.isFinite(value.exp) || value.exp <= Date.now()) return null;
    return value;
  } catch {
    return null;
  }
}

/**
 * @typedef {{ id: string, email: string, name: string, isAdmin: boolean, sessionVersion: number }} SessionUser
 */

/**
 * The signed-in user from the cookie, without a database check.
 * @param {{ headers: Record<string, any> }} req
 * @returns {SessionUser | null}
 */
export function readSession(req) {
  const value = verify(readCookie(req, "rc_session"));
  if (value?.purpose !== "session" || typeof value.sub !== "string" || !value.email) return null;
  return {
    id: value.sub,
    email: String(value.email).endsWith("@phone.invalid") ? "" : value.email,
    name: value.name || "",
    // Admin rights need a Google sign-in or a verified email, never a bare password.
    isAdmin:
      (value.method === "google" || (value.method === "password" && value.emailVerified === true)) &&
      isAdminEmail(value.email),
    sessionVersion: value.sessionVersion || 0,
  };
}

/**
 * @param {import("node:http").ServerResponse} res
 * @param {string} name
 * @param {string} value
 * @param {number} maxAge seconds
 */
export function setCookie(res, name, value, maxAge) {
  const secure = process.env.VERCEL || process.env.NODE_ENV === "production";
  const next = `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
  const previous = res.getHeader("Set-Cookie");
  res.setHeader(
    "Set-Cookie",
    previous ? [...(Array.isArray(previous) ? previous : [String(previous)]), next] : next,
  );
}

/**
 * Starts a session and returns the cookie's token.
 * @param {import("node:http").ServerResponse} res
 * @param {{ method: "google" | "password", id: string, email: string, name: string, sessionVersion?: number, emailVerified?: boolean }} user
 */
export function startSession(res, user) {
  const token = sign({
    purpose: "session",
    method: user.method,
    sub: user.id,
    email: user.email,
    name: user.name,
    emailVerified: user.emailVerified ?? user.method === "google",
    sessionVersion: user.sessionVersion || 0,
    exp: Date.now() + DAY,
  });
  setCookie(res, "rc_session", token, DAY / 1000);
  return token;
}

/** @param {import("node:http").ServerResponse} res */
export function endSession(res) {
  setCookie(res, "rc_session", "", 0);
  setCookie(res, "rc_nonce", "", 0);
}

/** A one-time value for Google sign-in, kept in a short cookie. @param {import("node:http").ServerResponse} res */
export function issueNonce(res) {
  const nonce = randomBytes(24).toString("hex");
  setCookie(res, "rc_nonce", sign({ purpose: "nonce", nonce, exp: Date.now() + 10 * 60 * 1000 }), 600);
  return nonce;
}

/**
 * The signed-in user, checked against the database.
 * @param {{ headers: Record<string, any> }} req
 * @param {() => Promise<any>} getDb
 * @returns {Promise<SessionUser>}
 */
export async function requireUser(req, getDb) {
  const user = readSession(req);
  if (!user) throw httpError(401, "Daxil olmaq tələb olunur.");
  const sql = await getDb();
  const rows = await sql`SELECT session_version FROM rc_users WHERE id=${user.id}`;
  if (!rows[0] || rows[0].session_version !== user.sessionVersion)
    throw httpError(401, "Sessiya bitib. Yenidən daxil olun.");
  return user;
}

/**
 * Like requireUser, but answers null instead of an error.
 * @param {{ headers: Record<string, any> }} req
 * @param {() => Promise<any>} getDb
 */
export async function optionalUser(req, getDb) {
  if (!readSession(req)) return null;
  try {
    return await requireUser(req, getDb);
  } catch (error) {
    if (/** @type {{ status?: number }} */ (error).status === 401) return null;
    throw error;
  }
}
