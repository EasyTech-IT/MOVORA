import assert from "node:assert/strict";
import test from "node:test";
import { pages } from "../scripts/page-content.mjs";
import { readFile } from "node:fs/promises";
import { renderPage } from "../scripts/generate-pages.mjs";

const html = (path) => renderPage(pages.find((page) => page.path === path));

test("data source claims match the connected DELFI import", () => {
  const sources = html("score/datenquellen/");
  assert.doesNotMatch(sources, /keine Quelle produktiv/);
  assert.match(sources, /DELFI-Soll-Fahrplan angebunden/);
  assert.doesNotMatch(html("ueber-uns/faq/"), /DELFI, Mobilithek und GTFS-Daten/);
  assert.match(html("ueber-uns/faq/"), /Aktuell aus dem DELFI-Soll-Fahrplan/);
});

test("line pages do not claim missing geometry while profiles draw it", () => {
  assert.doesNotMatch(html("linien/karte/"), /Noch sind keine Linienverläufe importiert/);
  assert.match(html("linien/"), /href="\.\.\/anbieter\/"/);
});

test("review criteria claims match the four-criteria review form", () => {
  const form = html("bewertungen/schreiben/");
  assert.equal(new Set(form.match(/name="rating_\w+"/g)).size, 4);
  for (const path of ["bewertungen/", "score/"]) assert.doesNotMatch(html(path), /[Ss]echs Kriterien|in sechs Kriterien/);
  assert.match(html("bewertungen/"), /aktuell vier Kriterien/);
  assert.doesNotMatch(html("favoriten/"), /auf das Herz/);
});

test("home page links to every main area and previews the provider directory", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const target of ["./mobilitaet/", "./anbieter/", "./linien/", "./fahrzeuge/", "./bewertungen/", "./unternehmen/"]) {
    assert.ok(home.includes(`class="text-link" href="${target}"`), target);
  }
  assert.match(home, /data-provider-list data-preview-limit="6"/);
  assert.match(home, /href="\.\/anbieter\/">Alle Anbieter ansehen/);
  assert.doesNotMatch(home, /Supabase/);
});

test("public footer does not link to the admin preview", async () => {
  const footer = await readFile(new URL("../src/footer.js", import.meta.url), "utf8");
  assert.doesNotMatch(footer, /admin\//);
});
