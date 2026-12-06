-- Gemessene Abfahrten (Soll/Ist) als Grundlage für den Pünktlichkeitswert.
-- Schreiben nur mit Service-Role (Sammelskript); kein Zugriff für anon/authenticated.
create table if not exists public.departure_observations (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies(id) on delete cascade,
  stop_id uuid references public.stops(id) on delete set null,
  external_trip_id text not null,
  line_name text,
  planned_at timestamptz not null,
  delay_seconds int,
  cancelled boolean not null default false,
  observed_at timestamptz not null,
  source_id int not null references public.data_sources(id) on delete restrict,
  unique (source_id, external_trip_id, planned_at),
  check (cancelled or delay_seconds is not null)
);
create index if not exists departure_observations_company_idx
  on public.departure_observations (company_id, planned_at desc);

alter table public.departure_observations enable row level security;
revoke all on public.departure_observations from anon, authenticated;

-- Anteil pünktlicher Abfahrten (Verspätung unter 5 Minuten, nicht ausgefallen) je Unternehmen.
-- Gibt keine Zeile zurück, wenn weniger als p_min_samples Messungen vorliegen.
create or replace function public.company_punctuality(p_days int default 30, p_min_samples int default 200)
returns table (company_id uuid, sample_count bigint, on_time_share numeric)
language sql
security definer
set search_path = public
stable
as $$
  select o.company_id,
         count(*) as sample_count,
         round(100.0 * count(*) filter (where not o.cancelled and o.delay_seconds < 300) / count(*), 1)
  from public.departure_observations o
  join public.companies c on c.id = o.company_id and c.publication_status = 'published'
  where o.planned_at >= now() - make_interval(days => p_days)
  group by o.company_id
  having count(*) >= p_min_samples;
$$;
grant execute on function public.company_punctuality(int, int) to anon, authenticated;
