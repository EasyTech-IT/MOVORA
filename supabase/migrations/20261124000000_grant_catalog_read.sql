-- Allow the public catalog to read the tables protected by their SELECT policies.
grant select on public.companies, public.transport_modes to anon, authenticated;
