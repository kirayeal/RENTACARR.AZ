import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { PGlite } from "@electric-sql/pglite";
import { prepareSchema } from "../server/db.js";
import { createHandler } from "../api/seo.js";
import { HEAD_END, HEAD_START, isPrivatePath } from "../shared/seo.js";

process.env.DATABASE_URL = "test-only-in-memory-database";
process.env.SITE_URL = "https://rentacarr.test";

const TEMPLATE = `<!doctype html><html><head>${HEAD_START}<title>x</title>${HEAD_END}</head><body><div id="root"></div></body></html>`;
let pg, seo;

function tag(strings, ...values) {
  const text = strings.reduce((s, part, i) => s + part + (i < values.length ? "$" + (i + 1) : ""), "");
  return { text, values, then: (resolve, reject) => pg.query(text, values).then((r) => r.rows).then(resolve, reject) };
}
tag.transaction = (queries) =>
  pg.transaction(async (tx) => {
    const results = [];
    for (const q of queries) results.push((await tx.query(q.text, q.values)).rows);
    return results;
  });

async function get(url) {
  const req = Readable.from([]);
  req.method = "GET";
  req.url = url;
  req.headers = { host: "local.test" };
  const headers = {};
  let body = "";
  const res = {
    statusCode: 200,
    setHeader: (k, v) => (headers[k.toLowerCase()] = v),
    getHeader: (k) => headers[k.toLowerCase()],
    end: (value) => (body = String(value ?? "")),
  };
  await seo(req, res);
  return { status: res.statusCode, body, headers };
}

before(async () => {
  pg = new PGlite();
  await prepareSchema(tag);
  await tag`INSERT INTO rc_users(id,email,name) VALUES('u1','u1@example.test','U1')`;
  await tag`INSERT INTO rc_owners(id,name,phone,kind,created_by) VALUES('co1','Baku Rent','+994501234567','company','u1')`;
  const data = { brand: "Toyota", model: "Camry", year: 2023, city: "Bakı", period: "day", price: 70, deposit: 200, images: ["/photos/a.jpg"], description: "Təmiz <b>maşın</b>" };
  await tag`INSERT INTO rc_listings(id,owner_id,created_by,status,data) VALUES('l1','co1','u1','active',${JSON.stringify(data)})`;
  await tag`INSERT INTO rc_listings(id,owner_id,created_by,status,data) VALUES('l2','co1','u1','pending',${JSON.stringify(data)})`;
  seo = createHandler({ getDb: async () => tag, template: async () => TEMPLATE });
});
after(async () => pg?.close());

test("an active listing gets its own title, share data and car offer data", async () => {
  const { status, body, headers } = await get("/api/seo?path=/elan/l1");
  assert.equal(status, 200);
  assert.match(body, /<title>Toyota Camry, 2023 — 70 ₼ \/ gün \| RENTACARR\.AZ<\/title>/);
  assert.match(body, /<link rel="canonical" href="https:\/\/rentacarr\.test\/elan\/l1" \/>/);
  assert.match(body, /og:image" content="https:\/\/rentacarr\.test\/photos\/a\.jpg"/);
  assert.match(body, /"@type":"Car"/);
  assert.match(body, /"unitCode":"DAY"/);
  assert.doesNotMatch(body, /<b>/, "listing text cannot add tags to the page");
  assert.equal(body.match(/<title>/g).length, 1);
  assert.match(headers["cache-control"], /s-maxage/);
});

test("a missing or unpublished listing is 404 and not indexed", async () => {
  for (const id of ["nope", "l2"]) {
    const { status, body } = await get(`/api/seo?path=/elan/${id}`);
    assert.equal(status, 404);
    assert.match(body, /name="robots" content="noindex"/);
  }
});

test("sample listings get their own title but are never indexed, and only while the site is empty", async () => {
  const shown = await get("/api/seo?path=/elan/demo-1");
  assert.equal(shown.status, 404, "the test database has an active listing, so samples are not shown");
  await tag`UPDATE rc_listings SET status='paused' WHERE id='l1'`;
  try {
    const sample = await get("/api/seo?path=/elan/demo-1");
    assert.equal(sample.status, 200);
    assert.match(sample.body, /name="robots" content="noindex"/);
    assert.doesNotMatch(sample.body, /ld\+json/);
  } finally {
    await tag`UPDATE rc_listings SET status='active' WHERE id='l1'`;
  }
});

test("company pages, fixed pages and unknown pages", async () => {
  const company = await get("/api/seo?path=/sirket/co1");
  assert.equal(company.status, 200);
  assert.match(company.body, /Baku Rent — avtomobil kirayəsi/);
  const page = await get("/api/seo?path=/sirketler");
  assert.equal(page.status, 200);
  assert.match(page.body, /<title>Rentakar şirkətləri \| RENTACARR\.AZ<\/title>/);
  const unknown = await get("/api/seo?path=/yoxdur");
  assert.equal(unknown.status, 404);
  assert.equal(unknown.body, TEMPLATE);
});

test("robots.txt closes private pages and the sitemap lists only public ones", async () => {
  const robots = await get("/api/seo?file=robots");
  assert.match(robots.body, /Disallow: \/kabinet/);
  assert.match(robots.body, /Sitemap: https:\/\/rentacarr\.test\/sitemap\.xml/);
  const map = await get("/api/seo?file=sitemap");
  assert.match(map.body, /<loc>https:\/\/rentacarr\.test\/elan\/l1<\/loc><lastmod>\d{4}-\d\d-\d\d<\/lastmod>/);
  assert.match(map.body, /<loc>https:\/\/rentacarr\.test\/sirket\/co1<\/loc>/);
  assert.doesNotMatch(map.body, /l2/);
  assert.ok(isPrivatePath("/kabinet/balans") && isPrivatePath("/elan/l1/redakte") && !isPrivatePath("/elan/l1"));
});
