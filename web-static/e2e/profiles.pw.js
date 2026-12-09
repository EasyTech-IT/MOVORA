import { expect, test } from "@playwright/test";

// Synthetische Testdaten: kein echtes Unternehmen, keine echten Werte.
const company = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "synthetische-verkehrsbetriebe",
  name: "Synthetische Verkehrsbetriebe (Testdaten)",
  organization_kind: "company",
  headquarters_city: "Teststadt",
  website_url: "https://example.org/",
  description: null,
  verification_status: "unverified",
  published_at: "2026-11-20T10:00:00Z",
  updated_at: "2026-11-21T10:00:00Z",
  parent_company_id: "00000000-0000-4000-8000-000000000002",
  company_transport_modes: [{ transport_modes: { label_de: "Straßenbahn" } }],
  company_regions: [{ regions: { name_de: "Hessen" } }],
  brands: [{ name: "Testmarke", website_url: "https://example.org/marke" }],
};

function mockSupabase(page, { companyRows = [company], snapshots = [], reviews = [] } = {}) {
  const requests = [];
  return page.route("http://127.0.0.1:59999/**", async (route) => {
    const url = new URL(route.request().url());
    requests.push(url.pathname + url.search);
    const json = (body) => route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, json: body });
    const wantsObject = (route.request().headers().accept ?? "").includes("vnd.pgrst.object");
    const one = (rows) => (wantsObject ? (rows[0] ? json(rows[0]) : route.fulfill({ status: 406, headers: { "access-control-allow-origin": "*" }, json: { code: "PGRST116" } })) : json(rows));
    if (url.pathname.endsWith("/rest/v1/companies")) {
      if (url.searchParams.get("slug")) return one(companyRows.filter((row) => `eq.${row.slug}` === url.searchParams.get("slug")));
      if (url.searchParams.get("id")) return one([{ slug: "synthetische-holding", name: "Synthetische Holding (Testdaten)" }]);
      if (url.searchParams.get("parent_company_id")) return json([]);
      return json(companyRows);
    }
    if (url.pathname.endsWith("/rest/v1/routes")) return json([{ slug: "synthetische-linie-1", line_number: "T1", long_name: "Testlinie", status: "active" }]);
    if (url.pathname.endsWith("/rest/v1/company_fleets")) return json([{ vehicle_category: "tram", propulsion: "electric_overhead", vehicle_count: 12, wheelchair_accessible_count: 12, as_of: "2026-10-01", vehicle_models: null }]);
    if (url.pathname.endsWith("/rest/v1/score_snapshots")) return json(snapshots);
    if (url.pathname.endsWith("/rest/v1/public_reviews")) return json(reviews);
    if (url.pathname.endsWith("/rest/v1/source_records")) return json([{ original_url: "https://example.org/", valid_from: "2026-11-24", last_seen_at: "2026-11-24T10:00:00Z", data_sources: { name: "Synthetische Testquelle" } }]);
    if (url.pathname.endsWith("/rpc/public_change_log")) return json([{ action: "set_company_publication", created_at: "2026-11-20T10:00:00Z" }]);
    return json([]);
  }).then(() => requests);
}

test("company profile template renders published data from Supabase", async ({ page }) => {
  await mockSupabase(page);
  await page.goto(`/anbieter/profil/?slug=${company.slug}`);
  await expect(page.getByRole("heading", { name: company.name, level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(`${company.name} – MOVORA`);
  await expect(page.getByRole("link", { name: "example.org" }).first()).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("link", { name: "Synthetische Holding (Testdaten)" })).toHaveAttribute("href", "./?slug=synthetische-holding");
  await expect(page.locator(".mv-score-level")).toHaveText("Nicht genug Daten");
  await expect(page.locator(".mv-premium-cta")).toContainText("Business-Paket");
  await expect(page.getByRole("link", { name: "T1" })).toHaveAttribute("href", "../../linien/profil/?slug=synthetische-linie-1");
  await expect(page.getByText("Synthetische Testquelle")).toBeVisible();
  await expect(page.getByText("Veröffentlichungsstatus geändert")).toBeVisible();
  await expect(page.getByRole("link", { name: "Information ist falsch" })).toHaveAttribute("href", `../../beitragen/?art=meldung&typ=company&ref=${company.slug}`);
  await expect(page.getByText("Vorlage · keine echten Daten")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("BVG profile links to the official report without presenting its data as a MOVORA score", async ({ page }) => {
  const bvg = { ...company, slug: "bvg", name: "BVG (synthetische Testdaten)" };
  await mockSupabase(page, { companyRows: [company, bvg] });
  await page.goto("/anbieter/profil/?slug=bvg");
  await expect(page.getByRole("heading", { name: "Offizielle Qualitätsberichte" })).toBeVisible();
  const report = page.getByRole("link", { name: "Qualitätsvorgaben des Landes Berlin ansehen (öffnet neuen Tab)" });
  await expect(report).toHaveAttribute("href", "https://www.berlin.de/sen/uvk/mobilitaet-und-verkehr/verkehrsplanung/oeffentlicher-personennahverkehr/bvg-verkehrsvertrag/qualitaetsvorgaben/");
  await expect(report).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByText("MOVORA übernimmt diese Werte derzeit nicht für die Score-Berechnung.", { exact: false })).toBeVisible();
  await expect(page.locator(".mv-score-level")).toHaveText("Nicht genug Daten");
  await page.goto(`/anbieter/profil/?slug=${company.slug}`);
  await expect(page.getByRole("heading", { name: "Offizielle Qualitätsberichte" })).toHaveCount(0);
});

test("company reviews show empty state, then reviews without averages below five", async ({ page }) => {
  await mockSupabase(page);
  await page.goto(`/anbieter/profil/?slug=${company.slug}`);
  await expect(page.getByText("Noch keine veröffentlichten Bewertungen")).toBeVisible();
  await expect(page.locator("#main").getByRole("link", { name: "Bewertung schreiben" })).toHaveAttribute("href", `../../bewertungen/schreiben/?anbieter=${company.id}`);

  await page.unrouteAll();
  const review = { title: "Synthetische Testbewertung", comment: "Nur ein Testtext ohne echte Fahrt.", rating_punctuality: 4, rating_service: 3, rating_cleanliness: 5, rating_value: 2, travel_date: "2026-11-20", reply_text: null };
  await mockSupabase(page, { reviews: [review, review] });
  await page.goto(`/anbieter/profil/?slug=${company.slug}`);
  await expect(page.getByText("Erst 2 Bewertungen.")).toBeVisible();
  await expect(page.getByText("Pünktlichkeit 4/5")).toHaveCount(2);
});

test("ranking lists scored companies first and keeps missing data as no score", async ({ page }) => {
  const second = { ...company, id: "00000000-0000-4000-8000-000000000009", slug: "synthetische-zweite", name: "Zweite Testbetriebe (Testdaten)" };
  await mockSupabase(page, {
    companyRows: [company, second],
    snapshots: [{ target_id: second.id, overall_score: 72, operational_score: 80, community_score: null, computed_at: "2026-11-24T10:00:00Z" }],
  });
  await page.goto("/score/rankings/");
  const rows = page.locator(".mv-ranking-table tbody tr");
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Zweite Testbetriebe");
  await expect(rows.nth(0)).toContainText("Stabil");
  await expect(rows.nth(1)).toContainText("Profil beanspruchen");
  await expect(rows.nth(2)).toContainText("Nicht genug Daten");
  await expect(rows.nth(2).locator(".mv-hatch").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("profiles distinguish unknown, invalid and missing-schema states", async ({ page }) => {
  await mockSupabase(page, { companyRows: [] });
  await page.goto("/anbieter/profil/?slug=gibt-es-nicht");
  await expect(page.getByRole("heading", { name: "Kein veröffentlichtes Unternehmensprofil gefunden", level: 1 })).toBeVisible();
  await page.goto("/anbieter/profil/?slug=Ungueltig%20Slug");
  await expect(page.getByRole("heading", { name: "Ungültige Adresse", level: 1 })).toBeVisible();

  await page.unrouteAll();
  await page.route("http://127.0.0.1:59999/**", (route) => route.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, json: { code: "PGRST205", message: "missing" } }));
  await page.goto("/linien/profil/?slug=s1");
  await expect(page.getByText("Die Datenbank für Profile ist noch nicht eingerichtet.")).toBeVisible();
});

test("without a slug the profile page stays a clearly labelled template", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/anbieter/profil/");
  await expect(page.locator(".mv-hero .kit-badge")).toHaveText("Vorlage · keine echten Daten");
});

test("line profile draws the route from source geometry", async ({ page }) => {
  await page.route("http://127.0.0.1:59999/**", (route) => {
    const url = new URL(route.request().url());
    const json = (body) => route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, json: body });
    if (url.pathname.endsWith("/rpc/route_geometry")) {
      return json({ shapes: [{ direction: 0, geometry: { type: "LineString", coordinates: [[8.65, 50.10], [8.67, 50.11], [8.70, 50.12]] } }], stops: [{ sequence: 0, name: "Synthetischer Start", lon: 8.65, lat: 50.10 }, { sequence: 1, name: "Synthetische Mitte", lon: 8.67, lat: 50.11 }, { sequence: 2, name: "Synthetisches Ziel", lon: 8.70, lat: 50.12 }] });
    }
    if (url.pathname.endsWith("/rest/v1/routes")) {
      return json([{ slug: "synthetisch-t1", line_number: "T1", long_name: null, status: "active", origin: "Synthetischer Start", destination: "Synthetisches Ziel", updated_at: "2026-11-24T10:00:00Z", company: { slug: "synthetisch", name: "Synthetische Verkehrsbetriebe (Testdaten)" }, mode: { label_de: "Straßenbahn" }, operators: [{ role: "operator", data_sources: { name: "Synthetische Testquelle", license: "CC BY 4.0" } }], route_stops: [{ direction: 0, stop_sequence: 0, stop: { name: "Synthetischer Start", global_id: "de:00000:1", wheelchair_boarding: "accessible" } }] }]);
    }
    return json([]);
  });
  await page.goto("/linien/profil/?slug=synthetisch-t1");
  await expect(page.getByRole("heading", { name: "T1", level: 1 })).toBeVisible();
  const map = page.getByRole("img", { name: "Streckenverlauf T1 mit 3 Haltestellen" });
  await expect(map).toBeVisible();
  await expect(map.locator("polyline")).toHaveCount(1);
  await expect(map.locator("circle")).toHaveCount(3);
  await expect(map.locator("text")).toHaveText(["Synthetischer Start", "Synthetisches Ziel"]);
  await expect(page.getByText("Synthetische Testquelle · CC BY 4.0")).toBeVisible();
  await expect(page.getByRole("link", { name: "Synthetischer Start" })).toHaveAttribute("href", "../../linien/haltestellen/?id=de%3A00000%3A1");
});

test("catalog cards link to the dynamic profile", async ({ page }) => {
  await mockSupabase(page);
  await page.goto("/anbieter/");
  const link = page.getByRole("link", { name: company.name });
  await expect(link).toHaveAttribute("href", `../anbieter/profil/?slug=${company.slug}`);
});

test("contributions require sign-in and prefill reports from a profile", async ({ page }) => {
  await mockSupabase(page);
  await page.goto(`/beitragen/?art=meldung&typ=company&ref=${company.slug}`);
  await expect(page.locator("[data-contribution-gate]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Zur Prüfung einreichen" })).toBeDisabled();
  await expect(page.getByLabel("Fehler melden")).toBeChecked();
  await expect(page.getByLabel("Betroffener Eintrag")).toHaveValue(company.slug);
  await expect(page.getByLabel("Art des Eintrags")).toHaveValue("company");
});

test("moderation pages show no data without a moderator session", async ({ page }) => {
  await mockSupabase(page);
  for (const path of ["/admin/anbieter/", "/admin/bewertungen/"]) {
    await page.goto(path);
    await expect(page.locator("[data-admin-status]").last()).toHaveText("Bitte melde dich mit einem Konto mit Moderationsrechten an.");
    await expect(page.locator("[data-admin-status]").first()).toHaveText("Bitte melde dich mit einem Konto mit Moderationsrechten an.");
    await expect(page.locator("[data-admin-list] li")).toHaveCount(0);
  }
});

test("sign-in is split into user and company access", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/anmelden\/$/);
  await expect(page.getByRole("link", { name: "Als Nutzer anmelden" })).toHaveAttribute("href", "../login.html");
  await expect(page.getByRole("link", { name: "Als Unternehmen anmelden" })).toHaveAttribute("href", "../login.html?ziel=unternehmen");
  await expect(page.getByText("Eine Registrierung allein gibt keinen Zugriff auf ein Unternehmensprofil.", { exact: false })).toBeVisible();
});
