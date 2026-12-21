// @ts-check
// A listing is priced either per day or per month (the owner picks one). Old listings have only a
// daily price. For sorting and the price filter, a monthly price counts as its daily share (÷ 30).

/** @typedef {"day" | "month"} PricePeriod */

/**
 * The price a listing shows, and what it is per.
 * @param {{ price: number, monthlyPrice?: number | null, period?: string }} listing
 * @returns {{ amount: number, period: PricePeriod }}
 */
export function shownPrice(listing) {
  if (listing.period === "month" && listing.monthlyPrice) return { amount: listing.monthlyPrice, period: "month" };
  return { amount: listing.price, period: "day" };
}

/** The daily share of a monthly price, used for sorting and filters. */
export function dailyShare(/** @type {number} */ monthly) {
  return Math.max(1, Math.round(monthly / 30));
}
