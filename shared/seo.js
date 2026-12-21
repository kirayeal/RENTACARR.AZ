// @ts-check
// Search and share data in one place, used by the browser (src/lib/meta.ts) and the server
// (api/seo.js): page titles and descriptions, the <head> tags, listing structured data, which
// pages search engines may index, and the sitemap.
import { SHARE_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "./site.js";
import { shownPrice } from "./price.js";

/** Public pages with a fixed title and description (Azerbaijani: the site's main language). */
export const PAGES = {
  "/": { title: "", description: SITE_DESCRIPTION },
  "/sirketler": { title: "Rentakar şirkətləri", description: "Azərbaycanda rentakar şirkətləri: hər şirkətin kirayə avtomobilləri, qiymətləri və əlaqə nömrəsi bir yerdə." },
  "/xidmetler": { title: "Ödənişli xidmətlər", description: "Elanı irəli çəkmək, VIP və Premium etmək: xidmətlərin qiyməti, müddəti və necə işlədiyi." },
  "/qaydalar": { title: "Kirayə qaydaları", description: "RENTACARR.AZ-da elan yerləşdirmə və avtomobil kirayəsinin qaydaları." },
  "/mexfilik": { title: "Məxfilik siyasəti", description: "RENTACARR.AZ hansı məlumatları saxlayır və necə istifadə edir." },
  "/haqqinda": { title: "RENTACARR.AZ necə işləyir?", description: "Kirayə götürənlər və avtomobil sahibləri üçün RENTACARR.AZ-dan istifadə qaydası." },
  "/muqayise": { title: "Müqayisə", description: "Seçdiyiniz kirayə avtomobillərini qiymət, depozit və şərtlərə görə yan-yana müqayisə edin." },
};

/** Pages only for the signed-in user: never indexed. */
const PRIVATE = [/^\/kabinet(\/|$)/, /^\/admin(\/|$)/, /^\/giris$/, /^\/yeni-elan$/, /^\/elan\/[^/]+\/redakte$/];

/** @param {string} pathname */
export const isPrivatePath = (pathname) => PRIVATE.some((rule) => rule.test(pathname));

/** "Title | RENTACARR.AZ", or the site title for the home page. @param {string} [title] */
export const pageTitle = (title) => (title ? `${title} | ${SITE_NAME}` : SITE_TITLE);

/**
 * The site's own address from the server's settings: SITE_URL (own domain), else the production address
 * Vercel gives, else "" (the caller then uses the address the visitor opened).
 * @param {Record<string, string | undefined>} env
 */
export function configuredOrigin(env) {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "";
}

/** An absolute address on the site. @param {string} origin @param {string} path */
export const absolute = (origin, path) => (/^https?:\/\//.test(path) ? path : origin.replace(/\/$/, "") + path);

/**
 * @typedef {{ brand: string, model?: string, name?: string, year?: number, city?: string, price: number,
 *   monthlyPrice?: number | null, period?: string, images?: string[], description?: string, fuel?: string,
 *   transmission?: string, seats?: number | null, deposit?: number | null, id: string }} SeoListing
 */

/** Title, description and share picture of a listing page. @param {SeoListing} listing */
export function listingSeo(listing) {
  const name = listing.name || `${listing.brand} ${listing.model ?? ""}`.trim();
  const shown = shownPrice(listing);
  const per = shown.period === "month" ? "ay" : "gün";
  // Written like the page writes it (src/lib/format.ts): "1 800 ₼ / ay".
  const amount = String(Math.round(shown.amount)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const price = `${amount} ₼ / ${per}`;
  const where = listing.city ? `, ${listing.city}` : "";
  const extra = (listing.description ?? "").replace(/\s+/g, " ").trim().slice(0, 110);
  return {
    title: `${name}${listing.year ? `, ${listing.year}` : ""} — ${price}`,
    description: `${name}${listing.year ? ` (${listing.year})` : ""} kirayəsi${where}: ${price}${listing.deposit ? `, depozit ${listing.deposit} ₼` : ""}.${extra ? ` ${extra}` : ""}`,
    image: listing.images?.[0] || SHARE_IMAGE,
  };
}

/** schema.org data of a listing: a car offered for rent per day or per month. @param {SeoListing} listing @param {string} url @param {string} origin */
export function listingJsonLd(listing, url, origin) {
  const shown = shownPrice(listing);
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: listing.name || `${listing.brand} ${listing.model ?? ""}`.trim(),
    url,
    brand: { "@type": "Brand", name: listing.brand },
    ...(listing.model ? { model: listing.model } : {}),
    ...(listing.year ? { vehicleModelDate: String(listing.year) } : {}),
    ...(listing.fuel ? { fuelType: listing.fuel } : {}),
    ...(listing.transmission ? { vehicleTransmission: listing.transmission } : {}),
    ...(listing.seats ? { seatingCapacity: listing.seats } : {}),
    ...(listing.description ? { description: listing.description.slice(0, 500) } : {}),
    image: (listing.images ?? []).slice(0, 5).map((src) => absolute(origin, src)),
    offers: {
      "@type": "Offer",
      businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
      availability: "https://schema.org/InStock",
      price: shown.amount,
      priceCurrency: "AZN",
      priceSpecification: { "@type": "UnitPriceSpecification", price: shown.amount, priceCurrency: "AZN", unitCode: shown.period === "month" ? "MON" : "DAY" },
      ...(listing.city ? { areaServed: listing.city } : {}),
    },
  };
}

/** The site itself, for the home page. @param {string} origin */
export const siteJsonLd = (origin) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: absolute(origin, "/"),
  description: SITE_DESCRIPTION,
});

/** @param {string} text */
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The <head> tags of a page, as HTML (server). The browser keeps the same tags up to date in src/lib/meta.ts.
 * @param {{ title: string, description: string, url: string, image: string, type?: string, noindex?: boolean, jsonLd?: object }} meta
 */
export function headTags(meta) {
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    `<link rel="canonical" href="${escape(meta.url)}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="az_AZ" />`,
    `<meta property="og:type" content="${meta.type ?? "website"}" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:url" content="${escape(meta.url)}" />`,
    `<meta property="og:image" content="${escape(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (meta.noindex) tags.push(`<meta name="robots" content="noindex" />`);
  if (meta.jsonLd) tags.push(`<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`);
  return tags.join("\n    ");
}

/** The block of index.html that the server replaces with a page's own tags. */
export const HEAD_START = "<!-- page-meta -->";
export const HEAD_END = "<!-- /page-meta -->";

/** @param {string} html @param {string} tags */
export function withHeadTags(html, tags) {
  const start = html.indexOf(HEAD_START);
  const end = html.indexOf(HEAD_END);
  if (start < 0 || end < start) return html;
  return html.slice(0, start + HEAD_START.length) + "\n    " + tags + "\n    " + html.slice(end);
}

/** robots.txt @param {string} origin */
export const robotsTxt = (origin) =>
  ["User-agent: *", "Allow: /", "Disallow: /kabinet", "Disallow: /admin", "Disallow: /giris", "Disallow: /yeni-elan", "Disallow: /elan/*/redakte", "Disallow: /api/", "", `Sitemap: ${absolute(origin, "/sitemap.xml")}`, ""].join("\n");

/** sitemap.xml @param {string} origin @param {{ path: string, lastmod?: string }[]} pages */
export function sitemapXml(origin, pages) {
  const rows = pages.map(
    (page) => `  <url><loc>${escape(absolute(origin, page.path))}</loc>${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ""}</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}
