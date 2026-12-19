// Style rules that keep the design consistent:
// colours only through var(--rc-…) tokens from base.css, no !important, and each CSS module owned by one component.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const files = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
const all = files(path.join(root, "src"));
const modules = all.filter((file) => file.endsWith(".module.css"));
const COLOR = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;

test("CSS modules use colour tokens only", () => {
  for (const file of modules) {
    // url(...) may hold an inline SVG picture with its own colour.
    const text = fs.readFileSync(file, "utf8").replace(/url\([^)]*\)/g, "url()");
    text.split("\n").forEach((line, i) => {
      assert.ok(!COLOR.test(line), `${path.relative(root, file)}:${i + 1} ${line.trim()}`);
    });
  }
});

test("base.css keeps raw colours inside :root only", () => {
  const text = fs.readFileSync(path.join(root, "src/styles/base.css"), "utf8");
  const outside = text.replace(/:root\s*\{[^}]*\}/, "").replace(/url\([^)]*\)/g, "url()");
  assert.ok(!COLOR.test(outside), "a raw colour outside :root in base.css");
});

test("no !important anywhere", () => {
  for (const file of all.filter((f) => f.endsWith(".css")))
    assert.ok(!fs.readFileSync(file, "utf8").includes("!important"), path.relative(root, file));
});

test("each CSS module is imported by exactly one component", () => {
  const sources = all.filter((file) => /\.tsx?$/.test(file)).map((file) => fs.readFileSync(file, "utf8"));
  for (const file of modules) {
    const name = path.basename(file);
    const importers = sources.filter((text) => text.includes(`/${name}"`)).length;
    assert.equal(importers, 1, `${name} is imported ${importers} times`);
  }
});
