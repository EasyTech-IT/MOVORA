import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

const file = (path) => new URL(`../${path}`, import.meta.url);
const size = (path) => statSync(file(`public/${path}`)).size;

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
