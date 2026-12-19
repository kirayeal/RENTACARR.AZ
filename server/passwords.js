// @ts-check
// Password hashing (scrypt) and the 6-digit email codes.
import { scrypt, randomBytes, timingSafeEqual, randomInt } from "node:crypto";
import { promisify } from "node:util";
import { secretHash } from "./session.js";

const derive = /** @type {(password: string, salt: string, length: number) => Promise<Buffer>} */ (promisify(scrypt));

/** @param {unknown} value @returns {value is string} */
export const validPassword = (value) => typeof value === "string" && value.length >= 8 && value.length <= 128;

/** @param {string} value */
export async function hashPassword(value) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(value, salt, 64);
  return `scrypt:${salt}:${hash.toString("hex")}`;
}

/** @param {unknown} value @param {string} encoded */
export async function checkPassword(value, encoded) {
  try {
    const [method, salt, hex] = encoded.split(":");
    if (method !== "scrypt" || !validPassword(value)) return false;
    const expected = Buffer.from(hex, "hex");
    const actual = await derive(value, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export const newCode = () => String(randomInt(100000, 1000000));

/** @param {string} email @param {string} purpose @param {string} code */
export const codeHash = (email, purpose, code) => secretHash(`${email}:${purpose}:${code}`);
