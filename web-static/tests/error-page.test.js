import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("404 page is noindex and ships with the build input", () => {
  const html = read("../404.html");
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(html, /<h1>Seite nicht gefunden<\/h1>/);
});

test("manifest icons and favicon files exist", () => {
  const manifest = JSON.parse(read("../public/manifest.webmanifest"));
  assert.ok(manifest.name && manifest.theme_color && manifest.background_color);
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(`../public${icon.src}`, import.meta.url)), icon.src);
  for (const file of ["favicon.ico", "apple-touch-icon.png"]) assert.ok(existsSync(new URL(`../public/${file}`, import.meta.url)), file);
});

test("404 and favicon are not listed in the sitemap", () => {
  const sitemap = read("../public/sitemap.xml");
  assert.doesNotMatch(sitemap, /404|favicon|manifest/);
});
