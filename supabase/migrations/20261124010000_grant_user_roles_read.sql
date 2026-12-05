-- The admin guard reads roles through RLS using the authenticated user's session.
grant select on public.user_roles to authenticated;
