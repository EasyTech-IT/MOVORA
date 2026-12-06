-- The existing observations may be forecasts, not measured departures.
-- Disable the aggregate until source rights and a suitable methodology are verified.
revoke execute on function public.company_punctuality(int, int)
  from public, anon, authenticated, service_role;
