-- Die Tabelle reviews hatte Policies, aber keine Tabellenrechte für die API-Rollen.
-- Ohne GRANT konnte weder die Review-Liste gelesen noch eine Review gespeichert werden.
-- RLS bleibt maßgeblich: Lesen nur veröffentlicht oder eigen, Schreiben nur pending.
-- Status und Verifizierung sind nicht schreibbar, Moderation läuft über moderate_review().

grant select on public.reviews to anon, authenticated;

grant insert (user_id, company_id, route_id, title, comment, rating_punctuality,
              rating_service, rating_cleanliness, rating_value, travel_date)
  on public.reviews to authenticated;

grant update (title, comment, rating_punctuality, rating_service,
              rating_cleanliness, rating_value, travel_date)
  on public.reviews to authenticated;
