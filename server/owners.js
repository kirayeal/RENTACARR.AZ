// @ts-check
// Who a listing belongs to (rc_owners) and the shared input checks for an owner.
import { randomUUID } from "node:crypto";
import { normalizePhone } from "../shared/phone.js";
import { httpError, validEmail } from "./http.js";

/** @param {unknown} value */
export function ownerPhone(value) {
  try {
    return normalizePhone(value);
  } catch {
    throw httpError(400, "Telefon nömrəsini düzgün daxil edin.");
  }
}

/**
 * Name, phone, kind and (admin only) the email that later links the owner to an account.
 * @param {Record<string, any>} input  { owner, phone, ownerKind, ownerEmail }
 * @param {import("./session.js").SessionUser} user
 */
export function ownerInput(input, user) {
  const name = String(input.owner || "").trim().slice(0, 80);
  if (!name) throw httpError(400, "Sahibin adını daxil edin.");
  const phone = ownerPhone(input.phone);
  const kind = input.ownerKind === "company" ? "company" : "person";
  const rawEmail = user.isAdmin ? String(input.ownerEmail || "").trim() : user.email;
  const expectedEmail = rawEmail ? validEmail(rawEmail) : "";
  if (rawEmail && !expectedEmail) throw httpError(400, "E-poçt ünvanını düzgün daxil edin.");
  return { name, phone, kind, expectedEmail };
}

/**
 * The account an owner belongs to: the user themselves, or (for admin) the account with the given email.
 * @param {any} sql
 * @param {import("./session.js").SessionUser} user
 * @param {string} expectedEmail
 * @returns {Promise<string | null>}
 */
export async function ownerAccount(sql, user, expectedEmail) {
  if (!user.isAdmin) return user.id;
  if (!expectedEmail) return null;
  const found = await sql`SELECT id FROM rc_users WHERE email=${expectedEmail}`;
  return found[0]?.id || null;
}

/**
 * @param {any} sql
 * @param {import("./session.js").SessionUser} user
 * @param {Record<string, any>} input
 */
export async function createOwner(sql, user, input) {
  const owner = ownerInput(input, user);
  const account = await ownerAccount(sql, user, owner.expectedEmail);
  const rows = await sql`INSERT INTO rc_owners(id,name,phone,kind,expected_email,account_user_id,created_by,admin_managed)
    VALUES(${randomUUID()},${owner.name},${owner.phone},${owner.kind},${owner.expectedEmail || null},${account},${user.id},${user.isAdmin})
    RETURNING *`;
  return rows[0];
}

/**
 * When an account signs in for the first time, the admin's owner profiles waiting for that email join it.
 * @param {any} sql
 * @param {string} userId
 * @param {string} email
 */
export async function linkWaitingOwners(sql, userId, email) {
  await sql`UPDATE rc_owners SET account_user_id=${userId}
    WHERE account_user_id IS NULL AND admin_managed=TRUE AND LOWER(expected_email)=${email}`;
}
