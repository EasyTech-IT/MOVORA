-- MOVORA: Freigabestatus, Nutzerbeiträge, Meldungen, Flotten und Vermietungskategorien.
-- Freigegeben am 24.11.2026. Setzt 20261125000000_mobility_network.sql voraus.

-- 1. Weitere Mobilitätskategorien (Vermietung, Sharing, Fahrdienste) ------------------------------
alter table public.transport_modes drop constraint if exists transport_modes_code_check;
alter table public.transport_modes add constraint transport_modes_code_check check (code in (
  'train_long', 'train_regional', 'bus_long', 'bus_regional', 'taxi', 'ridepooling',
  's_bahn', 'regional_train', 'city_bus', 'metrobus', 'tram', 'subway', 'taxi_platform', 'other',
  'car_rental', 'van_rental', 'carsharing', 'bike_rental', 'escooter_sharing', 'camper_rental', 'chauffeur'
));

insert into public.transport_modes (code, label_de, description_de, icon_name)
values
  ('car_rental', 'Autovermietung', 'Vermietung von Pkw', 'car'),
  ('van_rental', 'Transportervermietung', 'Vermietung von Transportern', 'truck'),
  ('carsharing', 'Carsharing', 'Stationsbasiertes und freies Carsharing', 'car'),
  ('bike_rental', 'Fahrradverleih', 'Fahrrad- und Pedelec-Verleih', 'bike'),
  ('escooter_sharing', 'E-Scooter-Verleih', 'Verleih elektrischer Tretroller', 'zap'),
  ('camper_rental', 'Wohnmobilvermietung', 'Vermietung von Wohnmobilen', 'caravan'),
  ('chauffeur', 'Chauffeurdienst', 'Fahrdienste mit Fahrer', 'user')
on conflict (code) do nothing;

-- 2. Freigabestatus für Unternehmen ----------------------------------------------------------------
-- Neue Einträge sind zunächst nicht öffentlich. Erst eine geprüfte Freigabe veröffentlicht sie.
alter table public.companies add column if not exists publication_status text not null default 'pending_verification'
  check (publication_status in ('pending_verification', 'published', 'rejected', 'archived'));
alter table public.companies add column if not exists published_at timestamptz;
create index if not exists companies_publication_idx on public.companies (publication_status);

drop policy if exists "Companies are viewable by everyone" on public.companies;
create policy companies_public_read on public.companies
  for select to anon, authenticated using (publication_status = 'published');
create policy companies_admin_read on public.companies
  for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator', 'moderator'));
create policy companies_member_read on public.companies
  for select to authenticated
  using (exists (select 1 from public.company_members cm where cm.company_id = companies.id and cm.user_id = (select auth.uid())));

-- Herkunft von Unternehmensdaten ist öffentlich nachvollziehbar, sobald das Unternehmen veröffentlicht ist.
create policy source_records_public_company_read on public.source_records
  for select to anon, authenticated
  using (
    entity_type = 'company'
    and processing_status = 'imported'
    and exists (select 1 from public.companies c where c.id = source_records.entity_id and c.publication_status = 'published')
  );
grant select on public.source_records to anon;

-- 3. Flotten als zusammengefasste Übersicht --------------------------------------------------------
-- Keine Kennzeichen oder personenbezogenen Fahrzeugdaten; einzelne Fahrzeuge bleiben in public.vehicles.
create table if not exists public.company_fleets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  vehicle_model_id uuid references public.vehicle_models(id) on delete set null,
  vehicle_category text not null check (vehicle_category in ('bus', 'coach', 'tram', 'train', 'subway', 'taxi', 'rental_car', 'van', 'bike', 'escooter', 'other')),
  propulsion text check (propulsion in ('diesel', 'electric_battery', 'electric_overhead', 'hybrid', 'hydrogen', 'cng', 'petrol', 'other')),
  vehicle_count int check (vehicle_count is null or vehicle_count >= 0),
  wheelchair_accessible_count int check (wheelchair_accessible_count is null or wheelchair_accessible_count >= 0),
  as_of date not null,
  source_id int not null references public.data_sources(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (wheelchair_accessible_count is null or vehicle_count is null or wheelchair_accessible_count <= vehicle_count)
);
create index if not exists company_fleets_company_idx on public.company_fleets (company_id);
alter table public.company_fleets enable row level security;
create policy company_fleets_public_read on public.company_fleets for select to anon, authenticated using (
  exists (select 1 from public.companies c where c.id = company_fleets.company_id and c.publication_status = 'published')
);
grant select on public.company_fleets to anon, authenticated;
revoke insert, update, delete, truncate on public.company_fleets from anon, authenticated;

-- 4. Nutzerbeiträge: Vorschläge und Meldungen ----------------------------------------------------
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('proposal', 'report')),
  entity_type text not null check (entity_type in ('company', 'route', 'stop', 'vehicle_model', 'vehicle')),
  -- Bei Meldungen der Slug bzw. die ID des betroffenen Datensatzes, bei Vorschlägen leer.
  target_ref text check (target_ref is null or char_length(target_ref) between 1 and 200),
  reason text check (reason in ('new_entry', 'incorrect', 'outdated', 'duplicate', 'other')),
  title text not null check (char_length(title) between 2 and 160),
  details text check (details is null or char_length(details) <= 3000),
  source_url text check (source_url is null or (char_length(source_url) <= 500 and source_url ~ '^https://')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'duplicate')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text check (review_note is null or char_length(review_note) <= 2000),
  created_at timestamptz not null default now(),
  check ((kind = 'proposal' and target_ref is null) or (kind = 'report' and target_ref is not null))
);
create index if not exists contributions_status_idx on public.contributions (status, created_at);
create index if not exists contributions_user_idx on public.contributions (user_id, created_at);
alter table public.contributions enable row level security;

create policy contributions_insert_own on public.contributions for insert to authenticated with check (
  user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null and review_note is null
);
create policy contributions_select_own on public.contributions for select to authenticated
  using (user_id = (select auth.uid()));
create policy contributions_select_moderation on public.contributions for select to authenticated
  using ((select public.current_admin_role()) in ('moderator', 'admin', 'super_admin', 'data_operator'));

revoke all on public.contributions from anon;
revoke update, delete, truncate on public.contributions from authenticated;
grant select on public.contributions to authenticated;
grant insert (user_id, kind, entity_type, target_ref, reason, title, details, source_url) on public.contributions to authenticated;

-- Einfaches Missbrauchslimit: höchstens 10 Beiträge je Nutzer und 24 Stunden.
create or replace function public.contributions_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.contributions c
    where c.user_id = new.user_id and c.created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'Zu viele Beiträge in kurzer Zeit. Bitte versuche es morgen erneut.';
  end if;
  return new;
end;
$$;

create trigger contributions_rate_limit
  before insert on public.contributions
  for each row execute function public.contributions_rate_limit();

-- 5. Moderation und Veröffentlichung nur über geprüfte Funktionen mit Audit-Eintrag ----------------
create or replace function public.review_contribution(p_id uuid, p_status text, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before jsonb;
begin
  if (select public.current_admin_role()) is null
     or (select public.current_admin_role()) not in ('moderator', 'admin', 'super_admin', 'data_operator') then
    raise exception 'Keine Berechtigung';
  end if;
  if p_status not in ('accepted', 'rejected', 'duplicate') then
    raise exception 'Ungültiger Status';
  end if;

  select to_jsonb(c) into v_before from public.contributions c where c.id = p_id and c.status = 'pending';
  if v_before is null then
    raise exception 'Beitrag nicht gefunden oder bereits geprüft';
  end if;

  update public.contributions
  set status = p_status, reviewed_by = (select auth.uid()), reviewed_at = now(), review_note = p_note
  where id = p_id;

  perform public.write_audit_entry('review_contribution', 'contribution', p_id::text, p_note, v_before,
    jsonb_build_object('status', p_status));
end;
$$;

revoke all on function public.review_contribution(uuid, text, text) from public, anon;
grant execute on function public.review_contribution(uuid, text, text) to authenticated;

create or replace function public.set_company_publication(p_company_id uuid, p_status text, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before text;
begin
  if (select public.current_admin_role()) is null
     or (select public.current_admin_role()) not in ('admin', 'super_admin', 'data_operator') then
    raise exception 'Keine Berechtigung';
  end if;
  if p_status not in ('published', 'rejected', 'archived', 'pending_verification') then
    raise exception 'Ungültiger Status';
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 3 then
    raise exception 'Bitte einen Grund angeben';
  end if;

  select publication_status into v_before from public.companies where id = p_company_id;
  if v_before is null then
    raise exception 'Unternehmen nicht gefunden';
  end if;

  update public.companies
  set publication_status = p_status,
      published_at = case when p_status = 'published' then now() else published_at end,
      updated_at = now()
  where id = p_company_id;

  perform public.write_audit_entry('set_company_publication', 'company', p_company_id::text, p_reason,
    jsonb_build_object('publication_status', v_before), jsonb_build_object('publication_status', p_status));
end;
$$;

revoke all on function public.set_company_publication(uuid, text, text) from public, anon;
grant execute on function public.set_company_publication(uuid, text, text) to authenticated;

-- 6. Öffentlicher Änderungsverlauf ohne Personenbezug ----------------------------------------------
create or replace function public.public_change_log(p_company_id uuid)
returns table (action text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select a.action, a.created_at
  from public.audit_log a
  where a.target_type = 'company'
    and a.target_id = p_company_id::text
    and a.action = 'set_company_publication'
    and exists (select 1 from public.companies c where c.id = p_company_id and c.publication_status = 'published')
  order by a.created_at desc
  limit 50;
$$;

revoke all on function public.public_change_log(uuid) from public;
grant execute on function public.public_change_log(uuid) to anon, authenticated;
