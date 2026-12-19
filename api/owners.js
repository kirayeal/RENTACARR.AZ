// @ts-check
// PATCH /api/owners { id, owner, phone, ownerKind, ownerEmail? }  edits an owner (company or person) profile.
import { db } from "../server/db.js";
import { endpoint, json, readBody, assertOrigin, httpError } from "../server/http.js";
import { requireUser } from "../server/session.js";
import { ownerInput, ownerAccount } from "../server/owners.js";

export function createHandler({ getDb = db } = {}) {
  return endpoint(async (req, res) => {
    if (req.method !== "PATCH") throw httpError(405, "Əməliyyat dəstəklənmir.");
    const user = await requireUser(req, getDb);
    assertOrigin(req);
    const input = await readBody(req);
    const sql = await getDb();
    const rows = await sql`SELECT * FROM rc_owners WHERE id=${String(input.id || "")}`;
    const owner = rows[0];
    if (!owner) throw httpError(404, "Sahib tapılmadı.");
    if (!user.isAdmin && owner.account_user_id !== user.id) throw httpError(403, "Bu profili idarə edə bilməzsiniz.");
    const next = ownerInput(input, user);
    // An admin's edit never unlinks an owner from the account it already belongs to.
    const account = (await ownerAccount(sql, user, next.expectedEmail)) || owner.account_user_id;
    await sql`UPDATE rc_owners SET name=${next.name},phone=${next.phone},kind=${next.kind},
      expected_email=${next.expectedEmail || null},account_user_id=${account} WHERE id=${owner.id}`;
    return json(res, 200, { ok: true });
  });
}

export default createHandler();
