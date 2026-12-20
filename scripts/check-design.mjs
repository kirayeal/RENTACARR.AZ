// Compares the running site with the measured design values in scripts/design/spec.js.
//
//   npm run dev -- --local-db --sample                  (in another terminal: local data with one sample listing)
//   CHROME_PATH=/path/to/chrome npm run check:design    (or: node scripts/check-design.mjs --base http://localhost:3000)
//
// Pages marked `auth` are opened signed in with a test account that the script creates on the local
// database (it refuses any address other than localhost). It prints every failing value and a summary
// line, writes the whole result to design-report.json, and exits with 1 when a value fails.
import { writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import puppeteer from "puppeteer-core";
import { SPEC } from "./design/spec.js";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : fallback;
};
const BASE = option("--base", process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const CHROME = option("--chrome", process.env.CHROME_PATH);
const ONLY = option("--only", "");
if (!CHROME) {
  console.error("Chrome is needed: set CHROME_PATH (or pass --chrome) to a Chrome or Chromium program.");
  process.exit(2);
}

/** "File.class" → a selector for that CSS Module class (dev class names are "File-module__class__hash"). */
const selector = (chain) => chain.replace(/\b([A-Z]\w*)\.([a-zA-Z]\w*)/g, (_, file, name) => `[class*="${file}-module__${name}__"]`);

const PX = /^-?\d+(\.\d+)?px$/;

/** Colours as #rrggbb (opaque) or rgba(r, g, b, a). */
function normalColour(value) {
  const match = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
  if (!match) return value;
  const [, r, g, b, a] = match;
  if (a !== undefined && Number(a) !== 1) return `rgba(${r}, ${g}, ${b}, ${Number(a)})`;
  return "#" + [r, g, b].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

function same(expected, actual) {
  if (PX.test(expected) && PX.test(actual)) return Math.abs(parseFloat(expected) - parseFloat(actual)) <= 0.6;
  if (expected.startsWith("#") || expected.startsWith("rgb")) return normalColour(actual) === normalColour(expected);
  return actual.replace(/\s+/g, " ").trim() === expected;
}

async function signIn(context) {
  if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) throw new Error("Signed-in pages are checked only on a local site.");
  const page = await context.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  const status = await page.evaluate(async () => {
    const body = {
      email: `design-${Date.now()}@example.test`,
      password: "Design-check-12345",
      name: "Dizayn Yoxlama",
      phone: "+99455" + String(Math.floor(1000000 + Math.random() * 8999999)),
      kind: "person",
    };
    const response = await fetch("/api/account?action=signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return response.status;
  });
  await page.close();
  if (status !== 200 && status !== 201) throw new Error(`Test account could not be created (HTTP ${status}).`);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"] });
const guest = await browser.createBrowserContext();
const member = await browser.createBrowserContext();
let signedIn = false;

const results = [];
const entries = SPEC.filter((entry) => !ONLY || entry.page.includes(ONLY));
// One page load per address, width, sign-in state and click.
const groups = new Map();
for (const entry of entries)
  for (const width of entry.at) {
    const key = [entry.page, width, entry.auth ? 1 : 0, entry.click ?? ""].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }

for (const [key, group] of groups) {
  const [path, widthText, auth, click] = key.split("|");
  const width = Number(widthText);
  if (auth === "1" && !signedIn) {
    await signIn(member);
    signedIn = true;
  }
  const page = await (auth === "1" ? member : guest).newPage();
  const mobile = width < 1024;
  await page.setViewport({ width, height: mobile ? 844 : 900, isMobile: width < 768, hasTouch: mobile });
  await page.goto(BASE + path, { waitUntil: "load" });
  await sleep(1200);
  for (const step of click ? click.split(" → ") : []) {
    const target = await page.$(selector(step));
    if (!target) break;
    await target.click();
    // Move the pointer away, so what opens under it is read without its hover look.
    await page.mouse.move(1, 1);
    await sleep(800);
  }
  for (const entry of group) {
    const found = await page.evaluate(
      (sel, props) => {
        const element = document.querySelector(sel);
        if (!element) return null;
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          css: Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()))])),
          box: { width: rect.width, height: rect.height },
        };
      },
      selector(entry.el),
      Object.keys(entry.css ?? {}),
    );
    const checks = [
      ...Object.entries(entry.css ?? {}).map(([prop, expected]) => ({ prop, expected, actual: found ? found.css[prop] : "yoxdur" })),
      ...Object.entries(entry.box ?? {}).map(([prop, expected]) => ({ prop, expected: `${expected}px`, actual: found ? `${Math.round(found.box[prop] * 100) / 100}px` : "yoxdur" })),
    ];
    for (const check of checks)
      results.push({ page: path, width, el: entry.el, from: entry.from, ...check, ok: same(check.expected, check.actual), own: entry.own });
  }
  await page.close();
}
await browser.close();

const failed = results.filter((row) => !row.ok && !row.own);
const own = results.filter((row) => !row.ok && row.own);
for (const row of failed) console.log(`✗ ${row.width}px ${row.page}  ${row.el}  ${row.prop}: gözlənilən ${row.expected}, var ${normalColour(row.actual)}   (${row.from})`);
for (const row of own) console.log(`• ${row.width}px ${row.page}  ${row.el}  ${row.prop}: Turbo ${row.expected}, bizdə ${normalColour(row.actual)} — öz qərarımız: ${row.own}`);
console.log(`\n${results.length} dəyər yoxlandı: ${results.length - failed.length - own.length} uyğun, ${failed.length} uyğun deyil, ${own.length} öz qərarımız.`);
await writeFile("design-report.json", JSON.stringify({ base: BASE, checked: results.length, passed: results.length - failed.length - own.length, failed: failed.length, own: own.length, results }, null, 2));
process.exit(failed.length ? 1 : 0);
