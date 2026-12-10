import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const headers = Object.fromEntries(config.headers.find((rule) => rule.source === "/(.*)").headers.map((h) => [h.key, h.value]));

test("security headers apply to every path", () => {
  for (const name of ["Content-Security-Policy", "X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Permissions-Policy", "Strict-Transport-Security"]) {
    assert.ok(headers[name], `${name} fehlt`);
  }
  assert.equal(headers["X-Content-Type-Options"], "nosniff");
});

test("only hashed assets are cached immutably", () => {
  const rules = config.headers.filter((rule) => rule.headers.some((h) => h.key === "Cache-Control"));
  assert.deepEqual(rules.map((rule) => rule.source), ["/assets/(.*)"]);
  assert.equal(rules[0].headers[0].value, "public, max-age=31536000, immutable");
});

test("CSP blocks third-party scripts and framing but allows Supabase", () => {
  const csp = headers["Content-Security-Policy"];
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-(inline|eval)/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(csp, /connect-src[^;]*https:\/\/\*\.supabase\.co/);
});
