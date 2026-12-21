// Catalog search: the filter object, its URL form (?brand=BMW&priceMax=100…) and the pure filtering/sorting.
// The web site keeps the filters in the address bar, so a search can be shared or saved; a mobile app can
// send the same keys.
import { BRAND_ALIASES } from "./catalog.js";
import { shownPrice } from "./price.js";

/**
 * @typedef {{
 *   brand: string, model: string, city: string, category: string, transmission: string, fuel: string,
 *   owner: "" | "company" | "person", period: "" | "day" | "month", priceMin: string, priceMax: string,
 *   yearMin: string, yearMax: string,
 *   seats: string, noDeposit: boolean, sort: string
 * }} Filters
 */

export const SORTS = ["promoted", "newest", "priceAsc", "priceDesc", "yearDesc"];

/** @type {Filters} */
export const EMPTY_FILTERS = Object.freeze({
  brand: "", model: "", city: "", category: "", transmission: "", fuel: "", owner: "", period: "",
  priceMin: "", priceMax: "", yearMin: "", yearMax: "", seats: "", noDeposit: false, sort: "promoted",
});

const TEXT_KEYS = ["brand", "model", "city", "category", "transmission", "fuel"];
const NUMBER_KEYS = ["priceMin", "priceMax", "yearMin", "yearMax", "seats"];

/**
 * @param {URLSearchParams | string | Record<string, unknown> | null | undefined} input
 * @returns {Filters}
 */
export function parseFilters(input) {
  const get = (/** @type {string} */ key) => {
    if (!input) return "";
    if (typeof input === "string") return new URLSearchParams(input).get(key) ?? "";
    if (input instanceof URLSearchParams) return input.get(key) ?? "";
    const v = input[key];
    return typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? String(v) : "";
  };
  /** @type {Record<string, unknown>} */
  const out = { ...EMPTY_FILTERS };
  for (const key of TEXT_KEYS) out[key] = get(key).trim().slice(0, 60);
  for (const key of NUMBER_KEYS) {
    const n = Number(get(key));
    out[key] = get(key) !== "" && Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : "";
  }
  const owner = get("owner");
  out.owner = owner === "company" || owner === "person" ? owner : "";
  const period = get("period");
  out.period = period === "day" || period === "month" ? period : "";
  out.noDeposit = ["1", "true"].includes(get("noDeposit"));
  const sort = get("sort");
  out.sort = SORTS.includes(sort) ? sort : "promoted";
  return /** @type {Filters} */ (out);
}

/**
 * Only the keys that differ from the empty filters, in a stable order.
 * @param {Partial<Filters>} filters
 * @returns {string} query string without "?"
 */
export function filtersToQuery(filters) {
  const params = new URLSearchParams();
  for (const [key, empty] of Object.entries(EMPTY_FILTERS)) {
    const value = /** @type {Record<string, unknown>} */ (filters)[key];
    if (value === undefined || value === empty || value === "" || value === false) continue;
    params.set(key, value === true ? "1" : String(value));
  }
  return params.toString();
}

/** @param {Partial<Filters>} filters */
export function activeFilterCount(filters) {
  return Object.entries(EMPTY_FILTERS).filter(([key, empty]) => key !== "sort" && /** @type {Record<string, unknown>} */ (filters)[key] !== empty && /** @type {Record<string, unknown>} */ (filters)[key] !== "").length;
}

/** Lower-case, Azerbaijani letters folded (ə→e, ı→i, ş→s …), punctuation to spaces. */
export function foldText(/** @type {unknown} */ value) {
  return String(value ?? "")
    .toLocaleLowerCase("az")
    .replace(/ı/g, "i")
    .replace(/ə/g, "e")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * Does the option (a brand or a city) match what was typed? Every typed word must appear.
 * @param {string} option
 * @param {string} query
 */
export function optionMatches(option, query) {
  const words = foldText(query).split(" ").filter(Boolean);
  const aliases = /** @type {Record<string, string[]>} */ (BRAND_ALIASES)[option] ?? [];
  const haystack = foldText([option, ...aliases].join(" "));
  return words.every((w) => haystack.includes(w));
}

/** @param {{promotion?: string}} listing */
export const promotionRank = (listing) => (listing.promotion === "premium" ? 2 : listing.promotion === "vip" ? 1 : 0);

const time = (/** @type {{createdAt?: string}} */ l) => Date.parse(l.createdAt ?? "") || 0;

/**
 * The price range is read in the chosen period: with "Aylıq" it is compared to the monthly price,
 * otherwise to the daily price (a monthly listing counts by its daily share).
 * @template {{brand: string, model?: string, name: string, city: string, type: string, transmission: string,
 *   fuel: string, company: boolean, price: number, monthlyPrice?: number | null, period?: string, year: number, seats: number, deposit: number | null,
 *   promotion?: string, paused?: boolean, createdAt?: string | null}} L
 * @param {L[]} listings
 * @param {Filters} f
 * @returns {L[]}
 */
export function applyFilters(listings, f) {
  const n = (/** @type {string} */ v) => (v === "" ? null : Number(v));
  const priceMin = n(f.priceMin), priceMax = n(f.priceMax), yearMin = n(f.yearMin), yearMax = n(f.yearMax), seats = n(f.seats);
  const model = foldText(f.model);
  const priceOf = (/** @type {L} */ l) => (f.period === "month" ? shownPrice(l).amount : l.price);
  const result = listings.filter((l) =>
    !l.paused &&
    (!f.period || shownPrice(l).period === f.period) &&
    (!f.brand || l.brand === f.brand) &&
    (!model || foldText(`${l.name} ${l.model ?? ""}`).includes(model)) &&
    (!f.city || l.city === f.city) &&
    (!f.category || l.type === f.category) &&
    (!f.transmission || l.transmission === f.transmission) &&
    (!f.fuel || l.fuel === f.fuel) &&
    (!f.owner || (f.owner === "company") === Boolean(l.company)) &&
    (priceMin === null || priceOf(l) >= priceMin) &&
    (priceMax === null || priceOf(l) <= priceMax) &&
    (yearMin === null || l.year >= yearMin) &&
    (yearMax === null || l.year <= yearMax) &&
    (seats === null || Number(l.seats) >= seats) &&
    (!f.noDeposit || !l.deposit),
  );
  return sortListings(result, f.sort);
}

/**
 * @template {{price: number, year: number, promotion?: string, createdAt?: string | null}} L
 * @param {L[]} listings
 * @param {string} sort
 * @returns {L[]}
 */
export function sortListings(listings, sort) {
  const list = [...listings];
  const compare = {
    newest: (/** @type {L} */ a, /** @type {L} */ b) => time(b) - time(a),
    priceAsc: (/** @type {L} */ a, /** @type {L} */ b) => a.price - b.price,
    priceDesc: (/** @type {L} */ a, /** @type {L} */ b) => b.price - a.price,
    yearDesc: (/** @type {L} */ a, /** @type {L} */ b) => b.year - a.year,
    promoted: (/** @type {L} */ a, /** @type {L} */ b) => promotionRank(b) - promotionRank(a) || time(b) - time(a),
  }[sort] ?? ((/** @type {L} */ a, /** @type {L} */ b) => promotionRank(b) - promotionRank(a) || time(b) - time(a));
  return list.sort(compare);
}
