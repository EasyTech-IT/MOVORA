# Rechtstexte: benötigte Angaben

Die Seiten Impressum, Datenschutz, AGB und Cookies sind Entwürfe mit sichtbaren Platzhaltern (`mv-placeholder`). Sie sind keine Rechtsberatung und müssen vor dem öffentlichen Start juristisch geprüft werden. Quelle der Texte: `web-static/scripts/page-content.mjs`, danach `npm run pages` in `web-static`.

## Vom Betreiber zu liefern

| Angabe | Verwendet in | Status |
| --- | --- | --- |
| Name und Rechtsform des Betreibers | Impressum, Datenschutz | fehlt |
| Ladungsfähige Anschrift | Impressum, Datenschutz | fehlt |
| Kontakt-E-Mail (und ggf. Telefon) | Impressum, Datenschutz, Kontaktseite | fehlt |
| Vertretungsberechtigte Person | Impressum | fehlt |
| Handelsregister und Registernummer, falls vorhanden | Impressum | fehlt |
| Umsatzsteuer-ID, falls vorhanden | Impressum | fehlt |
| Inhaltlich Verantwortlicher | Impressum | fehlt |
| Datenschutzbeauftragter, falls erforderlich | Datenschutz | zu klären |
| Speicherdauer und Löschkonzept für Konten und Bewertungen | Datenschutz | fehlt |
| Auftragsverarbeitung mit Vercel und Supabase (Standort, Verträge) | Datenschutz | zu prüfen |
| Versanddienst für E-Mails (sobald eingerichtet) | Datenschutz | offen |
| Nutzungsbedingungen für Bewertungen und Unternehmensprofile | AGB | fehlt |
| Zahlungsbedingungen, falls Abos starten | AGB | offen |

## Technischer Stand (belegt)

- Die Website lädt keine Analyse- oder Werbedienste und liefert Schriften und Bilder selbst aus. Die CSP erlaubt nur eigene Quellen und Supabase.
- Konten laufen über Supabase Auth, die Sitzung liegt im Browser.
- Gehostet wird bei Vercel (Server-Logs mit IP-Adresse).
- Das Kontaktformular ist eine Vorschau ohne Versand.
- Bilder sind als "KI-Bild" gekennzeichnet.
