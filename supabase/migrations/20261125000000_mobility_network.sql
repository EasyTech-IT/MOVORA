-- MOVORA: Mobilitätsnetz, Fahrzeuge, Datenquellen-Herkunft und Scoring-Snapshots (Phase B).
-- Status: Freigegeben am 24.11.2026.
-- Baut auf 20260301000000_admin_roles_and_audit.sql und 20260302000000_movora_core_schema.sql auf.
-- Grundsätze:
--   * Keine Seed-Daten: keine Unternehmen, Linien, Fahrzeuge, Bewertungen oder Scores.
--   * Öffentliche Stammdaten sind lesbar, Schreibzugriffe nur serverseitig (service_role) oder über
--     geprüfte Admin-Funktionen. Clients erhalten keine Insert-, Update- oder Delete-Rechte.
--   * Fehlende Werte bleiben NULL und werden nie als 0 gespeichert.
--   * Planmäßige, Echtzeit- und historische Daten werden getrennt gespeichert.

create extension if not exists postgis with schema extensions;

-- 1. MOBILITÄTSKATEGORIEN ------------------------------------------------------------------------
-- Bestehende Codes bleiben gültig; neue Kategorien werden ergänzt.
alter table public.transport_modes drop constraint if exists transport_modes_code_check;
alter table public.transport_modes add constraint transport_modes_code_check check (code in (
  'train_long', 'train_regional', 'bus_long', 'bus_regional', 'taxi', 'ridepooling',
  's_bahn', 'regional_train', 'city_bus', 'metrobus', 'tram', 'subway', 'taxi_platform', 'other'
));
alter table public.transport_modes add column if not exists parent_code text;
alter table public.transport_modes add column if not exists sort_order smallint;

insert into public.transport_modes (code, label_de, description_de, icon_name)
values
  ('s_bahn', 'S-Bahn', 'S-Bahn-Netze in Ballungsräumen', 'train-front'),
  ('regional_train', 'Regionalbahn', 'Regionalbahn und Regional-Express', 'train-front'),
  ('city_bus', 'Stadtbus', 'Städtischer Linienbusverkehr', 'bus-front'),
  ('metrobus', 'Metrobus', 'Hochfrequente Buslinien in Städten', 'bus-front'),
  ('tram', 'Straßenbahn', 'Straßen- und Stadtbahnen', 'tram-front'),
  ('subway', 'U-Bahn', 'Untergrundbahnen', 'train-front'),
  ('taxi_platform', 'Taxi-Plattform', 'Vermittlungsplattformen für Taxifahrten', 'smartphone'),
  ('other', 'Weitere Mobilitätsanbieter', 'Noch nicht gesondert erfasste Angebote', 'circle')
on conflict (code) do nothing;

-- 2. REGIONEN UND VERKEHRSVERBÜNDE ---------------------------------------------------------------
create table if not exists public.regions (
  code text primary key check (code ~ '^DE(-[A-Z]{2})?$'),
  name_de text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.transport_associations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 160),
  short_name text,
  website_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transport_association_regions (
  association_id uuid not null references public.transport_associations(id) on delete cascade,
  region_code text not null references public.regions(code) on delete restrict,
  primary key (association_id, region_code)
);

-- 3. UNTERNEHMENSSTRUKTUR -------------------------------------------------------------------------
-- Unternehmensgruppen, Unternehmen und Behörden bleiben in companies; die Gruppe ist ein Elternobjekt.
-- Verkehrsbetreiber sind Unternehmen in der Rolle "operator" an einer Linie (siehe route_operators).
alter table public.companies add column if not exists organization_kind text not null default 'company'
  check (organization_kind in ('group', 'company', 'public_authority', 'platform'));
alter table public.companies add column if not exists parent_company_id uuid references public.companies(id) on delete set null;
alter table public.companies add column if not exists country_code text not null default 'DE' check (country_code ~ '^[A-Z]{2}$');
alter table public.companies add column if not exists verification_status text not null default 'unverified'
  check (verification_status in ('unverified', 'source_confirmed', 'company_verified'));
alter table public.companies add column if not exists is_active boolean not null default true;
alter table public.companies add constraint companies_parent_not_self check (parent_company_id is null or parent_company_id <> id);
create index if not exists companies_parent_idx on public.companies (parent_company_id);
create unique index if not exists companies_name_country_uidx on public.companies (lower(name), country_code);

-- Ein Unternehmen kann mehrere Kategorien bedienen; companies.mode_id bleibt als Hauptkategorie.
create table if not exists public.company_transport_modes (
  company_id uuid not null references public.companies(id) on delete cascade,
  mode_id int not null references public.transport_modes(id) on delete restrict,
  source_id int references public.data_sources(id) on delete set null,
  primary key (company_id, mode_id)
);

create table if not exists public.company_regions (
  company_id uuid not null references public.companies(id) on delete cascade,
  region_code text not null references public.regions(code) on delete restrict,
  primary key (company_id, region_code)
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 120),
  website_url text,
  created_at timestamptz not null default now()
);
create index if not exists brands_company_idx on public.brands (company_id);

-- 4. LINIEN ---------------------------------------------------------------------------------------
-- Die vorhandene Tabelle routes ist das Linienobjekt (GTFS: route). Sie wird erweitert statt dupliziert.
alter table public.routes alter column origin drop not null;
alter table public.routes alter column destination drop not null;
alter table public.routes add column if not exists slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.routes add column if not exists long_name text;
alter table public.routes add column if not exists description text;
alter table public.routes add column if not exists brand_id uuid references public.brands(id) on delete set null;
alter table public.routes add column if not exists association_id uuid references public.transport_associations(id) on delete set null;
alter table public.routes add column if not exists region_code text references public.regions(code) on delete set null;
alter table public.routes add column if not exists status text not null default 'active'
  check (status in ('active', 'suspended', 'discontinued', 'unknown'));
alter table public.routes add column if not exists updated_at timestamptz not null default now();
create index if not exists routes_company_idx on public.routes (company_id);
create index if not exists routes_line_number_idx on public.routes (line_number);
comment on column public.routes.via_stops is 'Veraltet: Haltestellenfolge liegt in route_stops.';

-- Betreiber einer Linie mit Gültigkeitszeitraum. Eine Linie kann nacheinander verschiedene Betreiber haben.
create table if not exists public.route_operators (
  route_id uuid not null references public.routes(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  role text not null default 'operator' check (role in ('operator', 'subcontractor', 'contracting_authority')),
  valid_from date,
  valid_to date,
  source_id int not null references public.data_sources(id) on delete restrict,
  primary key (route_id, company_id, role),
  check (valid_to is null or valid_from is null or valid_to >= valid_from)
);

-- 5. HALTESTELLEN UND STRECKEN --------------------------------------------------------------------
create table if not exists public.stops (
  id uuid primary key default gen_random_uuid(),
  global_id text unique,
  name text not null check (char_length(name) between 1 and 200),
  parent_stop_id uuid references public.stops(id) on delete set null,
  location extensions.geography(Point, 4326),
  address text,
  region_code text references public.regions(code) on delete set null,
  responsible_company_id uuid references public.companies(id) on delete set null,
  wheelchair_boarding text check (wheelchair_boarding in ('accessible', 'not_accessible', 'unknown')),
  amenities jsonb not null default '{}'::jsonb check (jsonb_typeof(amenities) = 'object'),
  source_id int references public.data_sources(id) on delete set null,
  source_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.stops.global_id is 'Bundesweit eindeutige Haltestellen-ID (DHID), sofern in der Quelle vorhanden.';
create index if not exists stops_location_gix on public.stops using gist (location);
create index if not exists stops_name_search_idx on public.stops using gin (to_tsvector('german', name));

create table if not exists public.route_stops (
  route_id uuid not null references public.routes(id) on delete cascade,
  direction smallint not null default 0 check (direction in (0, 1)),
  stop_sequence int not null check (stop_sequence >= 0),
  stop_id uuid not null references public.stops(id) on delete restrict,
  source_id int not null references public.data_sources(id) on delete restrict,
  primary key (route_id, direction, stop_sequence)
);
create index if not exists route_stops_stop_idx on public.route_stops (stop_id);

-- Streckenverläufe nur aus Geodaten der Quelle, niemals geschätzt.
create table if not exists public.route_shapes (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  direction smallint not null default 0 check (direction in (0, 1)),
  shape extensions.geography(LineString, 4326) not null,
  length_m numeric check (length_m is null or length_m > 0),
  source_id int not null references public.data_sources(id) on delete restrict,
  valid_from date,
  valid_to date,
  created_at timestamptz not null default now()
);
create index if not exists route_shapes_route_idx on public.route_shapes (route_id);
create index if not exists route_shapes_shape_gix on public.route_shapes using gist (shape);

-- 6. FAHRZEUGE ------------------------------------------------------------------------------------
create table if not exists public.vehicle_models (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  manufacturer text not null,
  model text not null,
  series text,
  vehicle_kind text not null check (vehicle_kind in ('bus', 'coach', 'tram', 'train', 'subway', 'car', 'other')),
  propulsion text check (propulsion in ('diesel', 'electric_battery', 'electric_overhead', 'hybrid', 'hydrogen', 'cng', 'other')),
  production_from smallint check (production_from between 1900 and 2100),
  production_to smallint check (production_to between 1900 and 2100),
  length_m numeric check (length_m is null or length_m > 0),
  width_m numeric check (width_m is null or width_m > 0),
  height_m numeric check (height_m is null or height_m > 0),
  max_speed_kmh smallint check (max_speed_kmh is null or max_speed_kmh > 0),
  seats smallint check (seats is null or seats >= 0),
  capacity_total smallint check (capacity_total is null or capacity_total >= 0),
  -- Ausstattung als Schlüssel mit true/false; fehlende Schlüssel bedeuten "unbekannt".
  features jsonb not null default '{}'::jsonb check (jsonb_typeof(features) = 'object'),
  source_id int references public.data_sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (manufacturer, model, series),
  check (production_to is null or production_from is null or production_to >= production_from)
);

-- Konkrete Fahrzeuge nur mit eindeutiger Kennung des Betreibers.
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  model_id uuid references public.vehicle_models(id) on delete set null,
  operator_company_id uuid not null references public.companies(id) on delete restrict,
  fleet_number text not null check (char_length(fleet_number) between 1 and 60),
  build_year smallint check (build_year between 1900 and 2100),
  status text not null default 'unknown' check (status in ('in_service', 'reserve', 'retired', 'unknown')),
  region_code text references public.regions(code) on delete set null,
  features jsonb not null default '{}'::jsonb check (jsonb_typeof(features) = 'object'),
  source_id int not null references public.data_sources(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (operator_company_id, fleet_number)
);

-- Belegte Einsätze: Modell oder Fahrzeug auf einer Linie, jeweils mit Quelle.
create table if not exists public.vehicle_route_assignments (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  vehicle_model_id uuid references public.vehicle_models(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete cascade,
  valid_from date,
  valid_to date,
  source_id int not null references public.data_sources(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (num_nonnulls(vehicle_model_id, vehicle_id) = 1),
  check (valid_to is null or valid_from is null or valid_to >= valid_from)
);
create index if not exists vehicle_route_assignments_route_idx on public.vehicle_route_assignments (route_id);

-- 7. FAHRTEN UND ECHTZEIT -------------------------------------------------------------------------
-- Planmäßige Fahrten aus dem Soll-Fahrplan.
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes(id) on delete cascade,
  external_trip_id text not null,
  service_date date not null,
  direction smallint check (direction in (0, 1)),
  headsign text,
  planned_departure timestamptz,
  planned_arrival timestamptz,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  source_id int not null references public.data_sources(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (source_id, external_trip_id, service_date),
  check (planned_arrival is null or planned_departure is null or planned_arrival >= planned_departure)
);
create index if not exists trips_route_date_idx on public.trips (route_id, service_date);

create table if not exists public.trip_stop_times (
  trip_id uuid not null references public.trips(id) on delete cascade,
  stop_sequence int not null check (stop_sequence >= 0),
  stop_id uuid not null references public.stops(id) on delete restrict,
  planned_arrival timestamptz,
  planned_departure timestamptz,
  primary key (trip_id, stop_sequence)
);

-- Echtzeit- und historische Zustände getrennt vom Plan; jeder Eintrag nennt seine Datenart.
create table if not exists public.trip_updates (
  id bigint generated always as identity primary key,
  trip_id uuid not null references public.trips(id) on delete cascade,
  data_kind text not null check (data_kind in ('realtime', 'historical')),
  status text not null check (status in ('scheduled', 'delayed', 'cancelled', 'partially_cancelled', 'completed', 'unknown')),
  delay_seconds int,
  stop_sequence int,
  observed_at timestamptz not null,
  received_at timestamptz not null default now(),
  source_id int not null references public.data_sources(id) on delete restrict
);
create index if not exists trip_updates_trip_idx on public.trip_updates (trip_id, observed_at desc);

-- 8. DATENQUELLEN, HERKUNFT UND IMPORTE ----------------------------------------------------------
alter table public.data_sources drop constraint if exists data_sources_type_check;
alter table public.data_sources add constraint data_sources_type_check check (type in (
  'gtfs', 'bnetza', 'mobilithek', 'user_reviews', 'manual',
  'gtfs_rt', 'gbfs', 'delfi', 'db_api', 'association_api', 'company_provided', 'external_reviews', 'geodata'
));
alter table public.data_sources add column if not exists description text;
alter table public.data_sources add column if not exists terms_url text;
alter table public.data_sources add column if not exists license_status text not null default 'unchecked'
  check (license_status in ('unchecked', 'permitted', 'restricted', 'not_permitted'));
alter table public.data_sources add column if not exists update_interval interval;
alter table public.data_sources add column if not exists data_kind text
  check (data_kind in ('schedule', 'realtime', 'historical', 'master_data', 'reviews', 'geodata'));

-- Ein Eintrag je importiertem Quelldatensatz macht Importe idempotent und duplikatsicher.
create table if not exists public.source_records (
  id bigint generated always as identity primary key,
  source_id int not null references public.data_sources(id) on delete restrict,
  entity_type text not null check (entity_type in ('company', 'brand', 'route', 'stop', 'trip', 'vehicle_model', 'vehicle', 'external_rating')),
  entity_id uuid,
  external_id text not null,
  original_url text,
  checksum text,
  valid_from date,
  valid_to date,
  first_imported_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  processing_status text not null default 'imported' check (processing_status in ('imported', 'rejected', 'superseded')),
  unique (source_id, entity_type, external_id)
);
create index if not exists source_records_entity_idx on public.source_records (entity_type, entity_id);

create table if not exists public.data_import_jobs (
  id bigint generated always as identity primary key,
  source_id int not null references public.data_sources(id) on delete restrict,
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
  triggered_by uuid,
  started_at timestamptz,
  finished_at timestamptz,
  records_created int check (records_created >= 0),
  records_updated int check (records_updated >= 0),
  records_rejected int check (records_rejected >= 0),
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.data_import_logs (
  id bigint generated always as identity primary key,
  job_id bigint not null references public.data_import_jobs(id) on delete cascade,
  level text not null check (level in ('info', 'warning', 'error')),
  message text not null,
  context jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.data_quality_checks (
  id bigint generated always as identity primary key,
  job_id bigint references public.data_import_jobs(id) on delete cascade,
  source_id int not null references public.data_sources(id) on delete restrict,
  validator text not null check (validator in ('gtfs_schedule', 'gtfs_realtime', 'gbfs', 'geodata', 'master_data', 'reviews')),
  result text not null check (result in ('passed', 'warnings', 'failed')),
  findings jsonb not null default '[]'::jsonb,
  checked_at timestamptz not null default now()
);

-- Externe Bewertungen getrennt von MOVORA-Bewertungen, nur mit geklärten Nutzungsrechten.
create table if not exists public.external_ratings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  source_id int not null references public.data_sources(id) on delete restrict,
  original_value numeric not null,
  original_scale_min numeric not null,
  original_scale_max numeric not null,
  rating_count int check (rating_count is null or rating_count >= 0),
  published_at timestamptz,
  collected_at timestamptz not null,
  original_url text,
  license_status text not null check (license_status in ('permitted', 'restricted')),
  created_at timestamptz not null default now(),
  check (original_scale_max > original_scale_min),
  check (original_value between original_scale_min and original_scale_max)
);

-- 9. SCORING --------------------------------------------------------------------------------------
-- Methodiken sind versioniert. Nur eine freigegebene Methodik darf veröffentlichte Snapshots erzeugen.
create table if not exists public.scoring_methodologies (
  id uuid primary key default gen_random_uuid(),
  version text unique not null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'retired')),
  description text,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (status <> 'approved' or (approved_by is not null and approved_at is not null))
);

create table if not exists public.scoring_categories (
  id uuid primary key default gen_random_uuid(),
  methodology_id uuid not null references public.scoring_methodologies(id) on delete cascade,
  mode_id int not null references public.transport_modes(id) on delete restrict,
  target_type text not null check (target_type in ('company', 'route', 'vehicle_model', 'vehicle', 'stop')),
  min_reviews int check (min_reviews is null or min_reviews >= 0),
  min_coverage numeric check (min_coverage is null or min_coverage between 0 and 1),
  operational_weight numeric check (operational_weight is null or operational_weight between 0 and 1),
  community_weight numeric check (community_weight is null or community_weight between 0 and 1),
  unique (methodology_id, mode_id, target_type)
);

create table if not exists public.scoring_criteria (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.scoring_categories(id) on delete cascade,
  code text not null check (code ~ '^[a-z_]+$'),
  label_de text not null,
  component text not null check (component in ('community', 'operational')),
  weight numeric check (weight is null or weight >= 0),
  measurement text,
  unique (category_id, code)
);

create table if not exists public.score_snapshots (
  id uuid primary key default gen_random_uuid(),
  methodology_id uuid not null references public.scoring_methodologies(id) on delete restrict,
  category_id uuid not null references public.scoring_categories(id) on delete restrict,
  target_type text not null check (target_type in ('company', 'route', 'vehicle_model', 'vehicle', 'stop')),
  target_id uuid not null,
  period_start date not null,
  period_end date not null,
  community_score numeric check (community_score between 0 and 100),
  operational_score numeric check (operational_score between 0 and 100),
  overall_score numeric check (overall_score between 0 and 100),
  data_status text not null check (data_status in ('sufficient', 'limited', 'insufficient', 'stale', 'none')),
  coverage numeric check (coverage between 0 and 1),
  confidence numeric check (confidence between 0 and 1),
  review_count int not null default 0 check (review_count >= 0),
  independent_sources int not null default 0 check (independent_sources >= 0),
  inputs jsonb not null,
  is_published boolean not null default false,
  computed_at timestamptz not null default now(),
  check (period_end >= period_start),
  check (not is_published or data_status in ('sufficient', 'limited'))
);
create index if not exists score_snapshots_target_idx on public.score_snapshots (target_type, target_id, computed_at desc);

create table if not exists public.score_components (
  snapshot_id uuid not null references public.score_snapshots(id) on delete cascade,
  criterion_id uuid not null references public.scoring_criteria(id) on delete restrict,
  raw_value numeric,
  normalized_value numeric check (normalized_value between 0 and 100),
  weight numeric,
  data_points int not null default 0 check (data_points >= 0),
  excluded_reason text,
  primary key (snapshot_id, criterion_id),
  check (normalized_value is not null or excluded_reason is not null)
);

-- Veröffentlichte Snapshots dürfen nur von freigegebenen Methodiken stammen.
create or replace function public.score_snapshot_require_approved()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_published and not exists (
    select 1 from public.scoring_methodologies m where m.id = new.methodology_id and m.status = 'approved'
  ) then
    raise exception 'Snapshots dürfen nur mit freigegebener Methodik veröffentlicht werden';
  end if;
  return new;
end;
$$;

create trigger score_snapshots_require_approved
  before insert on public.score_snapshots
  for each row execute function public.score_snapshot_require_approved();

-- Snapshots und ihre Komponenten sind unveränderlich; neue Berechnungen erzeugen neue Snapshots.
create or replace function public.score_snapshot_block_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Score-Snapshots sind unveränderlich';
end;
$$;

create trigger score_snapshots_immutable
  before update or delete on public.score_snapshots
  for each row execute function public.score_snapshot_block_changes();

create trigger score_components_immutable
  before update or delete on public.score_components
  for each row execute function public.score_snapshot_block_changes();

-- 10. ROW LEVEL SECURITY --------------------------------------------------------------------------
alter table public.regions enable row level security;
alter table public.transport_associations enable row level security;
alter table public.transport_association_regions enable row level security;
alter table public.company_transport_modes enable row level security;
alter table public.company_regions enable row level security;
alter table public.brands enable row level security;
alter table public.route_operators enable row level security;
alter table public.stops enable row level security;
alter table public.route_stops enable row level security;
alter table public.route_shapes enable row level security;
alter table public.vehicle_models enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_route_assignments enable row level security;
alter table public.trips enable row level security;
alter table public.trip_stop_times enable row level security;
alter table public.trip_updates enable row level security;
alter table public.source_records enable row level security;
alter table public.data_import_jobs enable row level security;
alter table public.data_import_logs enable row level security;
alter table public.data_quality_checks enable row level security;
alter table public.external_ratings enable row level security;
alter table public.scoring_methodologies enable row level security;
alter table public.scoring_categories enable row level security;
alter table public.scoring_criteria enable row level security;
alter table public.score_snapshots enable row level security;
alter table public.score_components enable row level security;

-- Öffentliche Stammdaten: Lesen für alle, keine Schreibrechte für Clients.
create policy regions_public_read on public.regions for select to anon, authenticated using (true);
create policy transport_associations_public_read on public.transport_associations for select to anon, authenticated using (true);
create policy transport_association_regions_public_read on public.transport_association_regions for select to anon, authenticated using (true);
create policy company_transport_modes_public_read on public.company_transport_modes for select to anon, authenticated using (true);
create policy company_regions_public_read on public.company_regions for select to anon, authenticated using (true);
create policy brands_public_read on public.brands for select to anon, authenticated using (true);
create policy route_operators_public_read on public.route_operators for select to anon, authenticated using (true);
create policy stops_public_read on public.stops for select to anon, authenticated using (true);
create policy route_stops_public_read on public.route_stops for select to anon, authenticated using (true);
create policy route_shapes_public_read on public.route_shapes for select to anon, authenticated using (true);
create policy vehicle_models_public_read on public.vehicle_models for select to anon, authenticated using (true);
create policy vehicles_public_read on public.vehicles for select to anon, authenticated using (true);
create policy vehicle_route_assignments_public_read on public.vehicle_route_assignments for select to anon, authenticated using (true);
create policy trips_public_read on public.trips for select to anon, authenticated using (true);
create policy trip_stop_times_public_read on public.trip_stop_times for select to anon, authenticated using (true);
create policy trip_updates_public_read on public.trip_updates for select to anon, authenticated using (true);
create policy external_ratings_public_read on public.external_ratings for select to anon, authenticated using (license_status = 'permitted');
create policy scoring_methodologies_public_read on public.scoring_methodologies for select to anon, authenticated using (status <> 'draft');
create policy scoring_categories_public_read on public.scoring_categories for select to anon, authenticated using (
  exists (select 1 from public.scoring_methodologies m where m.id = methodology_id and m.status <> 'draft')
);
create policy scoring_criteria_public_read on public.scoring_criteria for select to anon, authenticated using (
  exists (
    select 1 from public.scoring_categories c
    join public.scoring_methodologies m on m.id = c.methodology_id
    where c.id = category_id and m.status <> 'draft'
  )
);
create policy score_snapshots_public_read on public.score_snapshots for select to anon, authenticated using (is_published);
create policy score_components_public_read on public.score_components for select to anon, authenticated using (
  exists (select 1 from public.score_snapshots s where s.id = snapshot_id and s.is_published)
);

-- Admin-Lesezugriff auf interne Daten (Rollen aus der Admin-Migration).
create policy scoring_methodologies_admin_read on public.scoring_methodologies for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy scoring_categories_admin_read on public.scoring_categories for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy scoring_criteria_admin_read on public.scoring_criteria for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy score_snapshots_admin_read on public.score_snapshots for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy score_components_admin_read on public.score_components for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy source_records_admin_read on public.source_records for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy data_import_jobs_admin_read on public.data_import_jobs for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy data_import_logs_admin_read on public.data_import_logs for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy data_quality_checks_admin_read on public.data_quality_checks for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));
create policy external_ratings_admin_read on public.external_ratings for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator'));

-- Grants: nur Lesen. Schreiben erfolgt serverseitig mit service_role nach Rollenprüfung.
grant select on
  public.regions, public.transport_associations, public.transport_association_regions,
  public.company_transport_modes, public.company_regions, public.brands, public.route_operators,
  public.stops, public.route_stops, public.route_shapes, public.vehicle_models, public.vehicles,
  public.vehicle_route_assignments, public.trips, public.trip_stop_times, public.trip_updates,
  public.external_ratings, public.scoring_methodologies, public.scoring_categories,
  public.scoring_criteria, public.score_snapshots, public.score_components
  to anon, authenticated;
grant select on public.source_records, public.data_import_jobs, public.data_import_logs, public.data_quality_checks to authenticated;
revoke insert, update, delete, truncate on
  public.regions, public.transport_associations, public.transport_association_regions,
  public.company_transport_modes, public.company_regions, public.brands, public.route_operators,
  public.stops, public.route_stops, public.route_shapes, public.vehicle_models, public.vehicles,
  public.vehicle_route_assignments, public.trips, public.trip_stop_times, public.trip_updates,
  public.source_records, public.data_import_jobs, public.data_import_logs, public.data_quality_checks,
  public.external_ratings, public.scoring_methodologies, public.scoring_categories,
  public.scoring_criteria, public.score_snapshots, public.score_components
  from anon, authenticated;

-- Regionen sind öffentliche Stammdaten (ISO 3166-2:DE), keine Bewertungs- oder Unternehmensdaten.
insert into public.regions (code, name_de) values
  ('DE', 'Deutschland'), ('DE-BW', 'Baden-Württemberg'), ('DE-BY', 'Bayern'), ('DE-BE', 'Berlin'),
  ('DE-BB', 'Brandenburg'), ('DE-HB', 'Bremen'), ('DE-HH', 'Hamburg'), ('DE-HE', 'Hessen'),
  ('DE-MV', 'Mecklenburg-Vorpommern'), ('DE-NI', 'Niedersachsen'), ('DE-NW', 'Nordrhein-Westfalen'),
  ('DE-RP', 'Rheinland-Pfalz'), ('DE-SL', 'Saarland'), ('DE-SN', 'Sachsen'), ('DE-ST', 'Sachsen-Anhalt'),
  ('DE-SH', 'Schleswig-Holstein'), ('DE-TH', 'Thüringen')
on conflict (code) do nothing;
