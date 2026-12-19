// @ts-check
// Database connection (Neon Postgres) and the shape of the tables.
// The tables are the same as in RENTACARR.AZ v1, so the live data keeps working without a migration.
import { neon } from "@neondatabase/serverless";
import { httpError } from "./http.js";

/** @typedef {any} Sql  Neon's tagged-template query function (PGlite's wrapper in tests). */

/** @type {Sql | undefined} */
let connection;
/** @type {Promise<void> | null} */
let prepared = null;

/** @returns {Promise<Sql>} */
export async function db() {
  if (!process.env.DATABASE_URL) throw httpError(503, "Verilənlər bazası hələ qoşulmayıb.");
  if (!connection) connection = neon(process.env.DATABASE_URL);
  if (!prepared)
    prepared = prepareSchema(connection).catch((error) => {
      prepared = null;
      throw error;
    });
  await prepared;
  return connection;
}

/**
 * Creates the tables when they are missing. Safe to run on every cold start.
 * @param {Sql} sql
 */
export async function prepareSchema(sql) {
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(621340881)`,
    sql`CREATE TABLE IF NOT EXISTS rc_users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
    sql`ALTER TABLE rc_users ADD COLUMN IF NOT EXISTS session_version INT NOT NULL DEFAULT 0`,
    sql`CREATE TABLE IF NOT EXISTS rc_credentials (user_id TEXT PRIMARY KEY REFERENCES rc_users(id),password_hash TEXT NOT NULL,email_verified BOOLEAN NOT NULL DEFAULT FALSE)`,
    sql`CREATE TABLE IF NOT EXISTS rc_email_codes (email TEXT NOT NULL,purpose TEXT NOT NULL,code_hash TEXT NOT NULL,expires_at TIMESTAMPTZ NOT NULL,attempts INT NOT NULL DEFAULT 0,PRIMARY KEY(email,purpose))`,
    sql`CREATE TABLE IF NOT EXISTS rc_account_limits (key TEXT PRIMARY KEY,count INT NOT NULL,started_at TIMESTAMPTZ NOT NULL)`,
    sql`CREATE TABLE IF NOT EXISTS rc_registrations (user_id TEXT PRIMARY KEY REFERENCES rc_users(id), name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('company','person')))`,
    sql`CREATE TABLE IF NOT EXISTS rc_owners (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('company','person')), expected_email TEXT, account_user_id TEXT REFERENCES rc_users(id), created_by TEXT NOT NULL REFERENCES rc_users(id), admin_managed BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
    sql`CREATE TABLE IF NOT EXISTS rc_listings (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES rc_owners(id), created_by TEXT NOT NULL REFERENCES rc_users(id), status TEXT NOT NULL CHECK (status IN ('pending','active','paused')), promotion TEXT NOT NULL DEFAULT 'standard' CHECK (promotion IN ('standard','vip','premium')), data JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
    sql`CREATE INDEX IF NOT EXISTS rc_listings_owner_idx ON rc_listings(owner_id)`,
  ]);
}

/** @param {unknown} value */
function isoDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * One listing as the API returns it (see docs/API.md).
 * @param {Record<string, any>} row  rc_listings joined with owner_name, phone, kind
 */
export function listingRow(row) {
  const data = row.data || {};
  const images = Array.isArray(data.images) && data.images.length ? data.images : [data.image || "/photos/journey.jpg"];
  return {
    ...data,
    image: images[0],
    images,
    id: row.id,
    ownerId: row.owner_id,
    owner: row.owner_name,
    phone: row.phone,
    company: row.kind === "company",
    vip: row.promotion !== "standard",
    promotion: row.promotion,
    paused: row.status === "paused",
    status: row.status,
    createdAt: isoDate(row.created_at),
    demo: false,
  };
}

/** @param {Record<string, any>} row */
export function ownerRow(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    kind: row.kind,
    expectedEmail: row.expected_email,
    accountId: row.account_user_id,
  };
}

