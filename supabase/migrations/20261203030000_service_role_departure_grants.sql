-- Rechte für das Sammelskript (Service-Role, nur serverseitig): minimal, nur benötigte Tabellen.
grant select on public.data_sources to service_role;
grant select on public.companies to service_role;
grant select, insert, update on public.departure_observations to service_role;
