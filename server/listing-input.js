// @ts-check
// Checks and cleans what a visitor sends for a listing. Everything else in the request is ignored.
import { httpError } from "./http.js";
import { dailyShare } from "../shared/price.js";
import { COLORS, EQUIPMENT } from "../shared/catalog.js";

export const DEFAULT_PHOTO = "/photos/journey.jpg";
const MAX_PHOTOS = 8;

/** @type {Record<string, number>} */
const DEFAULTS = { deposit: 0, mileage: 250, minAge: 18, experience: 0 };

/** @param {unknown} value */
function photoUrl(value) {
  const url = String(value || "").trim();
  if (!url) return "";
  if (/^\/photos\/[\w-]+\.(jpe?g|png|webp)$/i.test(url)) return url; // the site's own sample photos
  if (!/^https:\/\/[^\s"'<>]+$/i.test(url) || url.length > 1000)
    throw httpError(400, "Real fotonun HTTPS ünvanını daxil edin.");
  return url;
}

/**
 * @param {Record<string, any>} input
 */
export function cleanListing(input) {
  if (!input || typeof input !== "object") throw httpError(400, "Elan məlumatlarını düzgün doldurun.");
  /** @param {string} name @param {number} [max] */
  const text = (name, max = 100) => {
    const value = input[name];
    if (typeof value !== "string" || !value.trim() || value.length > max)
      throw httpError(400, "Elan məlumatlarını düzgün doldurun.");
    return value.trim();
  };
  /** @param {string} key @param {number} min @param {number} max */
  const number = (key, min, max) => {
    const raw = input[key] ?? DEFAULTS[key];
    const value = raw === "" ? NaN : Number(raw);
    if (!Number.isFinite(value) || value < min || value > max)
      throw httpError(400, "Qiymət və şərtlər düzgün deyil.");
    return value;
  };

  const brand = text("brand", 60);
  const model = text("model", 60);
  const list = Array.isArray(input.images) ? input.images : [input.image];
  if (list.length > MAX_PHOTOS) throw httpError(400, `Ən çox ${MAX_PHOTOS} foto əlavə etmək olar.`);
  const images = [...new Set(list.map(photoUrl).filter(Boolean))];
  if (!images.length) images.push(DEFAULT_PHOTO);

  // One price, per day or per month. A monthly listing keeps its daily share in `price` for sorting.
  const period = input.period === "month" ? "month" : "day";
  const monthlyPrice = period === "month" ? number("monthlyPrice", 1, 300000) : null;
  const price = period === "month" ? dailyShare(/** @type {number} */ (monthlyPrice)) : number("price", 1, 10000);

  return {
    brand,
    model,
    name: `${brand} ${model}`,
    year: number("year", 1980, new Date().getFullYear() + 1),
    period,
    price,
    monthlyPrice,
    city: text("city", 60),
    type: text("type", 60),
    fuel: text("fuel", 30),
    transmission: text("transmission", 30),
    seats: number("seats", 1, 50),
    deposit: number("deposit", 0, 100000),
    mileage: number("mileage", 1, 10000),
    minAge: number("minAge", 18, 80),
    experience: number("experience", 0, 60),
    description: String(input.description || "").trim().slice(0, 2000),
    terms: String(input.terms || "").trim().slice(0, 2000),
    // Optional: an unknown colour or equipment item is dropped, not an error.
    color: COLORS.some((c) => c.name === input.color) ? input.color : "",
    equipment: Array.isArray(input.equipment) ? EQUIPMENT.filter((item) => input.equipment.includes(item)) : [],
    image: images[0],
    images,
  };
}
