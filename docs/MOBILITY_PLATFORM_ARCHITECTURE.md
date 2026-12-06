# MOVORA – Bestandsanalyse und Architektur der Mobilitätsplattform

Stand: 24.11.2026. Grundlage ist der Master-Prompt zur Plattform-Erweiterung. Dieses Dokument
beschreibt den tatsächlichen technischen Zustand, die gewählte Architektur und den Status jeder
Phase. Es ersetzt keine Freigaben.

## 1. Bestandsübersicht (Phase A)

| Bereich | Vorhanden | Zustand | Handlungsbedarf |
| --- | --- | --- | --- |
| Git | Branch `feature/ai-skills` | Viele uncommittete Änderungen, u. a. komplette `web-static/` | Arbeit committen und per Pull Request prüfen |
| Frontends | Next.js 16 (`app/`) und statische Website (`web-static/`, Vite + Bootstrap) | Zwei parallele Oberflächen | Entscheidung, welche Oberfläche produktiv wird (siehe Konflikt K1) |
| Design System | UI-Kit-Tokens in `web-static/src/ui-kit.css`, Seitenbausteine in `site.css`, Montserrat lokal | Hell, ohne Dark Mode, Statusfarben getrennt von Markenfarben | Dark Mode nur als eigener Token-Satz, falls gewünscht |
| Header, Footer, Navigation | `web-static/src/header.js`, `footer.js`, `shell.js`, Struktur in `site-map.js` | Topbar-Suche, drei Navigationsinseln, Footer mit Sitemap | – |
| Seiten | 54 generierte Inhaltsseiten aus `web-static/scripts/page-content.mjs` | Inhalte ohne erfundene Daten, Vorlagen klar gekennzeichnet | Mit echten Daten befüllen, sobald Quellen angebunden sind |
| Anbieter | Tabelle `companies` (angewendet), Katalogabfrage in `web-static/src/main.js` | 0 veröffentlichte Anbieter | Geprüfte Startauswahl großer Unternehmen mit Quellen anlegen (Freigabe nötig) |
| Mobilitätsdaten | `routes` (einfache Linientabelle), keine Haltestellen, Fahrten, Fahrzeuge | Nicht befüllt | Entwurf in `supabase/drafts/20261125000000_mobility_network.sql` |
| Bewertungen | `reviews`, `review_replies` mit RLS | Vier Kriterien statt der geforderten acht; nicht befüllt | Kriterien je Kategorie über Scoring-Tabellen abbilden |
| Scoring | `lib/scoring/engine.ts`, Methodik-Entwurf in `docs/SCORING_ENGINE.md` | Engine nirgends eingebunden; feste 75/25-Gewichtung, 1–5-Skala, Ersatzgewichtung bei fehlender Komponente | Erst nach Freigabe der Methodik neu implementieren (Konflikt K2) |
| Datenquellen | `data_sources` (angewendet), `lib/data-sources/mobility-adapter.ts` | Keine Quelle angebunden; Adapter setzt Abdeckung pauschal | Herkunftstabellen und Importjobs laut Entwurf; Lizenzprüfung je Quelle |
| Datenbank | 4 Migrationen auf dem freigegebenen Supabase-Projekt angewendet | RLS aktiv | Entwurfsmigration prüfen und freigeben |
| Authentifizierung | Supabase Auth, statische Login-/Kontoseiten, Next.js-Auth | Funktioniert | Rollen serverseitig für Unternehmen ergänzen |
| Rollen | `user_roles`, `current_admin_role()`, `audit_log` (Admin-Migration) | Admin-Rollen vorhanden, Unternehmensrollen über `company_members` | Admin-Schreibwege nur serverseitig mit Audit |
| Admin | Next.js `app/admin` mit Rollenprüfung; statische Admin-Seiten sind reine Vorschau | Keine Verwaltungsfunktionen | Verwaltung in der geschützten Server-Anwendung erweitern |
| Karten | `components/map.tsx` (MapLibre) nur in Next.js | Statische Website ohne Karte | Karten erst mit geprüften Geodaten und Kachelquelle |
| Suche | Topbar-Seitensuche, Katalogsuche | Keine Volltextsuche über Linien oder Haltestellen | Volltextindex für `stops` im Entwurf angelegt |
| Verbindungssuche | `web-static/verbindungen/` | Phase 1 umgesetzt (siehe Abschnitt 4) | Weitere Verbünde nach Prüfung ergänzen |
| Tests | Node-Unit-Tests, Playwright (statisch), Playwright (Next.js) | Grün; Projekt-Lint hat drei ältere Fehler außerhalb dieser Arbeit | Lint-Altlasten separat beheben |

### Konflikte

- **K1 – Zwei Frontends.** Entschieden am 24.11.2026: Die statische Website ist die Hauptoberfläche.
  Schreibzugriffe laufen über Supabase mit RLS und geprüften Datenbankfunktionen; die Next.js-App
  bleibt für Stripe-Webhooks und spätere serverseitige Jobs.
- **K2 – Scoring-Engine.** Behoben: `engine.ts` wurde nach der freigegebenen Methodik v1.0 neu
  umgesetzt; der Adapter leitet keine Kennzahlen mehr aus anderen ab.
- **K3 – Kategorien.** Das Schema kannte nur sechs Kategorien. Der Entwurf ergänzt S-Bahn,
  Regionalbahn, Stadtbus, Metrobus, Straßenbahn, U-Bahn, Taxi-Plattform und Sonstige, ohne bestehende
  Codes zu ändern.

## 2. Architektur und Datenmodell (Phase B)

Migrationen (freigegeben am 24.11.2026, **noch nicht angewendet**, siehe Abschnitt 7):

- [`20261125000000_mobility_network.sql`](../supabase/migrations/20261125000000_mobility_network.sql) – Mobilitätsnetz, Fahrzeuge, Herkunft, Importe, Scoring.
- [`20261125010000_publication_and_contributions.sql`](../supabase/migrations/20261125010000_publication_and_contributions.sql) – Freigabestatus, Vermietungskategorien, Flotten, Vorschläge und Meldungen, Moderationsfunktionen, öffentlicher Änderungsverlauf.
- [`20261125020000_seed_company_candidates.sql`](../supabase/migrations/20261125020000_seed_company_candidates.sql) – 45 Unternehmenskandidaten, 4 Marken, 4 Verkehrsverbünde, 8 Quellen, alle `pending_verification`.

Alle Migrationen wurden zusammen mit den bestehenden auf einer leeren PostgreSQL-Instanz ausgeführt
und auf Zugriffsregeln geprüft (PostGIS dabei durch einen Platzhaltertyp ersetzt).

| Objekt | Tabelle | Entscheidung |
| --- | --- | --- |
| Unternehmensgruppe, Unternehmen, Behörde, Plattform | `companies` mit `organization_kind`, `parent_company_id` | Keine zweite Unternehmenstabelle |
| Marke | `brands` | Gehört genau einem Unternehmen |
| Verkehrsbetreiber | `route_operators` | Rolle eines Unternehmens an einer Linie, mit Zeitraum und Quelle |
| Verkehrsverbund, Region | `transport_associations`, `regions` (ISO 3166-2:DE) | Verbund und Betreiber bleiben getrennt |
| Kategorien je Unternehmen | `company_transport_modes` | `companies.mode_id` bleibt Hauptkategorie |
| Linie | `routes` (erweitert) | Vorhandene Tabelle statt neuer `lines` |
| Haltestelle, Linienverlauf | `stops`, `route_stops`, `route_shapes` | Geodaten nur aus Quellen, PostGIS |
| Fahrzeugmodell, Fahrzeug | `vehicle_models`, `vehicles` | Fahrzeug nur mit eindeutiger Kennung |
| Einsatz auf Linie | `vehicle_route_assignments` | Modell **oder** Fahrzeug, immer mit Quelle |
| Fahrt (Plan) | `trips`, `trip_stop_times` | Getrennt von Echtzeit |
| Echtzeit, Historie | `trip_updates` mit `data_kind` | Nur aus angebundener Quelle |
| Herkunft und Importe | `source_records`, `data_import_jobs`, `data_import_logs`, `data_quality_checks` | Idempotent über `(source_id, entity_type, external_id)` |
| Externe Bewertungen | `external_ratings` | Getrennt von MOVORA-Bewertungen, nur mit Rechten |
| Scoring | `scoring_methodologies`, `scoring_categories`, `scoring_criteria`, `score_snapshots`, `score_components` | Versioniert; Snapshots unveränderlich; Veröffentlichung nur mit freigegebener Methodik |

Sicherheit: RLS auf allen Tabellen. Öffentliche Stammdaten sind lesbar; interne Importdaten nur für
Admin-Rollen. Clients erhalten keine Schreibrechte. Schreibzugriffe erfolgen serverseitig nach
Rollenprüfung und werden im `audit_log` protokolliert.

### Phase 2 der Verbindungssuche (vorbereitet, nicht aktiv)

Getrennte Schichten: MOVORA-Stammdaten (`routes`, `stops`), Fahrplandaten (`trips`), Echtzeit
(`trip_updates`), Quellen (`data_sources`) und Routing-Anbieter. Ein künftiger Routing-Anbieter
implementiert eine Schnittstelle der Form
`searchConnections({ from, to, time, timeType, modes }) → { connections, source, fetchedAt, isRealtime }`.
Ergebnisse werden ausschließlich mit Quelle und Abrufzeitpunkt angezeigt. Es wurde kein Endpunkt
erfunden und keine API als funktionierend dargestellt.

## 3. Scoring-Methodik (Phase C)

Der Methodik-Entwurf liegt in [`SCORING_ENGINE.md`](./SCORING_ENGINE.md). Die Kriterienmodelle der
Website folgen jetzt den Kategorien des Master-Prompts: Fernverkehr, Regionalverkehr und S-Bahn,
Fernbus, Regional- und Stadtbus sowie Taxi, dazu acht Community-Kriterien. Die Gewichtung 75 %
Operational und 25 % Community bleibt eine nicht freigegebene Hypothese.

## 4. Verbindungssuche Phase 1 (Phase E)

`web-static/verbindungen/` mit `src/connections.js` und `src/connection-providers.js`. Ablauf: Start,
Ziel, Datum, Uhrzeit, Abfahrt oder Ankunft, optional Verkehrsmittel und Region; danach werden
passende offizielle Fahrplanauskünfte angezeigt und in einem neuen Tab geöffnet. Keine Routenberechnung,
keine simulierten Ergebnisse, keine iFrames.

Eingaben werden **nicht** vorausgefüllt übergeben: Für bahn.de existiert nur eine ältere Dokumentation
zur früheren Reiseauskunft, für die übrigen Auskünfte ist keine offizielle Parameterübergabe bestätigt.
Stattdessen kann die Reise kopiert werden. Die Adressen der Auskünfte wurden am 24.11.2026 geprüft;
bahn.de, RMV und HVV blockieren automatisierte Abrufe, verlinkt sind dort die Startseiten mit Suchmaske.

## 5. Status je Funktion

| Funktion | Status |
| --- | --- |
| Bestandsanalyse | Vollständig implementiert |
| Header, Footer, Navigation mit Linien, Fahrzeugen, Verbindungen | Vollständig implementiert |
| Getrennte Anmeldung für Nutzer und Unternehmen (`/anmelden/`) | Vollständig implementiert |
| Dynamische Profile Unternehmen, Linie, Haltestelle, Fahrzeugmodell (`?slug=` bzw. `?id=`) | Vollständig implementiert, wartet auf angewendete Migrationen und freigegebene Daten |
| Profilvorlagen Fahrzeug und Fahrt | Teilweise implementiert (Vorlagen ohne Daten) |
| Vorschläge und Meldungen (`/beitragen/`) | Vollständig implementiert, wartet auf angewendete Migrationen |
| Moderation und Freigabe von Unternehmen (`/admin/anbieter/`, `/admin/bewertungen/`) | Vollständig implementiert, braucht eine manuell vergebene Admin-Rolle |
| Verbindungssuche Phase 1 | Vollständig implementiert (ohne Vorbefüllung) |
| Verbindungssuche Phase 2 | Technisch vorbereitet |
| Datenmodell, Unternehmenskandidaten | Freigegeben, Anwendung auf Produktion erforderlich (Abschnitt 7) |
| Scoring-Berechnung v1.0 | Vollständig implementiert (reine Funktion mit Tests); Snapshot-Job noch nicht implementiert |
| Datenimporte GTFS, DELFI, Mobilithek | Blockiert durch fehlende Lizenzprüfung und Zugangsdaten |
| Echtzeitdaten | Noch nicht implementiert |
| Streckenkarten | Technisch vorbereitet (Platzhalter ohne Geodaten) |
| Verwaltung für Linien, Fahrzeuge, Quellen | Noch nicht implementiert |
| Unternehmensverifizierung | Teilweise implementiert (`company_claims`, Formularvorschau) |

## 6. Dynamisches Seitensystem

Eine feste Vorlage je Entitätstyp lädt den Datensatz aus Supabase: `anbieter/profil/?slug=…`,
`linien/profil/?slug=…`, `linien/haltestellen/?id=<DHID>`, `fahrzeuge/modelle/?slug=…`. Ohne Parameter
bleibt die gekennzeichnete Vorlage sichtbar. Öffentlich erscheinen nur freigegebene Unternehmen (RLS).
Jede Profilseite zeigt Quellen, Datenstand, Profilvollständigkeit, Änderungsverlauf und den Weg
„Information ist falsch“. Schönere Pfade wie `/anbieter/deutsche-bahn` brauchen eine Rewrite-Regel
beim späteren Hosting auf die jeweilige Vorlage.

## 7. Stand der Datenbank (24.11.2026)

Angewendet auf das verknüpfte Supabase-Projekt (Umgebung production, nach Bestätigung):
`20261125000000` bis `20261125050000`. Importiert aus dem DELFI-GTFS-Feed vom 21.11.2026
(CC BY 4.0, DELFI e.V.) mit [`supabase/import/delfi/build_import.py`](../supabase/import/delfi/build_import.py):

| Daten | Anzahl |
| --- | --- |
| Linien (27 Unternehmen, Zuordnung in [`agency-map.json`](../supabase/import/delfi/agency-map.json)) | 3.052 |
| Haltestellen mit Position und Bundesland | 52.231 |
| Haltestellenfolgen | 112.923 |
| Streckenverläufe (vereinfacht, ca. 3 m) | 5.550 |

Ersatzverkehre (`|EV` in der route_id), Tochtergesellschaften und Bietergemeinschaften wurden nicht
zugeordnet; „VAG“ (Freiburg) und „KVG-Bus“ (Löbau) im Feed sind andere Unternehmen als VAG Nürnberg
bzw. KVG Kassel. Ohne DELFI-Zuordnung: Deutsche Bahn (Konzern), Transdev, Netinera, BeNEX, Arverio
Deutschland, R.A.T.H., traffiQ und alle Vermietungs- und Sharing-Anbieter. Die Ruhrbahn erhält die
Linien der Essener und der Mülheimer Verkehrsgesellschaft, deren Betrieb sie führt. Der Import ist wiederholbar (deterministische IDs) und wurde lokal zweimal
hintereinander ohne Dubletten ausgeführt. Rohdaten liegen außerhalb des Repositorys unter
`C:\Users\ahsin\MOVORA-data\delfi`.

Sichtbarkeit: Alle 45 Unternehmen wurden am 25.11.2026 auf Anweisung des Projektinhabers freigegeben
(`published`, `source_confirmed`, je ein Eintrag im `audit_log`); damit sind auch ihre Linien öffentlich.
Neue Unternehmen starten weiterhin als `pending_verification`. Am 03.12.2026 wurde auf
Anweisung des Projektinhabers einem bestätigten Konto vorläufig die Rolle `admin`
vergeben und die Erstvergabe in `audit_log` protokolliert. Die erste Vergabe von
`super_admin` erfordert gemäß Rollen-Migration die Mitwirkung von mindestens zwei Personen.
Der Projektinhaber bestätigte die Anmeldung und Anzeige der Bewertungsmoderation
manuell; weitere Moderationsoberflächen sind damit nicht geprüft. Unter
`/admin/anbieter/` werden Kandidaten mit Begründung geprüft.

## 8. Bewertungen, Moderation und Pünktlichkeit (Dezember 2026)

- Nutzerbewertungen: `/bewertungen/schreiben/` schreibt nach `reviews` (vier Kriterien, Status `pending`).
  Profilseiten zeigen veröffentlichte Bewertungen; Durchschnitte je Kriterium erst ab 5 Bewertungen.
- Moderation: Migration `20261203010000_review_moderation.sql` (`list_pending_reviews`, `moderate_review`).
- Pünktlichkeit: Die Migrationen `20261203010000` bis `20261203030000` wurden laut
  bisherigem Projektverlauf eingespielt. Das Sammelskript
  [`web-static/scripts/collect-departures.mjs`](../web-static/scripts/collect-departures.mjs)
  nutzt die BVG-Schnittstelle von transport.rest. Es bricht ab, solange die Quellenrechte nicht
  geprüft und als `permitted` dokumentiert sind. Der Service-Role-Key bleibt serverseitig.
  Die API liefert Echtzeitprognosen; diese sind keine bestätigten Ist-Abfahrten. Die Stichprobe
  eines Haltestellenbereichs ist nicht repräsentativ für ein ganzes Unternehmen. Bereits
  gespeicherte Beobachtungen dürfen nicht als Pünktlichkeitsmessungen oder Scores verwendet werden.
  Die Funktion `company_punctuality()` erfüllt diese Anforderungen nicht. Die am 03.12.2026
  eingespielte Migration `20261203040000_suspend_unverified_punctuality.sql` entzieht `anon`,
  `authenticated` und `service_role` den Aufruf; dies wurde in der Datenbank geprüft. Dort
  vorhandene 13 Beobachtungen bleiben erhalten, sind aber nicht für Scores freigegeben.
  Eine belastbare Methodik und die Nutzungsrechte sind vor einer erneuten Freigabe erforderlich.

Die [Berliner Qualitätsvorgaben](https://www.berlin.de/sen/uvk/mobilitaet-und-verkehr/verkehrsplanung/oeffentlicher-personennahverkehr/bvg-verkehrsvertrag/qualitaetsvorgaben/)
beschreiben von der BVG erhobene Monatswerte nach Verkehrsmittel. Die Monatsgrafik bietet
einen [CSV-Export](https://datawrapper.dwcdn.net/ZlEQq/29/dataset.csv); dessen
Wiederverwendungsrechte sind offen. Die [VBB-Datensätze](https://unternehmen.vbb.de/digitale-services/datensaetze/)
umfassen Fahrpläne und Echtzeitdaten unter CC BY 4.0, aber die Echtzeitprognosen allein sind
kein verifiziertes Archiv von Ist-Abfahrten. Der fachliche Entwurf steht in
[`SCORING_ENGINE.md`](./SCORING_ENGINE.md#pünktlichkeit-fachlicher-entwurf-für-bvg-daten).
Eine alternative [nah.sh-Quelle](https://opendata.schleswig-holstein.de/dataset/puenktlichkeit-spnv)
veröffentlicht gemessene SPNV-Ankunftspünktlichkeit je Linie und Monat unter CC0.
Am 03.12.2026 reichte die Datei bis 2025. Betreiberzuordnung, Messumfang und
Repräsentativität sind damit nicht geklärt; sie ist noch nicht für Scores freigegeben.

Ein produktiver Snapshot-Job darf die gesperrten Beobachtungen nicht verwenden. Am 03.12.2026
gab es in der verknüpften Datenbank weder freigegebene Methodikdatensätze noch
Scoring-Kategorien oder veröffentlichte Bewertungen. Die aktuelle Bewertungstabelle speichert
zudem keine Scoring-Kategorie je Bewertung. Vor einem Job müssen Kategorien, zulässige
Eingaben, Pseudonymisierung, Quellenrechte und Freigabe in der Datenbank geklärt sein;
fehlende oder nicht zuordenbare Eingaben dürfen keine echten Scores erzeugen.

Für Anbieterlogos ist die Quellen- und Rechteprüfung je Datei erforderlich. Das
[BVG-Logo auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:BVG_Logo_07.2021.svg)
ist dort als urheberrechtlich gemeinfrei eingeordnet; zugleich weist Commons auf möglichen
Markenschutz hin. Diese Angabe allein klärt die Nutzung im MOVORA-Kontext nicht. Bis zur
Prüfung bleiben Monogramme die Rückfalllösung; es wird kein Logo übernommen.

## 9. Nächste Schritte

1. Unternehmen prüfen und freigeben; danach auf 80–120 Unternehmen erweitern, inklusive eigener
   Datensätze für Tochtergesellschaften (DB Regio Bus, Transdev- und Arverio-Gesellschaften).
2. Feed wöchentlich neu importieren (`update_interval` 7 Tage); Fahrten und Taktangaben ergänzen.
3. Serverseitigen Job für Score-Snapshots mit der Engine v1.0 bauen (service_role, nie im Browser).
4. Verwaltung für Linien, Fahrzeuge und Quellen sowie Unternehmensportal mit Claim-Prozess erweitern.
