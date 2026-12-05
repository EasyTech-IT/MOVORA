"""Baut SQL-Batches für den Import von Linien, Haltestellen und Streckenverläufen aus dem DELFI-GTFS-Feed.

Aufruf: python build_import.py <gtfs.zip> <ausgabeordner>
Danach: supabase db query --remote --yes -f <ausgabeordner>/NNN.sql (in Reihenfolge).

Grundsätze:
- Nur Agenturen aus agency-map.json; keine Zuordnung durch Namensähnlichkeit.
- Deterministische IDs (UUIDv5 aus der GTFS-ID): Wiederholte Importe aktualisieren statt zu duplizieren.
- Haltestellenfolge und Verlauf je Richtung aus der Fahrt mit den meisten Halten.
- Verläufe werden nur aus shapes.txt übernommen und verlustarm vereinfacht (Douglas-Peucker, ca. 3 m).
- Ersatzverkehre (route_id mit "|EV") werden nicht als Linie importiert.
"""
import csv, io, json, re, sys, uuid, zipfile, unicodedata
from collections import defaultdict
from pathlib import Path

NAMESPACE = uuid.UUID("6f1c3a52-6d7e-4f0b-9a55-2f6f0c8d1e10")
HERE = Path(__file__).parent
CITY_COMPANIES = {"bvg", "hamburger-hochbahn", "rheinbahn", "ssb-stuttgart", "lvb-leipzig", "dvb-dresden", "uestra", "vgf-frankfurt",
                  "heag-mobilo", "bogestra", "dsw21", "vbk-karlsruhe", "rsag-rostock", "kvg-kassel", "ovb-offenbach"}
SBAHN_AGENCIES = {"12201", "15017", "15337"}
BATCH_BYTES = 1_200_000


def uid(kind, value):
    return str(uuid.uuid5(NAMESPACE, f"delfi:{kind}:{value}"))


def q(value):
    return "null" if value is None or value == "" else "'" + str(value).replace("'", "''") + "'"


def slugify(text):
    text = unicodedata.normalize("NFKD", text.replace("ß", "ss")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def mode_code(company, agency, route_type):
    t = int(route_type)
    if agency in SBAHN_AGENCIES or t == 109:
        return "s_bahn"
    if t == 0 or 900 <= t <= 906:
        return "tram"
    if t == 1 or 400 <= t <= 405:
        return "subway"
    if t == 2 or 100 <= t <= 117:
        return "train_long" if company == "db-fernverkehr" or agency == "13796" or t in (101, 102, 103) else "train_regional"
    if 200 <= t <= 209:
        return "bus_long"
    if t == 3 or 700 <= t <= 716:
        if company == "flix":
            return "bus_long"
        return "city_bus" if company in CITY_COMPANIES else "bus_regional"
    return "other"


def rdp(points, epsilon=0.00003):
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        (x1, y1), (x2, y2) = points[start], points[end]
        dx, dy = x2 - x1, y2 - y1
        norm = (dx * dx + dy * dy) ** 0.5 or 1e-12
        best, index = 0.0, None
        for i in range(start + 1, end):
            x0, y0 = points[i]
            distance = abs(dy * x0 - dx * y0 + x2 * y1 - y2 * x1) / norm
            if distance > best:
                best, index = distance, i
        if index is not None and best > epsilon:
            keep[index] = True
            stack += [(start, index), (index, end)]
    return [point for point, kept in zip(points, keep) if kept]


def reader(archive, name):
    return csv.DictReader(io.TextIOWrapper(archive.open(name), encoding="utf-8-sig"))


def main(zip_path, out_dir):
    mapping = json.loads((HERE / "agency-map.json").read_text(encoding="utf-8"))
    agencies, feed = mapping["agencies"], mapping["feed"]
    archive = zipfile.ZipFile(zip_path)
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.sql"):
        old.unlink()

    routes = {}
    for row in reader(archive, "routes.txt"):
        if row["agency_id"] in agencies and "|EV" not in row["route_id"]:
            routes[row["route_id"]] = row
    print("routes selected:", len(routes))

    trip_key, trip_shape = {}, {}
    for row in reader(archive, "trips.txt"):
        if row["route_id"] in routes:
            trip_key[row["trip_id"]] = (row["route_id"], int(row["direction_id"] or 0))
            trip_shape[row["trip_id"]] = row["shape_id"]
    print("trips:", len(trip_key))

    best = {}
    current_trip, current_rows, seen = None, [], set()

    def flush():
        if current_trip in trip_key and current_rows:
            key = trip_key[current_trip]
            if key not in best or len(current_rows) > len(best[key][1]):
                best[key] = (current_trip, sorted(current_rows))

    for row in reader(archive, "stop_times.txt"):
        trip = row["trip_id"]
        if trip != current_trip:
            flush()
            if trip in seen and trip in trip_key:
                raise SystemExit("stop_times.txt ist nicht nach trip_id gruppiert")
            seen.add(current_trip)
            current_trip, current_rows = trip, []
        if trip in trip_key:
            current_rows.append((int(row["stop_sequence"]), row["stop_id"]))
    flush()
    print("representative trips:", len(best))

    needed_stops = {stop for _, rows in best.values() for _, stop in rows}
    stops = {}
    for row in reader(archive, "stops.txt"):
        stops[row["stop_id"]] = row
    parents = {stops[s]["parent_station"] for s in needed_stops if s in stops and stops[s]["parent_station"]}
    needed_stops |= {p for p in parents if p in stops}

    needed_shapes = {trip_shape[trip] for trip, _ in best.values() if trip_shape.get(trip)}
    shapes = defaultdict(list)
    for row in reader(archive, "shapes.txt"):
        if row["shape_id"] in needed_shapes:
            shapes[row["shape_id"]].append((int(row["shape_pt_sequence"]), float(row["shape_pt_lon"]), float(row["shape_pt_lat"])))

    statements = [f"""insert into public.data_sources (name, type, url, license, status, description, license_status, data_kind, terms_url, update_interval, last_imported_at)
values ({q(feed['name'])}, 'delfi', {q(feed['url'])}, {q(feed['license'])}, 'active', {q('Deutschlandweite Soll-Fahrplandaten der DELFI e.V., Feed-Version ' + feed['version'])}, 'permitted', 'schedule', {q(feed['producer'])}, interval '7 days', now())
on conflict (name) do update set url = excluded.url, license = excluded.license, status = 'active', description = excluded.description, license_status = 'permitted', data_kind = 'schedule', last_imported_at = now();"""]
    source = f"(select id from public.data_sources where name = {q(feed['name'])})"

    ordered = sorted(needed_stops, key=lambda s: (stops[s]["parent_station"] != "", s))
    for i in range(0, len(ordered), 400):
        values = []
        for sid in ordered[i:i + 400]:
            s = stops[sid]
            wheel = {"1": "accessible", "2": "not_accessible"}.get(s["wheelchair_boarding"], "unknown")
            parent = q(uid("stop", s["parent_station"])) + "::uuid" if s["parent_station"] in needed_stops else "null"
            loc = f"'SRID=4326;POINT({float(s['stop_lon']):.6f} {float(s['stop_lat']):.6f})'" if s["stop_lat"] and s["stop_lon"] else "null"
            values.append(f"({q(uid('stop', sid))}::uuid, {q(sid)}, {q(s['stop_name'].strip() or sid)}, {parent}, {loc}, {q(wheel)})")
        statements.append(f"""insert into public.stops (id, global_id, name, parent_stop_id, location, wheelchair_boarding, source_id, source_updated_at)
select v.id, v.global_id, v.name, v.parent::uuid, v.loc::extensions.geography, v.wheel, {source}, now() from (values {', '.join(values)}) as v(id, global_id, name, parent, loc, wheel)
on conflict (global_id) do update set name = excluded.name, location = excluded.location, wheelchair_boarding = excluded.wheelchair_boarding, source_id = excluded.source_id, source_updated_at = excluded.source_updated_at, updated_at = now();""")

    used_slugs, route_rows = set(), []
    for route_id in sorted(routes):
        r = routes[route_id]
        agency = agencies[r["agency_id"]]
        line = (r["route_short_name"] or r["route_long_name"] or route_id).strip()
        base = slugify(f"{agency['company']}-{line}") or slugify(agency["company"])
        slug, n = base, 2
        while slug in used_slugs:
            slug, n = f"{base}-{n}", n + 1
        used_slugs.add(slug)
        rows = best.get((route_id, 0)) or best.get((route_id, 1))
        if not rows:
            continue
        origin = stops.get(rows[1][0][1], {}).get("stop_name")
        dest = stops.get(rows[1][-1][1], {}).get("stop_name")
        route_rows.append((route_id, r, agency, line, slug, origin, dest))

    for i in range(0, len(route_rows), 200):
        values = []
        for route_id, r, agency, line, slug, origin, dest in route_rows[i:i + 200]:
            values.append(f"({q(uid('route', route_id))}::uuid, {q(agency['company'])}, {q(mode_code(agency['company'], r['agency_id'], r['route_type']))}, {q(line[:60])}, {q(r['route_long_name'] or None)}, {q(slug)}, {q(agency.get('brand'))}, {q(origin)}, {q(dest)})")
        statements.append(f"""insert into public.routes (id, company_id, mode_id, line_number, long_name, slug, brand_id, origin, destination, status)
select v.id, c.id, m.id, v.line, v.long_name, v.slug, b.id, v.origin, v.dest, 'active'
from (values {', '.join(values)}) as v(id, company, mode, line, long_name, slug, brand, origin, dest)
join public.companies c on c.slug = v.company
left join public.transport_modes m on m.code = v.mode
left join public.brands b on b.slug = v.brand
on conflict (id) do update set line_number = excluded.line_number, long_name = excluded.long_name, mode_id = excluded.mode_id, brand_id = excluded.brand_id, origin = excluded.origin, destination = excluded.destination, updated_at = now();""")
        operator_values = ", ".join(f"({q(uid('route', rid))}::uuid, {q(a['company'])}, {q(a.get('role', 'operator'))})" for rid, _, a, *_ in route_rows[i:i + 200])
        statements.append(f"""insert into public.route_operators (route_id, company_id, role, source_id)
select v.route_id, c.id, v.role, {source} from (values {operator_values}) as v(route_id, company, role) join public.companies c on c.slug = v.company
on conflict (route_id, company_id, role) do update set source_id = excluded.source_id;""")
        record_values = ", ".join(f"({q(uid('route', rid))}::uuid, {q(rid)})" for rid, *_ in route_rows[i:i + 200])
        statements.append(f"""insert into public.source_records (source_id, entity_type, entity_id, external_id, original_url, valid_from, valid_to)
select {source}, 'route', v.id, v.ext, {q(feed['url'])}, date '2026-11-07', date '2027-03-31' from (values {record_values}) as v(id, ext)
on conflict (source_id, entity_type, external_id) do update set entity_id = excluded.entity_id, last_seen_at = now(), processing_status = 'imported';""")

    imported_routes = {rid for rid, *_ in route_rows}
    stop_rows, shape_rows = [], []
    for (route_id, direction), (trip, rows) in sorted(best.items()):
        if route_id not in imported_routes:
            continue
        for position, (_, sid) in enumerate(rows):
            stop_rows.append(f"({q(uid('route', route_id))}::uuid, {direction}, {position}, {q(uid('stop', sid))}::uuid)")
        points = [(lon, lat) for _, lon, lat in sorted(shapes.get(trip_shape.get(trip), []))]
        if len(points) >= 2:
            simplified = rdp(points)
            wkt = ",".join(f"{lon:.5f} {lat:.5f}" for lon, lat in simplified)
            shape_rows.append((route_id, direction, f"({q(uid('shape', f'{route_id}:{direction}'))}::uuid, {q(uid('route', route_id))}::uuid, {direction}, 'SRID=4326;LINESTRING({wkt})')"))

    for i in range(0, len(stop_rows), 2500):
        statements.append(f"""insert into public.route_stops (route_id, direction, stop_sequence, stop_id, source_id)
select v.route_id, v.direction, v.seq, v.stop_id, {source} from (values {', '.join(stop_rows[i:i + 2500])}) as v(route_id, direction, seq, stop_id)
where exists (select 1 from public.routes r where r.id = v.route_id)
on conflict (route_id, direction, stop_sequence) do update set stop_id = excluded.stop_id, source_id = excluded.source_id;""")

    statements.append(f"delete from public.route_shapes where source_id = {source};")
    chunk, size = [], 0
    for _, _, value in shape_rows:
        chunk.append(value)
        size += len(value)
        if size > 600_000:
            statements.append(f"""insert into public.route_shapes (id, route_id, direction, shape, source_id)
select v.id, v.route_id, v.direction, v.shape::extensions.geography, {source} from (values {', '.join(chunk)}) as v(id, route_id, direction, shape)
where exists (select 1 from public.routes r where r.id = v.route_id);""")
            chunk, size = [], 0
    if chunk:
        statements.append(f"""insert into public.route_shapes (id, route_id, direction, shape, source_id)
select v.id, v.route_id, v.direction, v.shape::extensions.geography, {source} from (values {', '.join(chunk)}) as v(id, route_id, direction, shape)
where exists (select 1 from public.routes r where r.id = v.route_id);""")

    statements.append(f"""insert into public.data_import_jobs (source_id, status, started_at, finished_at, records_created, records_updated, records_rejected)
values ({source}, 'succeeded', now(), now(), {len(route_rows) + len(needed_stops)}, 0, 0);""")
    statements.append(f"""update public.stops set region_code = case substring(global_id from 'de:(\\d\\d)')
  when '01' then 'DE-SH' when '02' then 'DE-HH' when '03' then 'DE-NI' when '04' then 'DE-HB' when '05' then 'DE-NW' when '06' then 'DE-HE'
  when '07' then 'DE-RP' when '08' then 'DE-BW' when '09' then 'DE-BY' when '10' then 'DE-SL' when '11' then 'DE-BE' when '12' then 'DE-BB'
  when '13' then 'DE-MV' when '14' then 'DE-SN' when '15' then 'DE-ST' when '16' then 'DE-TH' end
where source_id = {source} and region_code is null and global_id ~ '^de:\\d\\d';""")

    batch, size, index = [], 0, 0
    def write():
        nonlocal batch, size, index
        if batch:
            (out / f"{index:03d}.sql").write_text("\n".join(batch) + "\n", encoding="utf-8")
            index, batch, size = index + 1, [], 0
    for statement in statements:
        if size + len(statement) > BATCH_BYTES:
            write()
        batch.append(statement)
        size += len(statement)
    write()
    print(f"routes={len(route_rows)} stops={len(needed_stops)} route_stops={len(stop_rows)} shapes={len(shape_rows)} files={index}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
