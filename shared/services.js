// @ts-check
// Paid services (bump, VIP, Premium) and balance top-up. Prices are the same as Turbo.az's public price list
// (December 2026). The site has no payment provider yet: every payment ends with "Ödəniş alınmadı" and no
// money moves. A provider is connected in server/payments.js; nothing here changes when that happens.

/** @typedef {"bump" | "vip" | "premium"} ServiceId */
/** @typedef {"card" | "balance"} PaymentMethod */
/** @typedef {{ price: number, count?: number, days?: number }} ServiceOption */

/** @type {{ id: ServiceId, options: ServiceOption[] }[]} */
export const SERVICES = [
  // "İrəli çək": the listing goes back to the top of the list, at most once in 24 hours.
  { id: "bump", options: [{ price: 3, count: 1 }, { price: 6, count: 3 }, { price: 9, count: 5 }, { price: 15, count: 10 }] },
  // VIP: shown in the VIP block and marked with the diamond.
  { id: "vip", options: [{ price: 5, days: 1 }, { price: 15, days: 5 }, { price: 25, days: 15 }, { price: 40, days: 30 }] },
  // Premium: shown first on the home page and marked with the crown.
  { id: "premium", options: [{ price: 7, days: 1 }, { price: 20, days: 5 }, { price: 45, days: 15 }, { price: 60, days: 30 }] },
];

/** @type {PaymentMethod[]} */
export const PAYMENT_METHODS = ["card", "balance"];

/** Ready amounts in the balance top-up window, in AZN. */
export const TOP_UP_AMOUNTS = [5, 10, 20, 50, 100];
export const TOP_UP_MIN = 1;
export const TOP_UP_MAX = 1000;

/** @param {string} id */
export const serviceById = (id) => SERVICES.find((service) => service.id === id) ?? null;
