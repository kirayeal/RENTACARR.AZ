// @ts-check
// GET /api/seo?path=/elan/ID      a public page's HTML with its own title, description, share picture,
//                                 canonical address and structured data (for search engines and link previews)
// GET /api/seo?file=robots        robots.txt
// GET /api/seo?file=sitemap       sitemap.xml: public pages, active listings, rental companies
// vercel.json sends the public page addresses, /robots.txt and /sitemap.xml here. Every other address
// gets index.html as before. The page itself still runs in the browser; only the <head> differs.
import { readFile } from "node:fs/promises";
import { db, listingRow } from "../server/db.js";
import { endpoint, httpError, query } from "../server/http.js";
import { DEMO_LISTINGS } from "../shared/demo.js";
import { SHARE_IMAGE, SITE_URL } from "../shared/site.js";
import { PAGES, absolute, configuredOrigin, headTags, listingJsonLd, listingSeo, pageTitle, robotsTxt, siteJsonLd, sitemapXml, withHeadTags } from "../shared/seo.js";

/** The site's address: from the settings (see configuredOrigin), otherwise the address the visitor used. @param {any} req */
function originOf(req) {
  const configured = configuredOrigin(process.env);
  if (configured) return configured;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return host ? `${process.env.VERCEL ? "https" : "http"}://${host}` : SITE_URL;
}

/** The built index.html: from the deployment's files, or else fetched from the site itself. @param {string} origin */
async function defaultTemplate(origin) {
  try {
    return await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  } catch {
    const response = await fetch(absolute(origin, "/index.html"));
    if (!response.ok) throw new Error("index.html " + response.status);
    return response.text();
  }
}

/**
 * @param {any} res @param {number} status @param {string} type @param {string} body @param {string} cache
 */
function send(res, status, type, body, cache) {
  res.statusCode = status;
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", cache);
  res.end(body);
}

const PAGE_CACHE = "public, max-age=0, s-maxage=300, stale-while-revalidate=600";

export function createHandler({ getDb = db, template = defaultTemplate } = {}) {
  /**
   * Active listing, or null. While the site has no active listing it shows sample listings
   * (src/state/catalog.tsx); their pages get the same tags but are never indexed.
   * @param {string} id
   */
  const findListing = async (id) => {
    if (!process.env.DATABASE_URL) return DEMO_LISTINGS.find((item) => item.id === id) ?? null;
    const sql = await getDb();
    const rows = await sql`SELECT l.*,o.name AS owner_name,o.phone,o.kind FROM rc_listings l
      JOIN rc_owners o ON o.id=l.owner_id WHERE l.id=${id} AND l.status='active'`;
    if (rows[0]) return listingRow(rows[0]);
    const demo = DEMO_LISTINGS.find((item) => item.id === id);
    if (!demo) return null;
    const [{ active }] = await sql`SELECT COUNT(*)::INT AS active FROM rc_listings WHERE status='active'`;
    return active === 0 ? demo : null;
  };

  /** An owner (rental company or private owner) with at least one active listing, or null. @param {string} id */
  const findCompany = async (id) => {
    if (!process.env.DATABASE_URL) return null;
    const sql = await getDb();
    const rows = await sql`SELECT o.name, COUNT(l.id)::INT AS listings FROM rc_owners o
      JOIN rc_listings l ON l.owner_id=o.id AND l.status='active' WHERE o.id=${id} GROUP BY o.name`;
    return rows[0] ?? null;
  };

  /** @param {string} path @param {string} origin */
  const pageMeta = async (path, origin) => {
    const url = absolute(origin, path);
    const shareImage = absolute(origin, SHARE_IMAGE);
    const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
    if (parts[0] === "elan" && parts.length === 2) {
      const listing = await findListing(parts[1]);
      if (!listing) return { status: 404, meta: { title: pageTitle("Elan tapılmadı"), description: PAGES["/"].description, url, image: shareImage, noindex: true } };
      const seo = listingSeo(listing);
      return {
        status: 200,
        meta: listing.demo
          ? { title: pageTitle(seo.title), description: seo.description, url, image: absolute(origin, seo.image), noindex: true }
          : { title: pageTitle(seo.title), description: seo.description, url, image: absolute(origin, seo.image), type: "product", jsonLd: listingJsonLd(listing, url, origin) },
      };
    }
    if (parts[0] === "sirket" && parts.length === 2) {
      const company = await findCompany(parts[1]);
      if (!company) return { status: 404, meta: { title: pageTitle("Şirkət tapılmadı"), description: PAGES["/"].description, url, image: shareImage, noindex: true } };
      return {
        status: 200,
        meta: { title: pageTitle(`${company.name} — avtomobil kirayəsi`), description: `${company.name}: ${company.listings} kirayə avtomobili, qiymətlər və əlaqə nömrəsi.`, url, image: shareImage },
      };
    }
    const page = PAGES[/** @type {keyof typeof PAGES} */ (path)];
    if (!page) throw httpError(404, "Səhifə tapılmadı.");
    return { status: 200, meta: { title: pageTitle(page.title), description: page.description, url, image: shareImage, ...(path === "/" ? { jsonLd: siteJsonLd(origin) } : {}) } };
  };

  return endpoint(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") throw httpError(405, "Əməliyyat dəstəklənmir.");
    const params = query(req);
    const origin = originOf(req);
    const file = params.get("file");

    if (file === "robots") return send(res, 200, "text/plain; charset=utf-8", robotsTxt(origin), "public, max-age=3600");
    if (file === "sitemap") {
      /** @type {{ path: string, lastmod?: string }[]} */
      const pages = Object.keys(PAGES).map((path) => ({ path }));
      if (process.env.DATABASE_URL) {
        const sql = await getDb();
        const listings = await sql`SELECT id, created_at FROM rc_listings WHERE status='active' ORDER BY created_at DESC LIMIT 45000`;
        const companies = await sql`SELECT DISTINCT o.id FROM rc_owners o JOIN rc_listings l ON l.owner_id=o.id AND l.status='active' WHERE o.kind='company'`;
        for (const row of listings) pages.push({ path: `/elan/${encodeURIComponent(row.id)}`, lastmod: new Date(row.created_at).toISOString().slice(0, 10) });
        for (const row of companies) pages.push({ path: `/sirket/${encodeURIComponent(row.id)}` });
      }
      return send(res, 200, "application/xml; charset=utf-8", sitemapXml(origin, pages), "public, max-age=0, s-maxage=3600");
    }

    const path = params.get("path") || "/";
    if (!path.startsWith("/") || path.length > 300) throw httpError(400, "Ünvan düzgün deyil.");
    const html = await template(origin);
    let status = 200;
    let tags;
    try {
      const found = await pageMeta(path, origin);
      status = found.status;
      tags = headTags(found.meta);
    } catch (error) {
      // The page still opens in the browser (it shows its own "not found" or loads its data itself).
      if (/** @type {{ status?: number }} */ (error).status !== 404) console.error(error);
      return send(res, /** @type {{ status?: number }} */ (error).status === 404 ? 404 : 200, "text/html; charset=utf-8", html, "no-store");
    }
    return send(res, status, "text/html; charset=utf-8", withHeadTags(html, tags), status === 200 ? PAGE_CACHE : "no-store");
  });
}

export default createHandler();
