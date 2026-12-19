// @ts-check
// Email and password accounts.
// GET  /api/account?action=config  { enabled, recoveryEnabled }
// POST /api/account?action=signup  { email, password, name, phone, kind, company? }
// POST /api/account?action=login   { email, password }
// POST /api/account?action=forgot  { email }                -> a 6-digit code by email
// POST /api/account?action=reset   { email, code, password } -> new password, other devices signed out
// POST /api/account?action=verify  { email, code }           -> email confirmed (needed for the admin account)
import { randomUUID } from "node:crypto";
import { db } from "../server/db.js";
import { endpoint, json, readBody, assertOrigin, httpError, query, validEmail } from "../server/http.js";
import { accountsConfigured, startSession, readSession, isAdminEmail } from "../server/session.js";
import { hashPassword, checkPassword, validPassword, newCode, codeHash } from "../server/passwords.js";
import { sendCode, mailConfigured } from "../server/mail.js";
import { limitAttempts, clientIp } from "../server/rate-limit.js";
import { ownerPhone, linkWaitingOwners } from "../server/owners.js";

/** @type {Promise<string> | undefined} */
let dummyHash;

export function createHandler({ getDb = db, deliver = sendCode, canMail = mailConfigured } = {}) {
  return endpoint(async (req, res) => {
    const action = query(req).get("action") || "config";
    if (req.method === "GET" && action === "config")
      return json(res, 200, { enabled: accountsConfigured(), recoveryEnabled: accountsConfigured() && canMail() });

    if (req.method !== "POST") throw httpError(405, "Əməliyyat dəstəklənmir.");
    assertOrigin(req);
    if (!accountsConfigured()) throw httpError(503, "Hesab xidməti üçün verilənlər bazası hələ qoşulmayıb.");

    const input = await readBody(req);
    const email = validEmail(input.email);
    if (!email) throw httpError(400, "E-poçt ünvanını düzgün daxil edin.");
    const sql = await getDb();
    await limitAttempts(sql, action, [email, clientIp(req)]);

    /** Signs in and answers with the session user. @param {Record<string, any>} user @param {boolean} verified */
    const signIn = (user, verified) => {
      const token = startSession(res, {
        method: "password", id: user.id, email: user.email, name: user.name,
        emailVerified: verified, sessionVersion: user.session_version || 0,
      });
      return json(res, 200, { user: readSession({ headers: { cookie: "rc_session=" + token } }) });
    };

    /** @param {"verify" | "reset"} purpose */
    const deliverCode = async (purpose) => {
      if (!canMail()) throw httpError(503, "Bərpa məktubu üçün e-poçt xidməti hələ qoşulmayıb.");
      const code = newCode();
      await sql`INSERT INTO rc_email_codes(email,purpose,code_hash,expires_at,attempts)
        VALUES(${email},${purpose},${codeHash(email, purpose, code)},NOW()+INTERVAL '10 minutes',0)
        ON CONFLICT(email,purpose) DO UPDATE SET code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0`;
      try {
        await deliver(email, code, purpose);
      } catch {
        await sql`DELETE FROM rc_email_codes WHERE email=${email} AND purpose=${purpose}`;
        throw httpError(503, "E-poçt göndərilmədi. Bir az sonra yenidən cəhd edin.");
      }
    };

    if (action === "signup") {
      if (!validPassword(input.password)) throw httpError(400, "Şifrə 8–128 simvol olmalıdır.");
      const name = String(input.name || "").trim();
      if (!name || name.length > 100) throw httpError(400, "Adınızı daxil edin.");
      const kind = input.kind === "company" ? "company" : "person";
      const company = String(input.company || "").trim();
      if (kind === "company" && (!company || company.length > 100)) throw httpError(400, "Firma adını daxil edin.");
      const phone = ownerPhone(input.phone);
      if (isAdminEmail(email) && !canMail())
        throw httpError(503, "Admin hesabı üçün e-poçt təsdiqi lazımdır. Poçt xidmətini qoşun.");
      const id = randomUUID();
      const hash = await hashPassword(input.password);
      try {
        await sql.transaction([
          sql`INSERT INTO rc_users(id,email,name) VALUES(${id},${email},${name})`,
          sql`INSERT INTO rc_registrations(user_id,name,phone,kind) VALUES(${id},${kind === "company" ? company : name},${phone},${kind})`,
          sql`INSERT INTO rc_credentials(user_id,password_hash,email_verified) VALUES(${id},${hash},FALSE)`,
        ]);
      } catch (error) {
        if (/** @type {{code?: string}} */ (error).code === "23505")
          throw httpError(409, "Bu e-poçt və ya telefon artıq qeydiyyatdan keçib.");
        throw error;
      }
      if (isAdminEmail(email)) {
        await deliverCode("verify");
        return json(res, 200, { verifyRequired: true, email });
      }
      return signIn({ id, email, name }, false);
    }

    const users = await sql`SELECT u.*,c.password_hash,c.email_verified FROM rc_users u
      LEFT JOIN rc_credentials c ON c.user_id=u.id WHERE u.email=${email}`;
    const user = users[0];

    if (action === "login") {
      // Always run one hash, so the answer takes as long for unknown emails.
      dummyHash ||= hashPassword("internal-dummy-password-not-a-user");
      const ok = await checkPassword(input.password, user?.password_hash || (await dummyHash));
      if (!user?.password_hash || !ok) throw httpError(401, "E-poçt və ya şifrə düzgün deyil.");
      if (isAdminEmail(email) && !user.email_verified) {
        if (!canMail()) throw httpError(503, "Admin e-poçtunun təsdiqi üçün poçt xidməti qoşulmalıdır.");
        await deliverCode("verify");
        return json(res, 200, { verifyRequired: true, email });
      }
      return signIn(user, user.email_verified);
    }

    if (action === "forgot") {
      if (!canMail()) throw httpError(503, "Bərpa məktubu üçün e-poçt xidməti hələ qoşulmayıb.");
      if (user) await deliverCode("reset");
      return json(res, 200, { sent: true }); // the same answer whether or not the email has an account
    }

    if (action !== "reset" && action !== "verify") throw httpError(404, "Əməliyyat tapılmadı.");
    if (action === "reset" && !validPassword(input.password)) throw httpError(400, "Şifrə 8–128 simvol olmalıdır.");
    const code = String(input.code ?? "");
    if (!/^\d{6}$/.test(code)) throw httpError(400, "6 rəqəmli kodu daxil edin.");
    const codes = await sql`UPDATE rc_email_codes SET attempts=attempts+1
      WHERE email=${email} AND purpose=${action} AND expires_at>NOW() AND attempts<5 RETURNING code_hash`;
    if (!user || !codes[0] || codes[0].code_hash !== codeHash(email, action, code))
      throw httpError(401, "Kod düzgün deyil və ya vaxtı bitib.");
    const used = await sql`DELETE FROM rc_email_codes
      WHERE email=${email} AND purpose=${action} AND code_hash=${codes[0].code_hash} RETURNING email`;
    if (!used[0]) throw httpError(401, "Kod artıq istifadə olunub.");

    if (action === "reset") {
      const hash = await hashPassword(input.password);
      await sql.transaction([
        sql`INSERT INTO rc_credentials(user_id,password_hash,email_verified) VALUES(${user.id},${hash},TRUE)
          ON CONFLICT(user_id) DO UPDATE SET password_hash=EXCLUDED.password_hash,email_verified=TRUE`,
        sql`UPDATE rc_users SET session_version=session_version+1 WHERE id=${user.id}`,
      ]);
      user.session_version = (user.session_version || 0) + 1;
    } else {
      await sql`UPDATE rc_credentials SET email_verified=TRUE WHERE user_id=${user.id}`;
    }
    await linkWaitingOwners(sql, user.id, email);
    return signIn(user, true);
  });
}

export default createHandler();
