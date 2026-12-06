-- NUR für das Testprojekt movora-test (fokctzhbhxhvlsgpompc). Bewusst NICHT unter supabase/migrations,
-- damit `supabase db push` es nie auf Produktion anwendet. Einspielen (einmalig, nur Testprojekt):
--   npx supabase link --project-ref fokctzhbhxhvlsgpompc
--   npx supabase db query --linked --yes --file supabase/e2e/test-project-helpers.sql
--
-- Zweck: Die Moderations-E2E-Tests brauchen Rollenvergabe und Aufräumen. service_role darf user_roles
-- absichtlich nicht schreiben. Statt eines persönlichen Supabase-Zugriffstokens in CI gibt es hier eng
-- begrenzte Funktionen, die ausschließlich service_role ausführen darf und die nur Konten mit
-- E-Mail e2e-*@example.com sowie Reviews mit Titel E2E-DATEN* anfassen.

create or replace function public.e2e_assign_roles(p_user_ids uuid[], p_roles text[])
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  i int;
begin
  if coalesce(array_length(p_user_ids, 1), 0) = 0
     or array_length(p_user_ids, 1) is distinct from array_length(p_roles, 1) then
    raise exception 'ungültige Eingabe';
  end if;
  for i in 1 .. array_length(p_user_ids, 1) loop
    if p_roles[i] not in ('data_operator', 'moderator', 'admin') then
      raise exception 'Rolle % nicht erlaubt', p_roles[i];
    end if;
    if not exists (
      select 1 from auth.users u
      where u.id = p_user_ids[i] and u.email like 'e2e-%@example.com'
    ) then
      raise exception 'nur e2e-Testkonten erlaubt';
    end if;
    insert into public.user_roles (user_id, role) values (p_user_ids[i], p_roles[i]::public.admin_role);
  end loop;
end;
$$;

create or replace function public.e2e_company_id()
returns uuid
language sql
security definer
set search_path = public
as $$ select id from public.companies order by id limit 1 $$;

create or replace function public.e2e_review_status(p_id uuid)
returns text
language sql
security definer
set search_path = public
as $$ select status from public.reviews where id = p_id and title like 'E2E-DATEN%' $$;

create or replace function public.e2e_roles_of_test_accounts()
returns table (user_id uuid, role text)
language sql
security definer
set search_path = public, auth
as $$
  select r.user_id, r.role::text
  from public.user_roles r
  join auth.users u on u.id = r.user_id
  where u.email like 'e2e-%@example.com'
$$;

create or replace function public.e2e_delete_reviews(p_ids uuid[])
returns void
language sql
security definer
set search_path = public
as $$ delete from public.reviews where id = any (p_ids) and title like 'E2E-DATEN%' $$;

revoke all on function public.e2e_assign_roles(uuid[], text[]) from public, anon, authenticated;
revoke all on function public.e2e_company_id() from public, anon, authenticated;
revoke all on function public.e2e_review_status(uuid) from public, anon, authenticated;
revoke all on function public.e2e_roles_of_test_accounts() from public, anon, authenticated;
revoke all on function public.e2e_delete_reviews(uuid[]) from public, anon, authenticated;

grant execute on function public.e2e_assign_roles(uuid[], text[]) to service_role;
grant execute on function public.e2e_company_id() to service_role;
grant execute on function public.e2e_review_status(uuid) to service_role;
grant execute on function public.e2e_roles_of_test_accounts() to service_role;
grant execute on function public.e2e_delete_reviews(uuid[]) to service_role;
