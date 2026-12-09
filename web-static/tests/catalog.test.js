import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { catalogIssueFromCode, parseProviderRows } from "../src/catalog.js";
import { sitePages } from "../src/site-map.js";
import { pages } from "../scripts/page-content.mjs";
import { renderPage } from "../scripts/generate-pages.mjs";

test("parses real catalog rows without deriving or inventing score values", () => {
  const providers = parseProviderRows([
    {
      id: "provider-1",
      slug: "regional-mobility",
      name: "Regional Mobility",
      headquarters_city: "Köln",
      description: null,
      transport_mode: { label_de: "Regionalverkehr" },
    },
  ]);
  assert.deepEqual(providers, [
    {
      id: "provider-1",
      slug: "regional-mobility",
      name: "Regional Mobility",
      city: "Köln",
      description: null,
      transport: "Regionalverkehr",
    },
  ]);
});

test("rejects malformed or unsafe provider identifiers", () => {
  assert.equal(parseProviderRows({}), null);
  assert.equal(
    parseProviderRows([
      {
        id: "provider-1",
        slug: "../remote",
        name: "Unexpected",
        headquarters_city: null,
        description: null,
        transport_mode: null,
      },
    ]),
    null,
  );
  assert.equal(catalogIssueFromCode("PGRST205"), "schema-missing");
});

test("every static page uses the shared navigation and footer mounts", async () => {
  const files = [
    ...sitePages.map((page) => (page.path.endsWith("/") ? `${page.path}index.html` : page.path)),
    "account.html", "reset-password.html", "login/index.html",
  ];
  for (const page of files) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), "utf8");
    assert.match(html, /data-site-header/, page);
    assert.match(html, /data-site-footer/, page);
    assert.match(html, /name="page-type" content="software"/, page);
    assert.match(html, /<html lang="de" data-type="software">/, page);
    assert.match(html, /<h1[\s>]|data-page="(?:login|account)"/, page);
    assert.doesNotMatch(html, /\b(?:href|src)=["']https?:\/\//i, page);
  }
});

test("generated pages match their content source", async () => {
  for (const page of pages) {
    const html = await readFile(new URL(`../${page.path}index.html`, import.meta.url), "utf8");
    assert.equal(html, renderPage(page), `${page.path} is out of date; run npm run pages`);
  }
});

test("generated pages mark sections in sequence with matching boundaries", () => {
  for (const page of pages) {
    const html = renderPage(page);
    const markers = [...html.matchAll(/<!-- SECTION (\d+) (START|END): (.*?) -->/g)];
    assert.ok(markers.length > 0, page.path);
    assert.equal(markers.length % 2, 0, page.path);
    for (let index = 0; index < markers.length; index += 2) {
      const start = markers[index];
      const end = markers[index + 1];
      assert.equal(Number(start[1]), index / 2 + 1, page.path);
      assert.equal(start[2], "START", page.path);
      assert.equal(end[1], start[1], page.path);
      assert.equal(end[2], "END", page.path);
      assert.equal(end[3], start[3], page.path);
    }
  }
});

test("generated internal links point to existing pages", async () => {
  const known = new Set(sitePages.map((page) => page.path));
  for (const page of pages) {
    for (const [, target] of renderPage(page).matchAll(/href="((?:\.\.\/)+)([^"#?]*)/g).map((match) => [match[1], match[2]])) {
      if (!target || target.startsWith("src/")) continue;
      const publicAssets = ["favicon.ico", "icon-192.png", "apple-touch-icon.png", "manifest.webmanifest"];
      assert.ok(known.has(target) || publicAssets.includes(target) || ["account.html", "reset-password.html", "login.html"].includes(target), `${page.path} links to unknown page ${target}`);
    }
  }
});

test("admin and private preview pages are excluded from search engines", () => {
  for (const page of pages.filter((candidate) => /^(admin|dashboard|profil|favoriten|meine-bewertungen|unternehmen\/dashboard|anmelden|registrieren)\b/.test(candidate.path))) {
    assert.match(renderPage(page), /<meta name="robots" content="noindex, nofollow" \/>/, page.path);
  }
});

test("hand-written auth pages are noindex and robots.txt does not block noindex pages", async () => {
  for (const file of ["../login.html", "../account.html", "../reset-password.html", "../login/index.html"]) {
    const html = await readFile(new URL(file, import.meta.url), "utf8");
    assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/, file);
  }
  const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");
  assert.doesNotMatch(robots, /^Disallow:\s*\S/m);
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  for (const page of pages.filter((candidate) => candidate.noindex)) {
    assert.ok(!sitemap.includes(`<loc>https://movora-lilac.vercel.app/${page.path}</loc>`), `${page.path} must not be in the sitemap`);
  }
});

test("shared shell and static auth/catalog modules contain no third-party tracking", async () => {
  for (const path of [
    "../src/shell.js",
    "../src/header.js",
    "../src/footer.js",
    "../src/site-map.js",
    "../src/icons.js",
    "../src/main.js",
    "../src/auth-page.js",
  ]) {
    const source = await readFile(new URL(path, import.meta.url), "utf8");
    assert.doesNotMatch(source, /malwarebytes|google-analytics|googletagmanager|facebook\.net|clarity\.ms|fonts\.googleapis/i);
  }
});
