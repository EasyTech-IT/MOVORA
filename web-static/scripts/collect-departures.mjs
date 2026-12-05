// Sammelt Abfahrtsprognosen von transport.rest und schreibt sie in departure_observations.
// Aufruf: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/collect-departures.mjs
// Die Service-Role-Key darf nur lokal oder im CI gesetzt sein, nie im Browser.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const API = "https://v6.bvg.transport.rest";
const SOURCE_NAME = "transport.rest (BVG)";
const PAUSE_MS = 1500;

export function parseDepartures(payload, operatorMap, observedAt = new Date().toISOString()) {
  const rows = [];
  for (const d of payload?.departures ?? []) {
    const slug = operatorMap[d.line?.operator?.name];
    if (!slug || !d.tripId || !d.plannedWhen) continue;
    const cancelled = d.cancelled === true;
    if (!cancelled && typeof d.delay !== "number") continue;
    rows.push({
      companySlug: slug,
      external_trip_id: d.tripId,
      line_name: d.line?.name ?? null,
      planned_at: d.plannedWhen,
      delay_seconds: cancelled ? null : d.delay,
      cancelled,
      observed_at: observedAt,
    });
  }
  return rows;
}

export async function rest(path, init = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  if (res.status === 204 || (init.method === "POST" && init.headers?.Prefer?.includes("return=minimal"))) return null;
  return res.json();
}

export async function main() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY müssen gesetzt sein.");
  }
  const config = JSON.parse(await readFile(new URL("./departure-stations.json", import.meta.url), "utf8"));
  if (!config.stations.length) {
    console.log("Keine Stationen in departure-stations.json: nichts zu tun.");
    return;
  }
  const [source] = await rest(`data_sources?name=eq.${encodeURIComponent(SOURCE_NAME)}&select=id,license_status`);
  if (!source) throw new Error(`Datenquelle '${SOURCE_NAME}' fehlt in data_sources.`);
  if (source.license_status !== "permitted") {
    throw new Error(`Datenquelle '${SOURCE_NAME}' ist nicht zur Nutzung freigegeben (Lizenzstatus: ${source.license_status}).`);
  }
  const companies = await rest("companies?select=id,slug");
  const idBySlug = Object.fromEntries(companies.map((c) => [c.slug, c.id]));

  let saved = 0;
  for (const station of config.stations) {
    const res = await fetch(`${API}/stops/${station.evaId}/departures?duration=60&results=100`);
    if (!res.ok) {
      console.warn(`${station.name}: HTTP ${res.status}, übersprungen.`);
    } else {
      const rows = parseDepartures(await res.json(), config.operators)
        .filter((r) => idBySlug[r.companySlug])
        .map(({ companySlug, ...r }) => ({ ...r, company_id: idBySlug[companySlug], source_id: source.id }));
      if (rows.length) {
        await rest("departure_observations?on_conflict=source_id,external_trip_id,planned_at", {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify(rows),
        });
        saved += rows.length;
      }
    }
    await new Promise((r) => setTimeout(r, PAUSE_MS));
  }
  console.log(`${saved} Abfahrten gespeichert.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message, e.cause?.message ?? e.cause ?? "");
    process.exit(1);
  });
}
