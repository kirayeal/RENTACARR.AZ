// @ts-check
// Counts attempts per email and per IP: at most 10 in 15 minutes for each account action.
import { httpError } from "./http.js";
import { secretHash } from "./session.js";

const LIMIT = 10;

/**
 * @param {any} sql
 * @param {string} action
 * @param {string[]} subjects  e.g. [email, ip]
 */
export async function limitAttempts(sql, action, subjects) {
  for (const subject of subjects) {
    const key = secretHash(action + ":" + subject);
    const rows = await sql`INSERT INTO rc_account_limits(key,count,started_at) VALUES(${key},1,NOW())
      ON CONFLICT(key) DO UPDATE SET
        count=CASE WHEN rc_account_limits.started_at<NOW()-INTERVAL '15 minutes' THEN 1 ELSE rc_account_limits.count+1 END,
        started_at=CASE WHEN rc_account_limits.started_at<NOW()-INTERVAL '15 minutes' THEN NOW() ELSE rc_account_limits.started_at END
      RETURNING count`;
    if (rows[0].count > LIMIT) throw httpError(429, "Çox sayda cəhd edildi. 15 dəqiqə sonra yenidən yoxlayın.");
  }
}

/** @param {import("node:http").IncomingMessage} req */
export function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "local").split(",")[0].trim();
}
