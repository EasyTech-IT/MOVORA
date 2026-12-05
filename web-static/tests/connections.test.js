import assert from "node:assert/strict";
import test from "node:test";
import { connectionProviders, describeTrip, rankProviders } from "../src/connection-providers.js";

test("connection providers are official HTTPS journey planners without unverified prefill", () => {
  const ids = new Set();
  for (const provider of connectionProviders) {
    assert.ok(!ids.has(provider.id), `duplicate provider ${provider.id}`);
    ids.add(provider.id);
    assert.equal(new URL(provider.url).protocol, "https:");
    assert.equal(provider.prefill, false, `${provider.id} must not claim parameter support`);
  }
});

test("regional planners come first and other regions are excluded", () => {
  const ranked = rankProviders(connectionProviders, { region: "hamburg" }).map((provider) => provider.id);
  assert.equal(ranked[0], "hvv");
  assert.ok(ranked.includes("db"));
  assert.ok(!ranked.includes("mvv"));
});

test("mode filter keeps only matching planners", () => {
  assert.deepEqual(rankProviders(connectionProviders, { mode: "fernbus" }).map((provider) => provider.id), ["flixbus"]);
  const rail = rankProviders(connectionProviders, { mode: "bahn", region: "muenchen" }).map((provider) => provider.id);
  assert.deepEqual(rail, ["mvv", "db"]);
});

test("trip summary names direction of the time reference", () => {
  const text = describeTrip({ start: "Köln", ziel: "Bonn", datum: "2026-12-01", zeit: "08:15", zeitbezug: "ankunft" });
  assert.match(text, /^Köln → Bonn, /);
  assert.match(text, /01\.12\.2026/);
  assert.match(text, /Ankunft 08:15 Uhr$/);
});
