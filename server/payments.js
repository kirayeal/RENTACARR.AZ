// @ts-check
// Where a real payment provider is plugged in. None is connected: PAYMENT_PROVIDER is empty, so every
// payment is refused before any money moves and the visitor sees "Ödəniş alınmadı".
// To connect one: add its client here, keep its keys in the hosting's environment variables (never in code),
// and return { ok: true, redirectUrl } from startPayment.

/**
 * @param {{ kind: "service" | "topUp", amount: number, method: string, userId: string, listingId?: string, serviceId?: string }} order
 * @returns {Promise<{ ok: false, reason: "not_configured" } | { ok: true, redirectUrl: string }>}
 */
export async function startPayment(order) {
  void order;
  const provider = String(process.env.PAYMENT_PROVIDER || "").trim();
  if (!provider) return { ok: false, reason: "not_configured" };
  // A named provider without an integration written for it is treated the same way: nothing is charged.
  return { ok: false, reason: "not_configured" };
}
