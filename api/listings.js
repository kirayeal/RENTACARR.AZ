// @ts-check
// GET    /api/listings                 active listings, premium first, then VIP, then newest
// GET    /api/listings?brand=BMW&...   the same, filtered and sorted on the server (keys: shared/search.js),
//                                      with &limit= and &offset= for apps that page
// GET    /api/listings?id=ID           one listing (owners and admin also see their pending/paused ones)
// POST   /api/listings                 new listing (a free account gets 1; it waits for admin review)
// PATCH  /api/listings                 { id, details?, status?, promotion?, ownerId? }
// DELETE /api/listings                 { id }
import { randomUUID } from "node:crypto";
import { db, listingRow } from "../server/db.js";
import { endpoint, json, readBody, assertOrigin, httpError, query } from "../server/http.js";
import { requireUser, optionalUser } from "../server/session.js";
import { cleanListing } from "../server/listing-input.js";
import { createOwner } from "../server/owners.js";
import { PROMOTIONS } from "../shared/catalog.js";
import { parseFilters, applyFilters, EMPTY_FILTERS } from "../shared/search.js";

const FREE_LIMIT = 1;
const STATUSES = ["active", "paused", "pending"];

export function createHandler({ getDb = db } = {}) {
  return endpoint(async (req, res) => {
    if (req.method === "GET") {
      if (!process.env.DATABASE_URL) return json(res, 200, { configured: false, total: 0, listings: [] });
      const sql = await getDb();
      const params = query(req);

      const id = params.get("id");
      if (id) {
        const rows = await sql`SELECT l.*,o.name AS owner_name,o.phone,o.kind,o.account_user_id
          FROM rc_listings l JOIN rc_owners o ON o.id=l.owner_id WHERE l.id=${id}`;
        const row = rows[0];
        if (!row) throw httpError(404, "Elan tapılmadı.");
        if (row.status !== "active") {
          const user = await optionalUser(req, getDb);
          if (!user || (!user.isAdmin && row.account_user_id !== user.id)) throw httpError(404, "Elan tapılmadı.");
        }
        return json(res, 200, { listing: listingRow(row) });
      }

      const rows = await sql`SELECT l.*,o.name AS owner_name,o.phone,o.kind
        FROM rc_listings l JOIN rc_owners o ON o.id=l.owner_id WHERE l.status='active'
        ORDER BY CASE l.promotion WHEN 'premium' THEN 2 WHEN 'vip' THEN 1 ELSE 0 END DESC, l.created_at DESC`;
      let listings = rows.map(listingRow);
      const filters = parseFilters(params);
      if (Object.keys(EMPTY_FILTERS).some((key) => params.has(key))) listings = applyFilters(listings, filters);
      const total = listings.length;
      const offset = Math.max(0, Math.floor(Number(params.get("offset")) || 0));
      const limit = Math.min(100, Math.max(1, Math.floor(Number(params.get("limit")) || 0)));
      if (params.has("limit") || params.has("offset")) listings = listings.slice(offset, offset + limit);
      return json(res, 200, { configured: true, total, listings });
    }

    const user = await requireUser(req, getDb);
    assertOrigin(req);
    const input = await readBody(req);
    const sql = await getDb();

    if (req.method === "POST") {
      const registration = await sql`SELECT user_id FROM rc_registrations WHERE user_id=${user.id}`;
      if (!registration[0]) throw httpError(409, "Əvvəlcə qeydiyyat məlumatlarını tamamlayın.");
      if (!user.isAdmin) {
        const count = await sql`SELECT COUNT(*)::INT AS n FROM rc_listings l
          JOIN rc_owners o ON o.id=l.owner_id WHERE o.account_user_id=${user.id}`;
        if (count[0].n >= FREE_LIMIT)
          throw httpError(409, "Pulsuz hesab üçün 1 elan limiti var. Əlavə elan üçün adminlə əlaqə saxlayın.");
      }
      const data = cleanListing(input);

      let owner;
      if (input.ownerId) {
        const rows = await sql`SELECT * FROM rc_owners WHERE id=${String(input.ownerId)}`;
        owner = rows[0];
        if (!owner || (!user.isAdmin && owner.account_user_id !== user.id))
          throw httpError(403, "Bu sahibin adından elan yerləşdirə bilməzsiniz.");
      } else {
        owner = await createOwner(sql, user, input);
      }

      const id = randomUUID();
      if (user.isAdmin) {
        const promotion = PROMOTIONS.includes(input.promotion) ? input.promotion : "standard";
        await sql`INSERT INTO rc_listings(id,owner_id,created_by,status,promotion,data)
          VALUES(${id},${owner.id},${user.id},'active',${promotion},${JSON.stringify(data)}::jsonb)`;
      } else {
        // The count and the insert run together, so two quick clicks cannot make two free listings.
        const results = await sql.transaction([
          sql`SELECT id FROM rc_users WHERE id=${user.id} FOR UPDATE`,
          sql`INSERT INTO rc_listings(id,owner_id,created_by,status,promotion,data)
            SELECT ${id},${owner.id},${user.id},'pending','standard',${JSON.stringify(data)}::jsonb
            WHERE (SELECT COUNT(*) FROM rc_listings l JOIN rc_owners o ON o.id=l.owner_id WHERE o.account_user_id=${user.id})<${FREE_LIMIT}
            RETURNING id`,
        ]);
        if (!results[1].length) throw httpError(409, "Pulsuz hesab üçün 1 elan limiti var.");
      }
      return json(res, 201, { id, status: user.isAdmin ? "active" : "pending" });
    }

    if (req.method !== "PATCH" && req.method !== "DELETE") throw httpError(405, "Əməliyyat dəstəklənmir.");
    const rows = await sql`SELECT l.*,o.account_user_id FROM rc_listings l
      JOIN rc_owners o ON o.id=l.owner_id WHERE l.id=${String(input.id || "")}`;
    const listing = rows[0];
    if (!listing) throw httpError(404, "Elan tapılmadı.");
    if (!user.isAdmin && listing.account_user_id !== user.id) throw httpError(403, "Bu elanı idarə edə bilməzsiniz.");

    if (req.method === "DELETE") {
      await sql`DELETE FROM rc_listings WHERE id=${listing.id}`;
      return json(res, 200, { ok: true });
    }

    let { status, promotion, data, owner_id: ownerId } = listing;
    if (input.ownerId && input.ownerId !== ownerId) {
      if (!user.isAdmin) throw httpError(403, "Sahibi yalnız admin dəyişə bilər.");
      const target = await sql`SELECT id FROM rc_owners WHERE id=${String(input.ownerId)}`;
      if (!target[0]) throw httpError(400, "Sahib tapılmadı.");
      ownerId = target[0].id;
    }
    if (input.details) {
      data = cleanListing(input.details);
      if (!user.isAdmin) status = "pending"; // an edited listing is reviewed again
    }
    if (input.status !== undefined) {
      if (!STATUSES.includes(input.status)) throw httpError(400, "Status düzgün deyil.");
      if (!user.isAdmin && input.status === "active") throw httpError(403, "Elanı yalnız admin təsdiqləyə bilər.");
      status = input.status;
    }
    if (input.promotion !== undefined) {
      if (!user.isAdmin) throw httpError(403, "Təqdimatı yalnız admin dəyişə bilər.");
      if (!PROMOTIONS.includes(input.promotion)) throw httpError(400, "Təqdimat düzgün deyil.");
      promotion = input.promotion;
    }
    await sql`UPDATE rc_listings SET owner_id=${ownerId},status=${status},promotion=${promotion},
      data=${JSON.stringify(data)}::jsonb WHERE id=${listing.id}`;
    return json(res, 200, { ok: true, status });
  });
}

export default createHandler();
