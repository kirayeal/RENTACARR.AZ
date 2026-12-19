// @ts-check
// GET /api/workspace  the signed-in user's owners and listings (admin: everything)
//   { owners, cars (active and paused), pending (waiting for review) }
import { db, listingRow, ownerRow } from "../server/db.js";
import { endpoint, json, httpError } from "../server/http.js";
import { requireUser } from "../server/session.js";

export function createHandler({ getDb = db } = {}) {
  return endpoint(async (req, res) => {
    if (req.method !== "GET") throw httpError(405, "Əməliyyat dəstəklənmir.");
    const user = await requireUser(req, getDb);
    const sql = await getDb();
    const owners = user.isAdmin
      ? await sql`SELECT * FROM rc_owners ORDER BY created_at DESC`
      : await sql`SELECT * FROM rc_owners WHERE account_user_id=${user.id} ORDER BY created_at DESC`;
    const rows = user.isAdmin
      ? await sql`SELECT l.*,o.name AS owner_name,o.phone,o.kind FROM rc_listings l
          JOIN rc_owners o ON o.id=l.owner_id ORDER BY l.created_at DESC`
      : await sql`SELECT l.*,o.name AS owner_name,o.phone,o.kind FROM rc_listings l
          JOIN rc_owners o ON o.id=l.owner_id WHERE o.account_user_id=${user.id} ORDER BY l.created_at DESC`;
    return json(res, 200, {
      owners: owners.map(ownerRow),
      cars: rows.filter((/** @type {any} */ row) => row.status !== "pending").map(listingRow),
      pending: rows.filter((/** @type {any} */ row) => row.status === "pending").map(listingRow),
    });
  });
}

export default createHandler();
