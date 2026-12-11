import assert from "node:assert/strict";
import test from "node:test";
import { pages } from "../scripts/page-content.mjs";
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
