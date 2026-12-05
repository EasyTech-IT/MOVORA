import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { catalogIssueFromCode } from "./catalog.js";
import { levelScale, scoreBar, scoreChip, scoreLevel, scoreRing } from "./score-ui.js";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const root = () => document.body.dataset.root || ".";

const LABELS = {
  organization: { group: "Unternehmensgruppe", company: "Unternehmen", public_authority: "Aufgabenträger / Organisation", platform: "Vermittlungsplattform" },
  verification: { unverified: "Noch nicht verifiziert", source_confirmed: "Durch Quellen bestätigt", company_verified: "Vom Unternehmen verifiziert" },
  dataStatus: { sufficient: "Ausreichende Datenbasis", limited: "Eingeschränkte Datenbasis", insufficient: "Unzureichende Datenbasis", stale: "Veraltete Daten", none: "Keine Daten verfügbar" },
  routeStatus: { active: "In Betrieb", suspended: "Unterbrochen", discontinued: "Eingestellt", unknown: "Unbekannt" },
  wheelchair: { accessible: "Barrierefrei", not_accessible: "Nicht barrierefrei", unknown: "Unbekannt" },
  fleet: { bus: "Busse", coach: "Reisebusse", tram: "Straßenbahnen", train: "Züge", subway: "U-Bahn-Fahrzeuge", taxi: "Taxis", rental_car: "Mietwagen", van: "Transporter", bike: "Fahrräder", escooter: "E-Scooter", other: "Weitere Fahrzeuge" },
  propulsion: { diesel: "Diesel", electric_battery: "Batterieelektrisch", electric_overhead: "Elektrisch (Oberleitung)", hybrid: "Hybrid", hydrogen: "Wasserstoff", cng: "Erdgas", petrol: "Benzin", other: "Sonstiger Antrieb" },
};

const dateFormat = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : "—");
const percent = (value) => (typeof value === "number" ? `${Math.round(value * 100)} %` : "—");

/** Kleiner DOM-Helfer; Text wird immer über textContent gesetzt. */
function h(tag, attributes = {}, children = []) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "text") element.textContent = value;
    else if (key === "className") element.className = value;
    else element.setAttribute(key, value === true ? "" : value);
  }
  for (const child of [].concat(children)) if (child) element.append(child);
  return element;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function section(title, children, tone) {
  const id = `profil-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return h("section", { className: `mv-section${tone ? ` mv-section--tone mv-section--${tone}` : ""}`, "aria-labelledby": id }, [
    h("div", { className: "mv-section-head mv-section-head--single" }, h("div", {}, h("h2", { id, text: title }))),
    ...[].concat(children),
  ]);
}

function facts(items) {
  return h("dl", { className: "mv-facts" }, items.map(([label, value]) => h("div", {}, [h("dt", { text: label }), h("dd", {}, value instanceof Node ? value : document.createTextNode(value ?? "—"))])));
}

function table(caption, head, rows) {
  return h("div", { className: "mv-table-wrap" }, h("table", { className: "mv-table" }, [
    h("caption", { text: caption }),
    h("thead", {}, h("tr", {}, head.map((cell) => h("th", { scope: "col", text: cell })))),
    h("tbody", {}, rows.map((row) => h("tr", {}, row.map((cell, index) => {
      const content = cell instanceof Node ? cell : document.createTextNode(cell ?? "—");
      return index === 0 ? h("th", { scope: "row" }, content) : h("td", {}, content);
    })))),
  ]));
}

function emptyState(badge, title, text) {
  return h("div", { className: "kit-state-grid" }, h("article", { className: "kit-state" }, [
    h("span", { className: "kit-badge kit-badge--neutral", text: badge }),
    h("h3", { text: title }),
    h("p", { text }),
  ]));
}

function link(href, text) {
  return h("a", { href, text });
}

function externalLink(url, text) {
  const safe = safeExternalUrl(url);
  return safe ? h("a", { href: safe, target: "_blank", rel: "noopener noreferrer", text: text ?? new URL(safe).hostname }) : document.createTextNode("—");
}

function hero({ badge, title, lead, meta = [], reportRef, entityType }) {
  const report = `${root()}/beitragen/?art=meldung&typ=${entityType}&ref=${encodeURIComponent(reportRef)}`;
  return h("section", { className: "mv-hero mv-hero--text" }, h("div", {}, [
    h("span", { className: "kit-badge kit-badge--info", text: badge }),
    h("h1", { text: title }),
    lead ? h("p", { className: "mv-lead", text: lead }) : null,
    meta.length ? h("ul", { className: "mv-chip-list" }, meta.map((item) => h("li", { text: item }))) : null,
    h("div", { className: "mv-actions" }, [
      h("a", { className: "btn btn-outline-primary", href: report }, [document.createTextNode("Information ist falsch")]),
    ]),
  ]));
}

function premiumTeaser() {
  const placeholder = ["Alle Beschwerdethemen", "Verlauf je Kriterium", "Vergleich mit Wettbewerbern"].map((title) => h("li", {}, [h("span", { text: title }), h("span", { className: "mv-skeleton-bar", "aria-hidden": "true" })]));
  return h("aside", { className: "mv-premium", "aria-label": "Vertiefte Analysen für Unternehmen" }, [
    h("ul", { className: "mv-premium-blur", "aria-hidden": "true" }, placeholder),
    h("div", { className: "mv-premium-cta" }, [
      h("strong", { text: "Vertiefte Analysen sind für Unternehmen im Business-Paket." }),
      h("a", { className: "btn btn-primary btn-sm", href: `${root()}/unternehmen/preise/`, text: "Business-Paket ansehen" }),
    ]),
  ]);
}

function scoreCard(snapshot) {
  const level = scoreLevel(snapshot?.overall_score ?? null);
  const rows = [["Betrieb", snapshot?.operational_score, "Operational Score"], ["Fahrgäste", snapshot?.community_score, "Community Score"]];
  return h("article", { className: "mv-score-card" }, [
    h("div", { className: "mv-score-card-ring" }, scoreRing({ overall: snapshot?.overall_score ?? null, operational: snapshot?.operational_score ?? null, community: snapshot?.community_score ?? null })),
    h("div", { className: "mv-score-card-body" }, [
      h("h3", { text: snapshot?.category?.mode?.label_de ?? "MOVORA Score" }),
      h("p", { className: "mv-score-level", style: `color:${level.color}`, text: typeof snapshot?.overall_score === "number" ? `Overall Score ${Math.round(snapshot.overall_score)} · ${level.label}` : "Nicht genug Daten" }),
      h("ul", { className: "mv-score-rows" }, rows.map(([label, value, long]) => h("li", {}, [h("span", { text: label, title: long }), scoreBar(typeof value === "number" ? value : null), scoreChip(typeof value === "number" ? value : null)]))),
      snapshot
        ? facts([
          ["Datenbasis", LABELS.dataStatus[snapshot.data_status] ?? snapshot.data_status],
          ["Datenabdeckung", percent(snapshot.coverage)],
          ["Bewertungen", String(snapshot.review_count)],
          ["Unabhängige Quellen", String(snapshot.independent_sources)],
          ["Berechnet am", formatDate(snapshot.computed_at)],
          ["Zeitraum", `${formatDate(snapshot.period_start)} bis ${formatDate(snapshot.period_end)}`],
        ])
        : h("p", { text: "Für dieses Profil liegt noch keine veröffentlichte Berechnung vor. Fehlende Daten zählen nie als schlechte Leistung." }),
      h("p", { className: "mv-connection-note" }, [link(`${root()}/score/methodik/`, "Methodik ansehen"), document.createTextNode(" · "), link(`${root()}/score/rankings/`, "Zur Rangliste")]),
    ]),
  ]);
}

function scoreSection(snapshots) {
  return section("Bewertung", [
    ...(snapshots.length ? snapshots.map(scoreCard) : [scoreCard(null)]),
    levelScale(),
    premiumTeaser(),
  ], "blue");
}

const CRITERIA = [["rating_punctuality", "Pünktlichkeit"], ["rating_service", "Service"], ["rating_cleanliness", "Sauberkeit"], ["rating_value", "Preis-Leistung"]];
const MIN_FOR_AVERAGE = 5;

function reviewsSection(company, reviews) {
  const writeLink = h("a", { className: "btn btn-primary", href: `${root()}/bewertungen/schreiben/?anbieter=${company.id}`, text: "Bewertung schreiben" });
  if (!reviews.length) {
    return section("Fahrgastbewertungen", [emptyState("Keine Bewertungen", "Noch keine veröffentlichten Bewertungen", "Bewertungen erscheinen erst nach Prüfung. Ohne Bewertungen zeigt MOVORA keinen Community-Wert."), h("div", { className: "mv-actions" }, writeLink)]);
  }
  const average = (key) => reviews.reduce((sum, review) => sum + review[key], 0) / reviews.length;
  const summary = reviews.length >= MIN_FOR_AVERAGE
    ? facts(CRITERIA.map(([key, label]) => [label, `${average(key).toFixed(1).replace(".", ",")} von 5`]))
    : h("p", { className: "mv-connection-note", text: `Erst ${reviews.length} Bewertung${reviews.length === 1 ? "" : "en"}. Durchschnittswerte erscheinen ab ${MIN_FOR_AVERAGE} Bewertungen.` });
  const list = h("ul", { className: "mv-provider-list" }, reviews.slice(0, 10).map((review) => h("li", { className: "mv-provider" }, h("div", {}, [
    h("span", { className: "kit-badge kit-badge--neutral", text: `Fahrt am ${formatDate(review.travel_date)}` }),
    h("h4", { text: review.title }),
    h("p", { text: review.comment }),
    h("p", { className: "mv-connection-note", text: CRITERIA.map(([key, label]) => `${label} ${review[key]}/5`).join(" · ") }),
    review.review_replies?.[0] ? h("p", { className: "mv-connection-note", text: `Antwort des Unternehmens: ${review.review_replies[0].reply_text}` }) : null,
  ]))));
  return section("Fahrgastbewertungen", [summary, list, h("div", { className: "mv-actions" }, writeLink)]);
}

function sourcesSection(records) {
  if (!records.length) return section("Datenquellen", emptyState("Keine Quellen", "Noch keine Quellen hinterlegt", "Jede Angabe wird mit ihrer Herkunft dokumentiert."));
  return section("Datenquellen", table("Herkunft der Angaben", ["Quelle", "Fundstelle", "Abgerufen"], records.map((record) => [
    record.data_sources?.name ?? "Quelle",
    record.original_url ? externalLink(record.original_url) : "—",
    formatDate(record.valid_from ?? record.last_seen_at),
  ])));
}

function completeness(items) {
  const filled = items.filter(Boolean).length;
  return `${filled} von ${items.length} Angaben`;
}

async function loadCompany(client, slug) {
  const { data: company, error } = await client
    .from("companies")
    .select("id,slug,name,organization_kind,headquarters_city,website_url,description,verification_status,published_at,updated_at,parent_company_id,company_transport_modes(transport_modes(label_de)),company_regions(regions(name_de)),brands!brands_company_id_fkey(name,website_url)")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !company) return { error, data: company };

  const [parent, children, routes, fleets, snapshots, sources, history, reviews] = await Promise.all([
    company.parent_company_id ? client.from("companies").select("slug,name").eq("id", company.parent_company_id).maybeSingle() : Promise.resolve({ data: null }),
    client.from("companies").select("slug,name").eq("parent_company_id", company.id).order("name"),
    client.from("routes").select("slug,line_number,long_name,status").eq("company_id", company.id).order("line_number").limit(200),
    client.from("company_fleets").select("vehicle_category,propulsion,vehicle_count,wheelchair_accessible_count,as_of,vehicle_models(manufacturer,model)").eq("company_id", company.id),
    client.from("score_snapshots").select("overall_score,operational_score,community_score,data_status,coverage,review_count,independent_sources,computed_at,period_start,period_end,category:scoring_categories(mode:transport_modes(label_de))").eq("target_type", "company").eq("target_id", company.id).order("computed_at", { ascending: false }).limit(6),
    client.from("source_records").select("original_url,valid_from,last_seen_at,data_sources(name)").eq("entity_type", "company").eq("entity_id", company.id),
    client.rpc("public_change_log", { p_company_id: company.id }),
    client.from("reviews").select("title,comment,rating_punctuality,rating_service,rating_cleanliness,rating_value,travel_date,review_replies(reply_text)").eq("company_id", company.id).eq("status", "published").order("created_at", { ascending: false }).limit(50),
  ]);
  return { data: { company, parent: parent.data, children: children.data ?? [], routes: routes.data ?? [], fleets: fleets.data ?? [], snapshots: snapshots.data ?? [], sources: sources.data ?? [], history: history.data ?? [], reviews: reviews.data ?? [] } };
}

function renderCompany({ company, parent, children, routes, fleets, snapshots, sources, history, reviews }) {
  const modes = (company.company_transport_modes ?? []).map((entry) => entry.transport_modes?.label_de).filter(Boolean);
  const regions = (company.company_regions ?? []).map((entry) => entry.regions?.name_de).filter(Boolean);
  const nodes = [
    hero({ badge: LABELS.organization[company.organization_kind] ?? "Unternehmen", title: company.name, lead: company.description, meta: [...modes, ...regions], reportRef: company.slug, entityType: "company" }),
    section("Steckbrief", facts([
      ["Offizielle Website", company.website_url ? externalLink(company.website_url) : "—"],
      ["Sitz", company.headquarters_city ?? "—"],
      ["Verifizierung", LABELS.verification[company.verification_status] ?? "—"],
      ["Konzern", parent ? link(`./?slug=${parent.slug}`, parent.name) : "—"],
      ["Veröffentlicht am", formatDate(company.published_at)],
      ["Zuletzt geändert", formatDate(company.updated_at)],
      ["Profilvollständigkeit", completeness([company.website_url, company.headquarters_city, company.description, modes.length, regions.length, sources.length])],
      ["Quellen", String(sources.length)],
    ])),
    scoreSection(snapshots),
    ...(company.slug === "bvg" ? [section("Offizielle Qualitätsberichte", [
      h("p", { text: "Das Land Berlin veröffentlicht Qualitätskennzahlen der BVG nach Verkehrsmittel. MOVORA übernimmt diese Werte derzeit nicht für die Score-Berechnung." }),
      h("p", {}, externalLink("https://www.berlin.de/sen/uvk/mobilitaet-und-verkehr/verkehrsplanung/oeffentlicher-personennahverkehr/bvg-verkehrsvertrag/qualitaetsvorgaben/", "Qualitätsvorgaben des Landes Berlin ansehen (öffnet neuen Tab)")),
    ])] : []),
    reviewsSection(company, reviews),
  ];
  if (children.length || company.brands?.length) {
    nodes.push(section("Gesellschaften und Marken", h("ul", { className: "mv-related" }, [
      ...children.map((child) => h("li", {}, h("a", { href: `./?slug=${child.slug}` }, [document.createTextNode(child.name), h("span", { className: "kit-badge kit-badge--neutral", text: "Gesellschaft" })]))),
      ...(company.brands ?? []).map((brand) => h("li", {}, h("span", { className: "mv-related-static" }, [document.createTextNode(brand.name), h("span", { className: "kit-badge kit-badge--info", text: "Marke" })]))),
    ])));
  }
  nodes.push(section("Linien", routes.length
    ? table("Linien dieses Unternehmens", ["Linie", "Name", "Status"], routes.map((route) => [route.slug ? link(`${root()}/linien/profil/?slug=${route.slug}`, route.line_number) : route.line_number, route.long_name ?? "—", LABELS.routeStatus[route.status] ?? "—"]))
    : emptyState("Noch keine Linien", "Noch keine Linien zugeordnet", "Linien erscheinen, sobald Fahrplandaten aus einer geprüften Quelle importiert sind.")));
  nodes.push(section("Flotte", fleets.length
    ? table("Zusammengefasste Flottenangaben", ["Fahrzeuge", "Modell", "Antrieb", "Anzahl", "Barrierefrei", "Stand"], fleets.map((fleet) => [
      LABELS.fleet[fleet.vehicle_category] ?? fleet.vehicle_category,
      fleet.vehicle_models ? `${fleet.vehicle_models.manufacturer} ${fleet.vehicle_models.model}` : "—",
      LABELS.propulsion[fleet.propulsion] ?? "—",
      fleet.vehicle_count ?? "Unbekannt",
      fleet.wheelchair_accessible_count ?? "Unbekannt",
      formatDate(fleet.as_of),
    ]))
    : emptyState("Keine Flottendaten", "Noch keine Flottenangaben", "Flottenangaben werden nur mit Quelle und Stand veröffentlicht."), "gray"));
  nodes.push(sourcesSection(sources));
  nodes.push(section("Änderungsverlauf", history.length
    ? table("Öffentliche Änderungen", ["Datum", "Änderung"], history.map((entry) => [formatDate(entry.created_at), entry.action === "set_company_publication" ? "Veröffentlichungsstatus geändert" : entry.action]))
    : emptyState("Keine Einträge", "Noch keine öffentlichen Änderungen", "Freigaben und Korrekturen werden hier mit Datum angezeigt.")));
  return nodes;
}

async function loadRoute(client, slug) {
  const [route, geometry] = await Promise.all([
    client
      .from("routes")
      .select("slug,line_number,long_name,description,status,origin,destination,updated_at,company:companies!routes_company_id_fkey(slug,name),association:transport_associations(name),region:regions(name_de),mode:transport_modes(label_de),route_stops(direction,stop_sequence,stop:stops(name,global_id,wheelchair_boarding)),operators:route_operators(role,data_sources(name,license))")
      .eq("slug", slug)
      .maybeSingle(),
    client.rpc("route_geometry", { p_slug: slug }),
  ]);
  if (route.error || !route.data) return { data: route.data, error: route.error };
  return { data: { ...route.data, geometry: geometry.data ?? null } };
}

const SVG_NS = "http://www.w3.org/2000/svg";

function svg(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

/** Zeichnet Linienverlauf und Haltestellen als SVG; ohne Kartenkacheln, nur aus den Geodaten der Quelle. */
export function routeMap(geometry, label) {
  const lines = (geometry?.shapes ?? []).map((shape) => shape.geometry?.coordinates).filter((coords) => Array.isArray(coords) && coords.length > 1);
  const stops = (geometry?.stops ?? []).filter((stop) => Number.isFinite(stop.lon) && Number.isFinite(stop.lat));
  const points = [...lines.flat(), ...stops.map((stop) => [stop.lon, stop.lat])];
  if (points.length < 2) return null;

  const lons = points.map((point) => point[0]);
  const lats = points.map((point) => point[1]);
  const [minLon, maxLon, minLat, maxLat] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
  const scaleX = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
  const width = 1000;
  const spanX = Math.max((maxLon - minLon) * scaleX, 1e-6);
  const spanY = Math.max(maxLat - minLat, 1e-6);
  const height = Math.round(Math.min(Math.max((spanY / spanX) * width, 260), 900));
  const pad = 40;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;
  const project = ([lon, lat]) => [offsetX + (lon - minLon) * scaleX * scale, height - (offsetY + (lat - minLat) * scale)];

  const root = svg("svg", { viewBox: `0 0 ${width} ${height}`, class: "mv-route-map", role: "img", "aria-label": `Streckenverlauf ${label} mit ${stops.length} Haltestellen` });
  for (const coords of lines) {
    root.append(svg("polyline", { points: coords.map((coord) => project(coord).map((value) => value.toFixed(1)).join(",")).join(" "), class: "mv-route-line" }));
  }
  stops.forEach((stop, index) => {
    const [x, y] = project([stop.lon, stop.lat]);
    const terminal = index === 0 || index === stops.length - 1;
    const dot = svg("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: terminal ? 9 : 5, class: terminal ? "mv-route-stop mv-route-stop--terminal" : "mv-route-stop" });
    const title = svg("title");
    title.textContent = stop.name;
    dot.append(title);
    root.append(dot);
    if (terminal) {
      const text = svg("text", { x: (x + 14).toFixed(1), y: (y + 5).toFixed(1), class: "mv-route-label" });
      text.textContent = stop.name;
      root.append(text);
    }
  });
  return root;
}

function renderRoute(route) {
  const stops = [...(route.route_stops ?? [])].filter((entry) => entry.direction === 0).sort((a, b) => a.stop_sequence - b.stop_sequence);
  const map = routeMap(route.geometry, route.line_number);
  const source = route.operators?.[0]?.data_sources;
  return [
    hero({ badge: route.mode?.label_de ?? "Linie", title: `${route.line_number}${route.long_name ? ` – ${route.long_name}` : ""}`, lead: route.origin && route.destination ? `${route.origin} – ${route.destination}` : route.description, meta: [route.region?.name_de].filter(Boolean), reportRef: route.slug, entityType: "route" }),
    section("Allgemeine Angaben", facts([
      ["Betreiber", route.company ? link(`${root()}/anbieter/profil/?slug=${route.company.slug}`, route.company.name) : "—"],
      ["Verkehrsverbund", route.association?.name ?? "—"],
      ["Status", LABELS.routeStatus[route.status] ?? "—"],
      ["Haltestellen", stops.length ? String(stops.length) : "—"],
      ["Datenart", "Planmäßig (Soll-Fahrplan)"],
      ["Quelle", source ? `${source.name}${source.license ? ` · ${source.license}` : ""}` : "—"],
      ["Zuletzt geändert", formatDate(route.updated_at)],
    ])),
    section("Streckenverlauf", map
      ? [h("div", { className: "mv-route-map-wrap" }, map), h("p", { className: "mv-connection-note", text: "Verlauf aus dem Soll-Fahrplan der Quelle, vereinfacht dargestellt. Keine Echtzeitposition." })]
      : h("div", { className: "mv-map-empty", role: "img", "aria-label": "Karte ohne Daten: Keine Geodaten verfügbar" }, [h("strong", { text: "Keine Geodaten verfügbar" }), h("p", { text: "Der Verlauf wird nur aus geprüften Geodaten gezeichnet." })]), "gray"),
    section("Haltestellen in Reihenfolge", stops.length
      ? table("Haltestellenfolge (eine Fahrtrichtung)", ["Nr.", "Haltestelle", "Barrierefreiheit"], stops.map((entry, index) => [String(index + 1), entry.stop?.global_id ? link(`${root()}/linien/haltestellen/?id=${encodeURIComponent(entry.stop.global_id)}`, entry.stop.name) : entry.stop?.name ?? "—", LABELS.wheelchair[entry.stop?.wheelchair_boarding] ?? "Unbekannt"]))
      : emptyState("Keine Daten", "Keine Haltestellenfolge", "Die Haltestellen erscheinen nach dem Import des Soll-Fahrplans."), "blue"),
    scoreSection([]),
  ];
}

async function loadStop(client, id) {
  const [stop, position] = await Promise.all([
    client
      .from("stops")
      .select("name,global_id,address,wheelchair_boarding,amenities,source_updated_at,region:regions(name_de),route_stops(route:routes(slug,line_number))")
      .eq("global_id", id)
      .maybeSingle(),
    client.rpc("stop_position", { p_global_id: id }),
  ]);
  if (stop.error || !stop.data) return { data: stop.data, error: stop.error };
  return { data: { ...stop.data, position: position.data ?? null } };
}

function renderStop(stop) {
  const lines = [...new Map((stop.route_stops ?? []).filter((entry) => entry.route).map((entry) => [entry.route.line_number, entry.route])).values()];
  const { lat, lon } = stop.position ?? {};
  const hasPosition = Number.isFinite(lat) && Number.isFinite(lon);
  return [
    hero({ badge: "Haltestelle", title: stop.name, meta: [stop.region?.name_de].filter(Boolean), reportRef: stop.global_id, entityType: "stop" }),
    section("Stammdaten", facts([
      ["Haltestellen-ID", stop.global_id],
      ["Adresse", stop.address ?? "—"],
      ["Barrierefreiheit", LABELS.wheelchair[stop.wheelchair_boarding] ?? "Unbekannt"],
      ["Position", hasPosition ? `${lat.toLocaleString("de-DE", { maximumFractionDigits: 5 })}, ${lon.toLocaleString("de-DE", { maximumFractionDigits: 5 })}` : "—"],
      ["Auf der Karte", hasPosition ? externalLink(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`, "OpenStreetMap öffnen") : "—"],
      ["Datenstand", formatDate(stop.source_updated_at)],
    ])),
    section("Angefahrene Linien", lines.length
      ? h("ul", { className: "mv-chip-list" }, lines.map((route) => h("li", {}, route.slug ? link(`${root()}/linien/profil/?slug=${route.slug}`, route.line_number) : document.createTextNode(route.line_number))))
      : emptyState("Keine Daten", "Keine Linien zugeordnet", "Linien erscheinen nach dem Import des Soll-Fahrplans."), "blue"),
    section("Abfahrten", emptyState("Keine Echtzeitquelle", "Keine Live-Abfahrten", "Für diese Haltestelle ist keine Echtzeitquelle angebunden. Es werden keine geschätzten Zeiten angezeigt.")),
  ];
}

async function loadVehicleModel(client, slug) {
  return client
    .from("vehicle_models")
    .select("slug,manufacturer,model,series,vehicle_kind,propulsion,production_from,production_to,length_m,width_m,height_m,max_speed_kmh,seats,capacity_total,features,updated_at")
    .eq("slug", slug)
    .maybeSingle()
    .then(({ data, error }) => ({ data, error }));
}

function renderVehicleModel(model) {
  const featureLabels = { air_conditioning: "Klimaanlage", wifi: "WLAN", usb: "USB-Anschlüsse", power_sockets: "Steckdosen", low_floor: "Niederflureinstieg", wheelchair_spaces: "Rollstuhlplätze", ramp: "Rollstuhlrampe", bike_spaces: "Fahrradstellplätze", toilet: "Toilette", passenger_displays: "Informationsanzeigen" };
  const features = model.features && typeof model.features === "object" ? model.features : {};
  const unit = (value, suffix) => (typeof value === "number" ? `${value.toLocaleString("de-DE")} ${suffix}` : "—");
  return [
    hero({ badge: "Fahrzeugmodell", title: `${model.manufacturer} ${model.model}`, lead: model.series ? `Baureihe ${model.series}` : null, reportRef: model.slug, entityType: "vehicle_model" }),
    section("Technische Daten", facts([
      ["Antrieb", LABELS.propulsion[model.propulsion] ?? "—"],
      ["Produktion", model.production_from ? `${model.production_from}${model.production_to ? `–${model.production_to}` : " bis heute"}` : "—"],
      ["Länge", unit(model.length_m, "m")],
      ["Höchstgeschwindigkeit", unit(model.max_speed_kmh, "km/h")],
      ["Sitzplätze", model.seats ?? "—"],
      ["Gesamtkapazität", model.capacity_total ?? "—"],
    ])),
    section("Ausstattung", table("Ausstattung laut Quelle", ["Ausstattung", "Vorhanden"], Object.entries(featureLabels).map(([key, label]) => [label, features[key] === true ? "Ja" : features[key] === false ? "Nein" : "Unbekannt"])), "blue"),
    scoreSection([]),
  ];
}

const ENTITIES = {
  company: { param: "slug", load: loadCompany, render: renderCompany, title: (data) => data.company.name, notFound: "Kein veröffentlichtes Unternehmensprofil gefunden" },
  route: { param: "slug", load: loadRoute, render: renderRoute, title: (data) => `Linie ${data.line_number}`, notFound: "Keine veröffentlichte Linie gefunden" },
  stop: { param: "id", load: loadStop, render: renderStop, title: (data) => data.name, notFound: "Keine Haltestelle gefunden" },
  vehicle_model: { param: "slug", load: loadVehicleModel, render: renderVehicleModel, title: (data) => `${data.manufacturer} ${data.model}`, notFound: "Kein Fahrzeugmodell gefunden" },
};

function showState(container, title, text) {
  container.append(h("section", { className: "mv-hero mv-hero--text" }, h("div", {}, [
    h("span", { className: "kit-badge kit-badge--neutral", text: "Profil" }),
    h("h1", { text: title }),
    h("p", { className: "mv-lead", text }),
    h("div", { className: "mv-actions" }, [h("a", { className: "btn btn-primary", href: `${root()}/anbieter/`, text: "Zum Verzeichnis" }), h("a", { className: "btn btn-outline-primary", href: `${root()}/beitragen/`, text: "Eintrag vorschlagen" })]),
  ])));
}

export async function mountEntityPage() {
  const type = document.body.dataset.entity;
  const entity = ENTITIES[type];
  if (!entity) return;
  const value = new URLSearchParams(window.location.search).get(entity.param);
  if (!value) return;

  const container = document.querySelector("#main > .container");
  const breadcrumbs = container.querySelector(".mv-breadcrumbs");
  container.replaceChildren(breadcrumbs);
  container.setAttribute("aria-busy", "true");

  const valid = entity.param === "slug" ? slugPattern.test(value) : /^[A-Za-z0-9:._-]{1,120}$/.test(value);
  const { client, issue } = getSupabase();
  try {
    if (!valid) return showState(container, "Ungültige Adresse", "Diese Profiladresse ist nicht gültig.");
    if (!client) return showState(container, "Profil nicht verfügbar", supabaseIssueMessage(issue));
    const { data, error } = await entity.load(client, value);
    if (error) {
      console.error("MOVORA profile request failed", { code: error.code });
      return showState(container, "Profil nicht verfügbar", catalogIssueFromCode(error.code) === "schema-missing"
        ? "Die Datenbank für Profile ist noch nicht eingerichtet."
        : "Das Profil konnte nicht geladen werden. Bitte versuche es später erneut.");
    }
    if (!data) return showState(container, entity.notFound, "Einträge erscheinen erst nach Prüfung und Freigabe. Du kannst einen fehlenden Eintrag vorschlagen.");
    container.append(...entity.render(data));
    document.title = `${entity.title(data)} – MOVORA`;
    const current = breadcrumbs?.querySelector('[aria-current="page"]');
    if (current) current.textContent = entity.title(data);
  } catch (error) {
    console.error("MOVORA profile could not be rendered", error);
    showState(container, "Profil nicht verfügbar", "Das Profil konnte nicht geladen werden. Bitte versuche es später erneut.");
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}
