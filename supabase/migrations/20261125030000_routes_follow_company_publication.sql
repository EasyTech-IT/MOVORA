-- MOVORA: Linien nur zusammen mit ihrem freigegebenen Unternehmen veröffentlichen.
-- Bisher war jede Linie öffentlich lesbar, auch bei ungeprüftem Unternehmen.

drop policy if exists "Routes are viewable by everyone" on public.routes;
create policy routes_public_read on public.routes
  for select to anon, authenticated
  using (exists (select 1 from public.companies c where c.id = routes.company_id and c.publication_status = 'published'));
create policy routes_admin_read on public.routes
  for select to authenticated
  using ((select public.current_admin_role()) in ('admin', 'super_admin', 'data_operator', 'moderator'));

grant select on public.routes to anon, authenticated;
revoke insert, update, delete, truncate on public.routes from anon, authenticated;

-- Haltestellenfolgen, Verläufe und Betreiberzuordnungen folgen der Sichtbarkeit der Linie.
drop policy if exists route_stops_public_read on public.route_stops;
create policy route_stops_public_read on public.route_stops for select to anon, authenticated
  using (exists (select 1 from public.routes r where r.id = route_stops.route_id));
drop policy if exists route_shapes_public_read on public.route_shapes;
create policy route_shapes_public_read on public.route_shapes for select to anon, authenticated
  using (exists (select 1 from public.routes r where r.id = route_shapes.route_id));
drop policy if exists route_operators_public_read on public.route_operators;
create policy route_operators_public_read on public.route_operators for select to anon, authenticated
  using (exists (select 1 from public.routes r where r.id = route_operators.route_id));
