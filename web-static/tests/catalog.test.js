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
    assert.doesNotMatch(html.replace(/<link rel="canonical" href="[^"]+" \/>|<meta property="og:(?:url|image)" content="[^"]+" \/>|<script type="application\/ld\+json">.*?<\/script>/g, ""), /\b(?:href|src)=["']https?:\/\//i, page);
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

const SITE = "https://movora-lilac.vercel.app";
const PROFILE_CANONICALS = { "anbieter/profil/": "anbieter/", "linien/profil/": "linien/", "fahrzeuge/profil/": "fahrzeuge/" };

test("every sitemap URL has exactly one clean canonical and complete Open Graph data", async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(urls.length, 46);
  for (const url of urls) {
    const path = url.slice(SITE.length + 1);
    const file = path === "" ? "../index.html" : `../${path}index.html`;
    const html = await readFile(new URL(file, import.meta.url), "utf8");
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)" \/>/g)].map((match) => match[1]);
    assert.deepEqual(canonicals, [`${SITE}/${PROFILE_CANONICALS[path] ?? path}`], url);
    assert.doesNotMatch(canonicals[0], /[?#]/, url);
    assert.ok(urls.includes(canonicals[0]), `${url}: canonical must be a sitemap URL`);
    for (const property of ["og:title", "og:description", "og:type", "og:url", "og:site_name", "og:locale", "og:image"]) {
      assert.match(html, new RegExp(`<meta property="${property}" content="[^"]+" />`), `${url} ${property}`);
    }
    assert.match(html, /<meta property="og:locale" content="de_DE" \/>/, url);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image" \/>/, url);
    assert.ok(html.includes(`<meta property="og:image" content="${SITE}/og-default.png" />`), url);
  }
});

test("noindex pages carry no canonical", async () => {
  for (const page of pages.filter((candidate) => candidate.noindex)) {
    assert.doesNotMatch(renderPage(page), /rel="canonical"/, page.path);
  }
});

test("home page JSON-LD is valid and limited to known facts", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.equal(blocks.length, 1);
  const data = JSON.parse(blocks[0][1]);
  const types = data["@graph"].map((node) => node["@type"]).sort();
  assert.deepEqual(types, ["Organization", "WebSite"]);
  assert.ok(!blocks[0][1].includes("SearchAction"));
  assert.deepEqual(Object.keys(data["@graph"].find((node) => node["@type"] === "Organization")).sort(), ["@type", "logo", "name", "url"]);
});

test("legal page descriptions are 120 to 160 characters", () => {
  for (const path of ["impressum/", "datenschutz/", "agb/"]) {
    const { description } = pages.find((page) => page.path === path);
    assert.ok(description.length >= 120 && description.length <= 160, `${path}: ${description.length}`);
  }
});

test("indexable generated pages have unique titles, 120-160 char descriptions and valid breadcrumbs", async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].slice(SITE.length + 1)).filter(Boolean);
  const titles = new Map();
  for (const path of paths) {
    const html = await readFile(new URL(`../${path}index.html`, import.meta.url), "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(!titles.has(title), `${path} duplicates the title of ${titles.get(title)}`);
    titles.set(title, path);
    if (!["impressum/", "datenschutz/", "agb/", "cookies/", "rechtliches/"].includes(path)) {
      const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
      assert.ok(description.length >= 120 && description.length <= 160, `${path}: ${description.length}`);
    }
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    assert.equal(blocks.length, 1, path);
    const data = JSON.parse(blocks[0][1]);
    assert.equal(data["@type"], "BreadcrumbList");
    assert.equal(data.itemListElement.at(-1).item, `${SITE}/${PROFILE_CANONICALS[path] ?? path}`, path);
    assert.ok(data.itemListElement.every((item) => item.item.startsWith(SITE) && !/[?#]/.test(item.item)), path);
  }
});

test("login and sign-in pages have different titles", async () => {
  const login = await readFile(new URL("../login/index.html", import.meta.url), "utf8");
  const signin = await readFile(new URL("../anmelden/index.html", import.meta.url), "utf8");
  assert.notEqual(login.match(/<title>([^<]+)<\/title>/)[1], signin.match(/<title>([^<]+)<\/title>/)[1]);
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
