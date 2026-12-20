// Azerbaijani mobile numbers. The phone is contact information only (it is never a way to sign in).
// Stored form: "+994501234567". Shown form: PHONE_EXAMPLE in shared/site.js.
import { PHONE_EXAMPLE } from "./site.js";

const OPERATORS = ["10", "50", "51", "55", "60", "70", "77", "99"];

/**
 * Turns what a person typed into the stored form, or throws when it is not an Azerbaijani mobile number.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizePhone(value) {
  const digits = String(value ?? "").replace(/\D/g, "");
  const full =
    digits.length === 10 && digits.startsWith("0") ? "994" + digits.slice(1) : digits.length === 9 ? "994" + digits : digits;
  const operator = full.slice(3, 5);
  if (full.length !== 12 || !full.startsWith("994") || !OPERATORS.includes(operator)) {
    throw new Error(`Azərbaycan mobil nömrəsini düzgün daxil edin: ${PHONE_EXAMPLE}`);
  }
  return "+" + full;
}

/**
 * @param {string | null | undefined} value stored phone
 * @returns {string}
 */
export function formatPhone(value) {
  const d = String(value ?? "").replace(/\D/g, "");
  if (d.length !== 12) return String(value ?? "");
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}
