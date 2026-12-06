import test from "node:test";
import assert from "node:assert/strict";
import { main, parseDepartures, rest } from "../scripts/collect-departures.mjs";

const map = { "Testbetrieb": "test-betrieb" };
const at = "2026-01-01T00:00:00Z";

test("parseDepartures keeps delay and cancellations, skips unknown operators and missing delay", () => {
  const rows = parseDepartures({
    departures: [
      { tripId: "a", plannedWhen: "2026-01-01T10:00:00+01:00", delay: 360, line: { name: "S1", operator: { name: "Testbetrieb" } } },
      { tripId: "b", plannedWhen: "2026-01-01T10:05:00+01:00", cancelled: true, line: { name: "S1", operator: { name: "Testbetrieb" } } },
      { tripId: "c", plannedWhen: "2026-01-01T10:10:00+01:00", line: { name: "S1", operator: { name: "Testbetrieb" } } },
      { tripId: "d", plannedWhen: "2026-01-01T10:15:00+01:00", delay: 0, line: { name: "X", operator: { name: "Fremd" } } },
    ],
  }, map, at);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].delay_seconds, 360);
  assert.deepEqual([rows[1].cancelled, rows[1].delay_seconds], [true, null]);
});

test("REST handles a successful minimal insert without hiding errors or invalid read responses", async (t) => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  });
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";

  globalThis.fetch = async () => new Response(null, { status: 201 });
  assert.equal(await rest("departure_observations", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
  }), null);

  globalThis.fetch = async () => new Response("denied", { status: 403 });
  await assert.rejects(rest("departure_observations", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
  }), /403 denied/);

  globalThis.fetch = async () => new Response(null, { status: 200 });
  await assert.rejects(rest("companies"), SyntaxError);
});

test("collector refuses sources without verified permission before querying departures", async (t) => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  t.after(() => {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  });
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";

  for (const status of ["unchecked", "restricted", "not_permitted"]) {
    let calls = 0;
    globalThis.fetch = async (url) => {
      calls++;
      assert.match(url, /data_sources/);
      return Response.json([{ id: 1, license_status: status }]);
    };
    await assert.rejects(main(), /nicht zur Nutzung freigegeben/);
    assert.equal(calls, 1);
  }
});
