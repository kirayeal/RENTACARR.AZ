// @ts-check
// POST /api/payments  { kind: "service", serviceId, option, listingId, method } or { kind: "topUp", amount, method }
// Checks the order (signed in, an active listing, known service and price) and hands it to server/payments.js.
// As on Turbo.az, anyone may promote any active listing; an owner or the admin may also promote one that is paused or waiting.
// With no payment provider connected the answer is always 402 "Ödəniş alınmadı" and nothing is charged.
import { db } from "../server/db.js";
import { endpoint, json, readBody, assertOrigin, httpError } from "../server/http.js";
import { startPayment } from "../server/payments.js";
import { limitAttempts, clientIp } from "../server/rate-limit.js";
import { requireUser } from "../server/session.js";
import { PAYMENT_METHODS, TOP_UP_MAX, TOP_UP_MIN, serviceById } from "../shared/services.js";

const FAILED = "Ödəniş alınmadı. Hesabınızdan pul çıxılmayıb.";

export function createHandler({ getDb = db } = {}) {
  return endpoint(async (req, res) => {
    if (req.method !== "POST") throw httpError(405, "Əməliyyat dəstəklənmir.");
    assertOrigin(req);
    const user = await requireUser(req, getDb);
    const sql = await getDb();
    await limitAttempts(sql, "payment", [user.id, clientIp(req)]);
    const input = await readBody(req);
    const method = String(input.method || "");
    if (!PAYMENT_METHODS.includes(/** @type {any} */ (method))) throw httpError(400, "Ödəniş üsulunu seçin.");

    /** @type {Parameters<typeof startPayment>[0]} */
    let order;
    if (input.kind === "topUp") {
      if (method !== "card") throw httpError(400, "Balansı yalnız bank kartı ilə artırmaq olar.");
      const amount = Number(input.amount);
      if (!Number.isInteger(amount) || amount < TOP_UP_MIN || amount > TOP_UP_MAX)
        throw httpError(400, `Məbləğ ${TOP_UP_MIN}–${TOP_UP_MAX} AZN arası olmalıdır.`);
      order = { kind: "topUp", amount, method, userId: user.id };
    } else if (input.kind === "service") {
      const service = serviceById(String(input.serviceId || ""));
      const option = service?.options[Number(input.option)];
      if (!service || !option) throw httpError(400, "Xidməti və müddətini seçin.");
      const listingId = String(input.listingId || "");
      const rows = await sql`SELECT l.status, o.account_user_id FROM rc_listings l JOIN rc_owners o ON o.id=l.owner_id
        WHERE l.id=${listingId}`;
      const own = rows[0] && (user.isAdmin || rows[0].account_user_id === user.id);
      if (!rows[0] || (rows[0].status !== "active" && !own)) throw httpError(404, "Elan tapılmadı.");
      order = { kind: "service", amount: option.price, method, userId: user.id, listingId, serviceId: service.id };
    } else {
      throw httpError(400, "Ödəniş növü düzgün deyil.");
    }

    const result = await startPayment(order);
    if (!result.ok) return json(res, 402, { error: FAILED, code: "payment_unavailable" });
    return json(res, 200, { redirectUrl: result.redirectUrl });
  });
}

export default createHandler();
