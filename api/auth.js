// @ts-check
// GET  /api/auth?action=config   Google sign-in settings (and a one-time nonce)
// GET  /api/auth?action=session  the signed-in user, or null
// POST /api/auth?action=login    Google sign-in with an ID token
// POST /api/auth?action=logout   signs out
import { OAuth2Client } from "google-auth-library";
import { endpoint, json, readBody, assertOrigin, httpError, query } from "../server/http.js";
import { db } from "../server/db.js";
import {
  googleConfigured, issueNonce, readCookie, verify, startSession, endSession, setCookie, optionalUser, isAdminEmail,
} from "../server/session.js";
import { linkWaitingOwners } from "../server/owners.js";

/** @type {OAuth2Client | undefined} */
let googleClient;

/** @param {string} credential */
async function verifyGoogle(credential) {
  googleClient ||= new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
  return ticket.getPayload();
}

export function createHandler({ getDb = db, verifyCredential = verifyGoogle } = {}) {
  return endpoint(async (req, res) => {
    const action = query(req).get("action") || "session";

    if (req.method === "GET" && action === "config") {
      const enabled = googleConfigured();
      return json(res, 200, {
        enabled,
        clientId: enabled ? process.env.GOOGLE_CLIENT_ID : null,
        nonce: enabled ? issueNonce(res) : null,
      });
    }
    if (req.method === "GET" && action === "session") return json(res, 200, { user: await optionalUser(req, getDb) });

    if (req.method !== "POST") throw httpError(405, "Əməliyyat dəstəklənmir.");
    assertOrigin(req);

    if (action === "logout") {
      endSession(res);
      return json(res, 200, { user: null });
    }
    if (action !== "login") throw httpError(404, "Səhifə tapılmadı.");
    if (!googleConfigured()) throw httpError(503, "Google girişi hələ aktivləşdirilməyib.");

    const input = await readBody(req);
    if (typeof input.credential !== "string" || input.credential.length > 12000)
      throw httpError(400, "Google təsdiqi çatışmır.");
    const nonce = verify(readCookie(req, "rc_nonce"));
    if (nonce?.purpose !== "nonce") throw httpError(401, "Giriş sorğusunun vaxtı bitib. Yenidən cəhd edin.");

    /** @type {Record<string, any> | undefined} */
    let payload;
    try {
      payload = await verifyCredential(input.credential);
    } catch {
      throw httpError(401, "Google hesabı təsdiqlənmədi.");
    }
    if (payload?.email_verified !== true || !payload.sub || payload.nonce !== nonce.nonce || !payload.email)
      throw httpError(401, "Google hesabı təsdiqlənmədi.");

    const email = String(payload.email).toLowerCase();
    const name = String(payload.name || email).slice(0, 100);
    const sql = await getDb();
    const existing = await sql`SELECT * FROM rc_users WHERE email=${email}`;
    const id = existing[0]?.id || String(payload.sub);
    if (!existing[0]) await sql`INSERT INTO rc_users(id,email,name) VALUES(${id},${email},${name})`;
    await sql`UPDATE rc_credentials SET email_verified=TRUE WHERE user_id=${id}`;
    await linkWaitingOwners(sql, id, email);

    startSession(res, { method: "google", id, email, name, sessionVersion: existing[0]?.session_version || 0 });
    setCookie(res, "rc_nonce", "", 0);
    return json(res, 200, { user: { id, email, name, isAdmin: isAdminEmail(email) } });
  });
}

export default createHandler();
