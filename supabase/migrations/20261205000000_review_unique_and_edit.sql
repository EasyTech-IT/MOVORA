-- Eine Bewertung pro Nutzer und Anbieter, nachträglich bearbeitbar.
-- NICHT automatisch auf Production anwenden: erst die Vorab-Prüfung unten lesen.
--
-- Vorab-Prüfung (nur lesend, vor dem Anwenden ausführen, Ergebnis muss leer sein):
--   select user_id, company_id, count(*) from public.reviews
--   group by user_id, company_id having count(*) > 1;
-- Die Migration bricht selbst mit einer Fehlermeldung ab, wenn Dubletten existieren.
-- Es werden keine Daten gelöscht oder verändert.
--
-- Rollback:
--   drop trigger reviews_reset_status_on_edit on public.reviews;
--   drop function public.reviews_reset_status_on_edit();
--   drop function public.my_review_for_company(uuid);
--   alter table public.reviews drop constraint reviews_one_per_user_company;
--   (Policy "Users can update their own reviews" wie in 20260302000000 wiederherstellen.)

do $$
begin
  if exists (
    select 1 from public.reviews group by user_id, company_id having count(*) > 1
  ) then
    raise exception 'Doppelte Bewertungen pro Nutzer und Anbieter vorhanden. Bitte zuerst manuell bereinigen.';
  end if;
end;
$$;

alter table public.reviews
  add constraint reviews_one_per_user_company unique (user_id, company_id);

-- Bearbeiten: eigene Bewertungen im Status pending oder published. Das Ergebnis muss wieder pending
-- sein (der Trigger setzt das), damit eine veröffentlichte Bewertung nicht ungeprüft geändert wird.
-- flagged und rejected bleiben für Autorinnen und Autoren gesperrt.
drop policy if exists "Users can update their own reviews" on public.reviews;

create policy "Users can edit their own pending or published reviews"
  on public.reviews for update
  using (auth.uid() = user_id and status in ('pending', 'published'))
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and is_verified_traveler = false
  );

create or replace function public.reviews_reset_status_on_edit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and (select auth.uid()) = old.user_id
     and (new.title, new.comment, new.rating_punctuality, new.rating_service,
          new.rating_cleanliness, new.rating_value, new.travel_date)
         is distinct from
         (old.title, old.comment, old.rating_punctuality, old.rating_service,
          old.rating_cleanliness, old.rating_value, old.travel_date) then
    new.status := 'pending';
    new.is_verified_traveler := false;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create trigger reviews_reset_status_on_edit
  before update on public.reviews
  for each row execute function public.reviews_reset_status_on_edit();

-- user_id bleibt für die API-Rollen unlesbar (siehe 20261204000000). Die eigene Bewertung zu einem
-- Anbieter liefert deshalb eine Funktion, die nur Zeilen von auth.uid() zurückgibt.
create or replace function public.my_review_for_company(p_company_id uuid)
returns table (
  id uuid,
  status text,
  title text,
  comment text,
  rating_punctuality smallint,
  rating_service smallint,
  rating_cleanliness smallint,
  rating_value smallint,
  travel_date date
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.status, r.title, r.comment, r.rating_punctuality, r.rating_service,
         r.rating_cleanliness, r.rating_value, r.travel_date
  from public.reviews r
  where r.user_id = (select auth.uid()) and r.company_id = p_company_id;
$$;

revoke all on function public.my_review_for_company(uuid) from public, anon;
grant execute on function public.my_review_for_company(uuid) to authenticated;
