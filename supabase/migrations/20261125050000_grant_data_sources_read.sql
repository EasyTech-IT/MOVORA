-- MOVORA: Datenquellen sind öffentlich dokumentiert (Name, Lizenz, Fundstelle). Lesen für alle.
grant select on public.data_sources to anon, authenticated;
revoke insert, update, delete, truncate on public.data_sources from anon, authenticated;
