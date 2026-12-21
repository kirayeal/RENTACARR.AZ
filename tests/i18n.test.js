// Every text shown with t("…") must have an English and a Russian translation, with the same {placeholders}.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CATEGORIES, COLORS, EQUIPMENT, FUELS, TRANSMISSIONS } from "../shared/catalog.js";

const root = path.resolve(import.meta.dirname, "..");
const files = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.(tsx?|js)$/.test(entry.name) ? [full] : [];
  });

// dictionary.ts is plain data; read it as text so the test needs no TypeScript loader.
const source = fs.readFileSync(path.join(root, "src/i18n/dictionary.ts"), "utf8");
const rows = source
  .split("\n")
  .filter((line) => line.startsWith("  ["))
  .map((line) => JSON.parse(line.trim().replace(/,$/, "")));
const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("the dictionary has three filled columns, no duplicates and matching placeholders", () => {
  const keys = new Set();
  for (const row of rows) {
    assert.equal(row.length, 3, row[0]);
    assert.ok(row.every((text) => typeof text === "string" && text.trim()), row[0]);
    assert.ok(!keys.has(row[0]), `duplicate: ${row[0]}`);
    keys.add(row[0]);
    assert.deepEqual(placeholders(row[1]), placeholders(row[0]), row[0]);
    assert.deepEqual(placeholders(row[2]), placeholders(row[0]), row[0]);
  }
});

test("every t(\"…\") text and every catalogue value is translated", () => {
  const keys = new Set(rows.map((row) => row[0]));
  const used = new Set([...CATEGORIES, ...FUELS, ...TRANSMISSIONS, ...COLORS.map((c) => c.name), ...EQUIPMENT]);
  for (const file of files(path.join(root, "src"))) {
    const text = fs.readFileSync(file, "utf8");
    for (const match of text.matchAll(/\bt\("((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse(`"${match[1]}"`));
  }
  const missing = [...used].filter((key) => !keys.has(key));
  assert.deepEqual(missing, []);
});
