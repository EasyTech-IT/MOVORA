import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const html = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../unternehmen/preise/index.html"), "utf8");
const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");

test("die Preise-Seite sagt Start kostenlos und nennt keine Preise", () => {
  assert.match(text, /Start kostenlos/);
  assert.match(text, /Preise folgen/);
  assert.doesNotMatch(text, /€|EUR|\d+\s?(Euro|\/\s?Monat)/i);
});
