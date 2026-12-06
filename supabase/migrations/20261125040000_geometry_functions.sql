-- MOVORA: Geodaten von Linien und Haltestellen als GeoJSON für die Profilseiten.
-- security invoker: Die Funktionen sehen nur, was RLS dem Aufrufer erlaubt.

create or replace function public.route_geometry(p_slug text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'shapes', coalesce((
      select jsonb_agg(jsonb_build_object('direction', s.direction, 'geometry', extensions.st_asgeojson(s.shape, 5)::jsonb) order by s.direction)
      from public.route_shapes s where s.route_id = r.id
    ), '[]'::jsonb),
    'stops', coalesce((
      select jsonb_agg(jsonb_build_object('sequence', rs.stop_sequence, 'name', st.name,
        'lon', round(extensions.st_x(st.location::extensions.geometry)::numeric, 5),
        'lat', round(extensions.st_y(st.location::extensions.geometry)::numeric, 5)) order by rs.stop_sequence)
      from public.route_stops rs join public.stops st on st.id = rs.stop_id
      where rs.route_id = r.id and rs.direction = 0 and st.location is not null
    ), '[]'::jsonb)
  )
  from public.routes r
  where r.slug = p_slug;
$$;

create or replace function public.stop_position(p_global_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'lon', round(extensions.st_x(s.location::extensions.geometry)::numeric, 6),
    'lat', round(extensions.st_y(s.location::extensions.geometry)::numeric, 6))
  from public.stops s
  where s.global_id = p_global_id and s.location is not null;
$$;

revoke all on function public.route_geometry(text) from public;
revoke all on function public.stop_position(text) from public;
grant execute on function public.route_geometry(text) to anon, authenticated;
grant execute on function public.stop_position(text) to anon, authenticated;
