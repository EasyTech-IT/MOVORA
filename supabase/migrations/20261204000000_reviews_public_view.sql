-- Öffentliches Lesen von Bewertungen ohne Autoren-ID.
-- 20261203050000 vergab SELECT auf die gesamte Tabelle reviews und machte user_id
-- damit für alle lesbar. Diese Migration ersetzt das:
--   * anon liest ausschließlich die View public_reviews (nur veröffentlicht, ohne user_id),
--   * authenticated liest die Tabelle nur über Spaltenrechte ohne user_id (RLS: veröffentlicht oder eigen),
--   * Schreibrechte bleiben unverändert (Insert/Update-Spalten aus 20261203050000).

revoke select on public.reviews from anon, authenticated;

grant select (id, company_id, route_id, title, comment, rating_punctuality, rating_service,
              rating_cleanliness, rating_value, travel_date, is_verified_traveler, status,
              created_at, updated_at)
  on public.reviews to authenticated;

-- Bewusst security definer (Standard für Views): Die View filtert selbst auf veröffentlichte
-- Bewertungen und gibt keine Autoren-ID, keinen Status und keine Moderationsdaten heraus.
create or replace view public.public_reviews as
select
  r.id,
  r.company_id,
  r.title,
  r.comment,
  r.rating_punctuality,
  r.rating_service,
  r.rating_cleanliness,
  r.rating_value,
  r.travel_date,
  r.is_verified_traveler,
  r.created_at,
  (select rr.reply_text from public.review_replies rr where rr.review_id = r.id) as reply_text
from public.reviews r
where r.status = 'published';

revoke all on public.public_reviews from public, anon, authenticated;
grant select on public.public_reviews to anon, authenticated;

-- Beitragsprüfung: Zeile sperren, damit parallele Entscheidungen nicht doppelt auditiert werden.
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

  select to_jsonb(c) into v_before from public.contributions c
  where c.id = p_id and c.status = 'pending'
  for update;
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
