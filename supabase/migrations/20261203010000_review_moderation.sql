-- Moderation von Fahrgastbewertungen. Zugriff nur über Rollenprüfung in den Funktionen.

create or replace function public.list_pending_reviews()
returns table (
  id uuid,
  company_name text,
  title text,
  comment text,
  rating_punctuality smallint,
  rating_service smallint,
  rating_cleanliness smallint,
  rating_value smallint,
  travel_date date,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select public.current_admin_role()) is null
     or (select public.current_admin_role()) not in ('moderator', 'admin', 'super_admin', 'data_operator') then
    raise exception 'Keine Berechtigung';
  end if;
  return query
    select r.id, c.name, r.title, r.comment, r.rating_punctuality, r.rating_service,
           r.rating_cleanliness, r.rating_value, r.travel_date, r.created_at
    from public.reviews r
    join public.companies c on c.id = r.company_id
    where r.status = 'pending'
    order by r.created_at
    limit 200;
end;
$$;

revoke all on function public.list_pending_reviews() from public, anon;
grant execute on function public.list_pending_reviews() to authenticated;

create or replace function public.moderate_review(p_id uuid, p_status text, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before text;
begin
  if (select public.current_admin_role()) is null
     or (select public.current_admin_role()) not in ('moderator', 'admin', 'super_admin', 'data_operator') then
    raise exception 'Keine Berechtigung';
  end if;
  if p_status not in ('published', 'rejected', 'flagged') then
    raise exception 'Ungültiger Status';
  end if;
  if p_note is null or char_length(trim(p_note)) < 3 then
    raise exception 'Bitte einen Grund angeben';
  end if;

  select status into v_before from public.reviews where id = p_id and status = 'pending';
  if v_before is null then
    raise exception 'Bewertung nicht gefunden oder bereits geprüft';
  end if;

  update public.reviews set status = p_status, updated_at = now() where id = p_id;

  perform public.write_audit_entry('moderate_review', 'review', p_id::text, p_note,
    jsonb_build_object('status', v_before), jsonb_build_object('status', p_status));
end;
$$;

revoke all on function public.moderate_review(uuid, text, text) from public, anon;
grant execute on function public.moderate_review(uuid, text, text) to authenticated;
