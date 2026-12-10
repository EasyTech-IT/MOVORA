import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const webRoot = fileURLToPath(new URL("..", import.meta.url));
const file = (path) => join(webRoot, path);
const size = (path) => statSync(file(`public/${path}`)).size;

function htmlFiles(dir, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", "public", "tests", "scripts", "src"].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(path, found);
    else if (entry.name.endsWith(".html")) found.push(path);
  }
  return found;
}

test("header and footer load right-sized logo files", () => {
  const header = readFileSync(file("src/header.js"), "utf8");
  const footer = readFileSync(file("src/footer.js"), "utf8");
  assert.match(header, /brand\/movora-wordmark-320\.webp/);
  assert.match(footer, /brand\/movora-primary-480\.webp/);
  assert.ok(size("brand/movora-wordmark-320.webp") < 20_000);
  assert.ok(size("brand/movora-primary-480.webp") < 60_000);
});

test("the footer logo is lazy loaded", () => {
  assert.match(readFileSync(file("src/footer.js"), "utf8"), /movora-primary-480[^>]*loading="lazy"/);
});

test("the empty header placeholder reserves its height at every breakpoint", () => {
  const css = readFileSync(file("src/site.css"), "utf8");
  for (const height of [145, 147, 209, 211]) {
    assert.match(css, new RegExp(`--mv-header-h: ${height}px`));
  }
  assert.match(css, /\[data-site-header\]:empty \{[^}]*min-height: var\(--mv-header-h\)/);
});

test("profile pages keep a minimum content height while loading", () => {
  assert.match(readFileSync(file("src/site.css"), "utf8"), /body\[data-entity\] #main > \.container \{ min-height: 70vh/);
});

test("text links meet the 24 px WCAG 2.5.8 target size", () => {
  assert.match(readFileSync(file("src/styles.css"), "utf8"), /\.text-link \{[^}]*min-height: 24px/);
});

test("the body font falls back to a metric-adjusted face to avoid a text reflow on font swap", () => {
  const css = readFileSync(file("src/site.css"), "utf8");
  assert.match(css, /@font-face \{ font-family: "Montserrat Fallback"; src: local\("Arial"\); size-adjust: /);
  assert.match(css, /font-family: "Montserrat Variable", "Montserrat", "Montserrat Fallback"/);
  assert.match(readFileSync(file("src/ui-kit.css"), "utf8"), /font-family: "Montserrat Variable", "Montserrat", "Montserrat Fallback"/);
});

test("every srcset candidate points to an existing image", () => {
  let checked = 0;
  for (const page of htmlFiles(webRoot)) {
    for (const [, value] of readFileSync(page, "utf8").matchAll(/srcset="([^"]+)"/g)) {
      for (const candidate of value.split(",")) {
        const url = candidate.trim().split(/\s+/)[0].replace(/^(\.\.?\/)+/, "");
        assert.ok(existsSync(file(`public/${url}`)), `${page}: ${url}`);
        checked++;
      }
    }
  }
  assert.ok(checked >= 20, `nur ${checked} srcset-Einträge gefunden`);
});
