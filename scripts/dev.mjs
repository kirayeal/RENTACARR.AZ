// Local development server: the /api functions and the Vite front end on one port.
//
//   npm run dev                       uses DATABASE_URL from .env.local (careful: that may be the live database)
//   npm run dev -- --local-db         a local database in .local-db/ (nothing touches the live data)
//   npm run dev -- --local-db --sample  … plus one sample listing with 6 photos (for scripts/check-design.mjs)
//   npm run dev -- --port 4000
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readdir } from "node:fs/promises";
import { createServer as createVite, loadEnv } from "vite";

Object.assign(process.env, loadEnv("development", process.cwd(), ""));
const flag = (name) => process.argv.includes(name);
const option = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};

/** @type {(() => Promise<any>) | undefined} */
let getDb;
if (flag("--local-db")) {
  const { createLocalDb, addSampleListing } = await import("./local-db.mjs");
  const sql = await createLocalDb(option("--db-dir", ".local-db"));
  if (flag("--sample")) await addSampleListing(sql);
  getDb = async () => sql;
  process.env.DATABASE_URL = "local-pglite";
  // A throwaway secret for this run only; sessions end when the server restarts.
  if ((process.env.AUTH_SECRET?.length || 0) < 32) process.env.AUTH_SECRET = randomBytes(32).toString("hex");
  console.log("Local database: .local-db/ (the live database is not used)");
}

// Every file in api/ is one endpoint, as on Vercel: api/payments.js answers /api/payments.
const names = (await readdir(new URL("../api/", import.meta.url))).filter((file) => file.endsWith(".js")).map((file) => file.slice(0, -3));
/** @type {Record<string, (req: any, res: any) => Promise<void>>} */
const handlers = {};
for (const name of names) {
  const module = await import(`../api/${name}.js`);
  handlers[`/api/${name}`] = getDb ? module.createHandler({ getDb }) : module.default;
}

/** @type {import("vite").ViteDevServer} */
let vite;
const server = createServer((req, res) => {
  const path = new URL(req.url || "/", "http://local").pathname;
  const handler = handlers[path];
  if (handler) return handler(req, res);
  if (path.startsWith("/api/")) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({ error: "Səhifə tapılmadı." }));
  }
  vite.middlewares(req, res);
});
vite = await createVite({ server: { middlewareMode: true, hmr: { server } }, appType: "spa" });

const port = Number(option("--port", "3000"));
server.listen(port, "0.0.0.0", () => console.log(`RENTACARR.AZ: http://localhost:${port}`));
