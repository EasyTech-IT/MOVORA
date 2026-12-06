# MOVORA – zentrale Projektübersicht

**Stand: 5. Dezember 2026 (Europe/Berlin)**  
**Geltungsbereich:** sichtbarer Workspace `EasyTech-IT/MOVORA`, der in dieser Sitzung
zugängliche Gesprächsverlauf und lesbare GitHub-Metadaten. Das separate Android-Repository,
das Supabase-Dashboard und Produktionsdaten wurden nicht direkt geprüft.

Diese Datei ist der zentrale Einstieg für künftige Statusanalysen. Ältere Dokumente werden
nicht stillschweigend überschrieben: abweichende Aussagen sind unten als Konflikte markiert.
Bei einer späteren Aktualisierung Datum und Nachweise ergänzen.

## Kurzstatus

MOVORA ist ein umfangreicher **Vorserien-Prototyp** mit einer statischen, datenbankgestützten
Website, einer weiterhin vorhandenen Next.js-Anwendung, Supabase-Migrationen, einem getesteten
reinen Scoring-Kern sowie Konzepten für B2B, Zahlungen und Android. Das ist noch kein
nachweislich produktionsreifes oder vollständig betriebenes Produkt.

**Keine belastbare Gesamt-Prozentzahl:** Eine solche Zahl wäre angesichts der ungeklärten
MVP-Grenze, externer Abhängigkeiten und widersprüchlicher Betriebsnachweise irreführend.

### Fortsetzungsstand (aktuelle technische Prüfung)

- `npm.cmd run lint` besteht nach der fail-closed-Härtung des Stripe-Webhook-Platzhalters.
- `tsc --noEmit --incremental false` besteht; `npm.cmd run test:unit` besteht mit 11/11
  Scoring-Tests; `npm.cmd run static:test` besteht mit 16/16 Static-Web-Tests.
- `npm.cmd --prefix web-static run pages:check` bestätigt 57 aktuelle Seiten; `npm.cmd run
  static:build` besteht mit leeren Vite-Supabase-Werten.
- `next build --webpack` kompiliert erfolgreich und schließt die TypeScript-Prüfung ab, scheitert
  danach beim Prerender-Schreibzugriff auf `.next/server/...` mit `EPERM`. Ein Wiederholungsversuch
  nach der Nutzerfreigabe wurde erneut vom Dateisystem blockiert. Das ist kein vollständiger
  Build-Nachweis. Eine reine ACL-Prüfung von `.next/server` zeigte Full Control für SYSTEM,
  Administratoren und den lokalen Admin; außerdem lief kein Node-Prozess. Das erklärt den Fehler
  nicht; der Sandbox-Schreibzugriff bleibt blockiert. Bis die wirksame Sandboxrichtlinie angepasst
  ist, den `.next`-Pfad nicht erneut beschreiben.
- Playwright listet 21 E2E-Tests. Der Hauptserver erhält nur dedizierte `E2E_SUPABASE_*`-Werte
  (standardmäßig leer), kann keinen vorhandenen Server wiederverwenden, und externe Ziele
  erfordern `PLAYWRIGHT_ALLOW_EXTERNAL_TARGET=true`. Die 21 Tests in 7 Dateien sind auffindbar,
  aber das Chromium-Browserprogramm fehlt lokal; `playwright install --list` scheiterte am nicht
  vorhandenen Playwright-Cache-Verzeichnis `.links`. `HTTP_PROXY`/`HTTPS_PROXY` sind gesetzt,
  `NO_PROXY` ist nicht gesetzt; alle geprüften lokalen E2E-Ports waren frei. Das passt zum früheren
  Proxy-/Host-Fehler, beweist dessen Ursache aber nicht. Root- und Static-Web-E2E bleiben
  unbestätigt.
- Lokale E2E (verifiziert durch Lauf): Chromium (Headless Shell 159) wurde mit
  `PLAYWRIGHT_BROWSERS_PATH=$env:TEMP\ms-playwright` installiert (Standard-Cache ist in der Sandbox
  nicht beschreibbar). Ursache der hängenden Läufe war das fehlende `NO_PROXY`; prozesslokal mit
  `NO_PROXY=localhost,127.0.0.1,::1` laufen alle Server. Ergebnis `npx playwright test`: 20 bestanden,
  1 übersprungen (Auth-E2E, kein Testprojekt/Testkonto; übersprungen ist nicht bestanden).
  Behobene Fehler: Stripe-Webhook wurde vom Session-Proxy auf den Login umgeleitet
  (`lib/supabase/proxy.ts`, jetzt öffentlich mit eigener Signaturprüfung), und Test-Locator
  waren noch englisch. Der Hauptserver erhält ohne Testprojekt einen lokalen Platzhalter
  (`127.0.0.1:54399`), damit die Auth-Oberfläche rendert. Lint und `tsc` bestehen erneut.
  Weiterhin offen: GitHub-Actions-Lauf. Nachtrag: `npm run build` (Next.js) lief einmal
  erfolgreich durch (Exit 0, 24 Seiten generiert, kein EPERM); `npm run static:e2e` besteht mit
  53/53 Tests. Der Workflow führt jetzt zusätzlich `static:e2e` aus und setzt `NO_PROXY`; er ist
  weiterhin nicht auf GitHub verifiziert.
- Der Stripe-Webhook gibt ohne Konfiguration oder vor Implementierung keine Erfolg-Antwort mehr
  zurück. Signaturvalidierung, Event-Verarbeitung, Idempotenz, Schema und Testmodus bleiben offen.
- Ein GitHub-Actions-CI-Workflow wurde für PRs, `main`, `feature/**` und manuelle Läufe ergänzt.
  YAML-Syntax und Reihenfolge der Schritte wurden lokal geprüft; ein Browser-Installationsschritt
  für Chromium wurde ergänzt. Der Workflow ist im lokalen Branch noch untracked. GitHub meldet
  ihn nicht unter den vorhandenen Workflows und hat daher noch keinen Lauf ausgeführt.

### Die nächsten drei Entscheidungen/Aktionen

1. **Sandbox-Schreibzugriff auf `.next` freigeben lassen und Root-Build erneut verifizieren.**
   `next build --webpack` wurde vom Sandbox-Dateizugriff mit `EPERM` gestoppt. Bis die Richtlinie
   angepasst ist, diesen Pfad nicht erneut beschreiben.
2. **Dediziertes Supabase-Testprojekt konfigurieren.** Lokale E2E-Server sind isoliert, aber
   Auth-/RLS-Tests brauchen sichere `E2E_SUPABASE_*`-Werte und Testkonten. Keine Schlüssel im
   Chat teilen und keine Migrationen gegen Produktion ausführen.
3. **MVP und führende Oberfläche festlegen.** Die Architektur bezeichnet `web-static/` als
   Hauptoberfläche, während Next.js erhalten bleibt. Festlegen, welche Kundengruppen und
   Funktionen für den ersten echten Start dazugehören und welche Anwendung Admin und B2B
   bereitstellt.

## Statusbegriffe

Jede Aufgabe nutzt einen der verlangten Status. Ein vorhandener Quellcode allein beweist keine
Live-Funktion; ein Dokumentationsvermerk allein beweist keinen aktuellen Zustand eines
externen Systems.

- **Geplant** – als nächster Schritt vorgesehen.
- **In Bearbeitung** – aktiv bearbeitet, noch nicht fertig.
- **Implementiert, aber nicht getestet** – Code oder Konzept liegt vor; die relevante Funktion
  wurde nicht mit geeigneten Tests nachgewiesen.
- **Getestet und verifiziert** – ein konkreter, aktueller Prüfnachweis liegt vor; der Nachweis
  gilt nur für den bezeichneten Umfang.
- **Blockiert** – eine externe Abhängigkeit, fehlende Entscheidung oder widersprüchliche
  Betriebsinformation verhindert den verlässlichen nächsten Schritt.
- **Nicht begonnen** – keine Umsetzung im verfügbaren Belegmaterial.

## Projektziel und bestätigte Entscheidungen

### Zielbild

MOVORA soll eine Mobilitätsplattform für Fahrgäste (B2C) und Mobilitätsanbieter/Verkehrsunternehmen
(B2B) werden. Das dokumentierte Ziel umfasst:

- auffindbare Anbieter-, Linien-, Haltestellen- und Fahrzeugmodellinformationen;
- belegte Herkunft, Aktualität und Qualität von Mobilitätsdaten;
- getrennte Community- und Betriebsbewertungen mit nachvollziehbarer Methodik;
- Konten, Bewertungen, Favoriten und Moderation;
- später ein B2B-Analyseportal sowie Web- und gegebenenfalls Android-Abos.

Das ist das dokumentierte Zielbild, **keine Aussage, dass alle Bestandteile live sind**.

### Entscheidungen aus dem verfügbaren Verlauf

| Entscheidung | Stand und Nachweis |
| --- | --- |
| MOVORA ist der Arbeitsbereich; der Website-Auftrag betrifft MOVORA, nicht die im Browser-Anhang sichtbare Fremdseite. | Vom Nutzer bestätigt; der Anhang „Browser Pages“ war nicht geteilt. |
| Die statische `web-static/`-Website ist vorerst die Hauptoberfläche; Next.js bleibt für erforderliche serverseitige Aufgaben erhalten. | In `README.md` und `docs/MOBILITY_PLATFORM_ARCHITECTURE.md` beschrieben. Die tatsächliche Produktionsaufteilung ist nicht extern bestätigt. |
| Supabase bleibt die gemeinsame Datenbank- und Authentifizierungsplattform; RLS und serverseitige Rollenprüfung sind Pflicht. | Projektanweisungen und Migrationsdateien. |
| Bewertungsmethodik v1.0 ist mit 75 % Operational / 25 % Community, Mindestabdeckung und Mindeststichprobe versioniert. | `docs/SCORING_ENGINE.md` und `lib/scoring/methodology-v1.ts`; Code-Unit-Tests aktuell bestanden. Das belegt keine produktiven Scores. |
| Zahlungsstatus darf Scores nicht verbessern; Web- und Android-Zahlungswege sind getrennt. | `docs/PAYMENT_ARCHITECTURE.md`, `docs/SUBSCRIPTION_MODEL.md`. Umsetzung ist nicht belegt. |
| Android wird als separates Ionic-React-/Capacitor-Projekt geplant, nicht als Next.js-Export. | `docs/ANDROID_APP_FOUNDATION.md`; externes Repository nicht in diesem Workspace geprüft. |
| Website-Sections werden pro Seite neu nummeriert. | Nutzerentscheidung im vorangegangenen Website-Auftrag. |
| Keine Produktionsänderungen oder Live-Zahlungen ohne ausdrückliche Freigabe. | Projektregeln und Payment-Konzept. |

## PR-Review-Korrekturen (PR #2)

Alle 12 Review-Anmerkungen wurden umgesetzt: `data_operator` aus Review-Moderation entfernt (Migration und `admin.js`), `for update` in `moderate_review()`, kein nativer GET-Versand der Auth- und Reset-Formulare ohne Supabase-Konfiguration, Mobilitätsprüfung `operated + canceled <= scheduled` (Unit-Test), Sitemap nur mit vorhandenen Routen, `/#`-Anker in der Navigation, normalisierte Suchparameter, öffentliche `/robots.txt` und `/sitemap.xml`, lokalisierte Auth-E2E-Assertion, Zielfehler-Reset bei Start-Änderung, lokales Reisedatum-Maximum.

Lokal bestanden: Lint, TypeScript, Unit (12/12), Static-Tests (16/16), `pages:check`, Static-Build, Next.js-Build, Playwright 20 bestanden / 1 übersprungen (Auth-Login ohne Testkonto), Static-E2E 53/53. Die Moderationsmigration ist noch auf keinem Supabase-Projekt angewendet; der Auth-Login-Test bleibt übersprungen (nicht bestanden), bis Publishable Key und Testkonto für `movora-test` lokal gesetzt sind. Der CI-Lauf für diese Korrekturen steht aus.

## E2E-Testprojekt `movora-test` (Stand Verifikation)

- Bestanden: `.env.e2e.local` ist git-ignoriert und ungetrackt; `E2E_SUPABASE_URL` zeigt auf `fokctzhbhxhvlsgpompc`, Produktions-Ref ist durch Guard in `playwright.config.ts` ausgeschlossen.
- Behoben: Der frühere Login-Fehler lag an einem falschen Publishable Key und einem fehlenden Testkonto in `movora-test`; beides wurde lokal korrigiert (nicht in Git).
- Bestanden: Alle 14 Migrationen wurden nur auf `movora-test` angewendet (Supabase CLI, verknüpftes Projekt, Produktion unberührt). 42 Tabellen, alle mit RLS, 59 Policies; `departure_observations` hat bewusst keine Policy (nur service_role). `moderate_review()` enthält `for update` und kein `data_operator`; `anon` darf sie nicht ausführen.
- Bestanden: Auth-Login-Test und Zugriff auf `/protected` mit Testkonto.
- Bestanden: `tests/e2e/rls.spec.ts` (4 Tests): Nutzer ohne Rolle sieht keine `user_roles`/`audit_log`-Daten, kann sich keine Rolle zuweisen, darf Moderationsfunktionen nicht aufrufen; anonym ebenso.
- Gesamtlauf lokal: Lint, TypeScript, Unit 12/12, Static-Tests 16/16, Playwright 25/25 (0 übersprungen), Static-E2E 53/53.
- NOT IMPLEMENTED: Review-Bearbeiten/Löschen im UI, Passwort-Reset-E2E, Registrierung gegen Testprojekt (E-Mail-Versandlimit erreicht, Konto per Admin-API angelegt).
- Bestanden: `tests/e2e/moderation.spec.ts` (9 Tests) mit ephemeren `e2e-*`-Konten (normal, data_operator, moderator, admin; Rollen per SQL, Zugangsdaten zufällig und nur im Testlauf): Rollen nur an Testkonten; Nutzer können Rolle nicht ändern; Pending-Liste für Moderator/Admin; normaler Nutzer und `data_operator` für Liste und Moderation gesperrt; unveröffentlichte Reviews für anon, `data_operator`, Moderator, Admin unsichtbar (direkter PATCH wirkungslos); Freigabe, Ablehnung, zweite Entscheidung abgelehnt; Audit-Eintrag mit Akteur, Rolle, Grund, vorherigem und neuem Status (nur Admin lesbar); parallele Entscheidung: genau eine gelingt, ein Audit-Eintrag. Danach waren keine E2E-Konten, -Reviews oder -Rollen mehr vorhanden. 5 unveränderliche Audit-Einträge der E2E-Läufe bleiben (append-only).
- Behoben (echter Fund): `reviews` und `audit_log` hatten Policies, aber keine Tabellenrechte für API-Rollen; Review-Formular und Audit-Lesezugriff wären im Testprojekt fehlgeschlagen. Neue Migrationen `20261203050000_reviews_api_grants.sql` (select anon/authenticated, insert/update nur Inhaltsspalten) und `20261203060000_audit_log_read_grant.sql` (select, Policy begrenzt auf Admins). Nur auf `movora-test` angewendet, **auf Produktion noch nicht**; vor dem Produktiv-Rollout prüfen und freigeben.
- Gesamtlauf lokal: Lint, TypeScript, Unit 12/12, Static 16/16, `pages:check`, beide Builds, Playwright 34/34 (0 übersprungen), Static-E2E 53/53.
- CI-Anbindung (ohne `SUPABASE_ACCESS_TOKEN`): `ci.yml` reicht die fünf Secrets `E2E_SUPABASE_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY`, `E2E_SUPABASE_SERVICE_ROLE_KEY`, `E2E_USER_EMAIL`, `E2E_USER_PASSWORD` nur im Schritt „Run local Playwright tests“ weiter (kein Artefakt-Upload; Fork-PRs erhalten keine Secrets, dort bleiben die Tests übersprungen). Die Moderationstests nutzen statt der Supabase-CLI eng begrenzte SQL-Helferfunktionen `e2e_*` (`supabase/e2e/test-project-helpers.sql`, nur `service_role` ausführbar, nur `e2e-%@example.com`-Konten und Reviews `E2E-DATEN%`). Diese Datei liegt bewusst nicht in `supabase/migrations` und wurde nur auf `movora-test` eingespielt. Der Test verweigert die Ausführung, wenn die URL nicht `fokctzhbhxhvlsgpompc` enthält. Der Next-Server erhält den Service-Key nicht.
- Lokal: Playwright 34/34, 0 übersprungen. CI-Lauf #13 (Commit `82d3fbb`): Secrets greifen, nichts mehr übersprungen; 30 bestanden (u. a. alle 9 Moderationstests), **4 fehlgeschlagen** (Auth-Login `/protected` und 3 RLS-Tests): Supabase antwortet beim Login mit dem Testkonto mit HTTP 400. Ursache: die GitHub-Secrets `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` stimmen nicht mit dem Testkonto überein (Tippfehler, Leerzeichen/Zeilenumbruch oder altes Passwort). CI war damit rot. Nach dem Neusetzen beider Secrets: CI-Läufe #17 (push) und #18 (pull_request) für Commit `4167b95`, beide `success`, alle Schritte grün. Playwright (Next.js): 34 bestanden, 0 übersprungen, keine Wiederholungen (Auth-Login, 4 RLS- und 9 Moderationstests laufen in CI); Static-E2E: 53 bestanden. Die Secrets sind auf `movora-test` begrenzt; Fork-PRs erhalten sie nicht, dort bleiben die Tests übersprungen. Für `6850fd4` (Läufe #19 push, #20 pull_request) beide `success`: Playwright 33 bestanden + 1 flaky (nach Wiederholung bestanden), 0 übersprungen; Static-E2E 53/53. Ursache des Flaky-Tests: Push- und PR-Lauf liefen parallel gegen `movora-test`, und „Rollen gehören ausschließlich den Testkonten“ sah die Konten des anderen Laufs. Der Test prüft nun nur die eigenen Konten (Rollen je Konto exakt, normales Konto ohne Rolle). Lokal danach 34/34. CI für den Fix `ec2afff` (Läufe #21 push, #22 pull_request): beide `success`, in beiden Playwright 34 bestanden (0 übersprungen, 0 flaky), Static-E2E 53/53.
- CI-Ergebnis für Commit `cb84ef0` (Läufe #9 push und #10 pull_request, beide `success`): alle Schritte grün (Lint, Type-Check, Unit, `pages:check`, Static-Tests, beide Builds, Chromium-Installation). Playwright (Next.js): 20 bestanden, 14 übersprungen (1 Auth, 4 RLS, 9 Moderation, wegen fehlender `E2E_SUPABASE_*`-Secrets). Static-E2E: 53 bestanden. Übersprungene Tests zählen nicht als bestanden.
- Produktion `zbsefcdaqnpqjdciafym`: In dieser Arbeit wurde keine Verbindung dazu genutzt und keine Migration darauf angewendet; die CLI ist auf `fokctzhbhxhvlsgpompc` verknüpft. Die Migrationen `20261203050000` und `20261203060000` sind im PR enthalten, aber produktiv noch nicht ausgerollt.
- Offen: Testprojekt-Secrets in GitHub hinterlegen (damit Auth-/RLS-/Moderationstests in CI laufen), Migrationen nach Review auf Produktion ausrollen (nur mit Freigabe), Merge nach Review.
- Offen: Dev-Server-Warnung `Date.now()` bei `/protected` (AuthButton im Layout); Test besteht, Build erfolgreich.

## Erreichte Meilensteine

| Bereich / Aufgabe | Status | Nachweis und Grenze |
| --- | --- | --- |
| Git-Projekt und laufender Branch | **Getestet und verifiziert** | Lokaler Branch `feature/ai-skills` steht auf `39d2e6e` und verfolgt `origin/feature/ai-skills`; `git status` zeigt zahlreiche Änderungen und neue Dateien. |
| Pull Request | **Blockiert** | GitHub zeigt PR [#1](https://github.com/EasyTech-IT/MOVORA/pull/1) offen gegen `main`, nicht gemergt; GitHub meldet `mergeable_state: clean`. Zwei alte, als „outdated“ markierte Review-Threads sind weiterhin offen. Für den PR wurden keine Check-Runs und kein Combined Status gefunden. |
| Statische Website: Seiten und Generierung | **Getestet und verifiziert** | `web-static/` enthält 63 HTML-Seiten laut Inventar, 57 davon generatorverwaltet. In dieser Fortsetzung: 16/16 Tests, `pages:check` bestätigt 57 aktuelle Seiten und Vite-Production-Build besteht mit leeren Vite-Supabase-Werten. |
| Static-Web-Browser-E2E | **Blockiert** | `npm.cmd run static:e2e` lieferte 180 Sekunden lang keine Testausgabe und wurde beendet. Keine Browser-E2E als bestanden gewertet. |
| Website-Section-Markierungen | **In Bearbeitung** | 571 HTML-Markerbereiche wurden maschinell gegen die generierten Dateien geprüft; 0 Abweichungen. CSS-/JS-Kommentare decken nur ausgewählte Startseiten- und Shared-Bereiche ab. Die vollständige Zuordnung aller Seiten und dynamischen Profile ist ausdrücklich offen. Siehe `docs/WEBSITE_SECTION_OVERVIEW.md`. |
| Scoring-Kern v1.0 | **Getestet und verifiziert** | `npm run test:unit`: 11/11 Tests bestanden (synthetische Eingaben). Verifiziert sind die reine Berechnungsfunktion und Unit-Tests, nicht Import, Snapshot-Job oder veröffentlichte Scores. |
| Root-TypeScript-Prüfung | **Getestet und verifiziert** | `tsc --noEmit --incremental false` lief nach den aktuellen Änderungen ohne Fehler. |
| Root-Lint | **Getestet und verifiziert** | `npm.cmd run lint` besteht nach Änderung des Stripe-Webhook-Platzhalters. |
| Root-Next.js-Build | **Blockiert** | `next build --webpack` kompilierte erfolgreich und schloss TypeScript ab. Zwei Versuche wurden beim Prerender-Schreiben in `.next/server/app/...` mit `EPERM` blockiert, auch nach Nutzerfreigabe. ACLs und Prozessprüfung fanden keinen Windows-Berechtigungs- oder Node-Lock-Grund. Kein vollständiger Build-Nachweis; die wirksame Sandboxrichtlinie muss geändert werden, bevor erneut gebaut wird. |
| Playwright-Sicherheitskonfiguration | **Getestet und verifiziert** | `npm.cmd test -- --list` fand 21 Tests; die Konfiguration verweigert ein externes Ziel ohne Opt-in. Lokale Server erhalten keine Produktionsschlüssel, und ein bereits laufender Server wird nicht wiederverwendet. |
| Playwright-E2E-Lauf | **Blockiert** | Kein Testresultat: ein Lauf endete mit Proxy-/Host-Fehler, ein weiterer blieb ohne Testausgabe hängen und wurde gestoppt. 21 Tests sind auffindbar, aber lokal fehlt Chromium. `HTTP_PROXY`/`HTTPS_PROXY` sind gesetzt, `NO_PROXY` fehlt; lokale Ports sind frei. Die E2E-Suite ist nicht als bestanden zu werten. |
| Statisches Website-Frontend gezielt linten | **Getestet und verifiziert** | Vorheriger gezielter ESLint-Lauf für geänderte Static-Web-JS-Dateien und Generator war erfolgreich. |
| Lokale Auth-Flows | **Getestet und verifiziert** | Frühere Sitzung dokumentiert lokalen Login, Registrierung und Passwort-vergessen; Link zum tatsächlichen Passwortsetzen wurde damals nicht im Browser abgeschlossen. Das ist kein Nachweis für Produktion oder aktuellen Datenbankstand. |
| Website-Formulare und Moderation | **Implementiert, aber nicht getestet** | Bewertungsformular, Vorschläge/Meldungen, Admin-Warteschlangen und Supabase-RPCs sind im Workspace vorhanden. Der aktuelle Ende-zu-Ende-Status ist nicht verifiziert. |
| Datenbankmigrationen | **Implementiert, aber nicht getestet** | 14 SQL-Migrationen liegen im Repository. Die aktuelle Projekt-Datenbank und ihre Migrationstabelle wurden in dieser Analyse nicht abgefragt. |
| DELFI-/GTFS-Datenimport und Live-Daten | **Blockiert** | Importcode und Migrationen sind vorhanden, aber Lizenz, Quellzuordnung, tatsächliche Datenbankstände und Aktualität sind nicht unabhängig geprüft. Ein älteres Dokument behauptet einen Import; ein anderes bezeichnet den allgemeinen Import als Entwurf. |
| Pünktlichkeits-Sammlung | **Blockiert** | Sammelskript und Tests existieren. Der frühere Verlauf hielt fest, dass transport.rest-Prognosen keine bestätigten Ist-Abfahrten sind und Quellenrechte ungeklärt sind; die Score-Verwendung wurde laut Dokumentation suspendiert. Diese Daten nicht für echte Scores nutzen. |
| Stripe/Abonnements | **Blockiert** | Der Webhook-Platzhalter ist jetzt fail-closed: ohne Secret oder Event-Verarbeitung `503`, ohne Signatur `400`. Es gibt weiterhin keine Signaturprüfung, Event-Verarbeitung, Idempotenz, Schema-Integration oder Abo-Aktualisierung. Das Root-Paket führt kein Stripe-SDK auf. Der Code-Entwurf enthält 49/199-EUR-Preise und Beispiel-Preis-IDs, während die Zahlungsdokumentation Preise offen lässt. Keine Zahlungsfunktion nachgewiesen. |
| Android | **Implementiert, aber nicht getestet** | Dokumentation berichtet Ionic-/Capacitor-Gerüst, Auth/Tabs und Secure-Storage-Integration. Android-Gerätetest, aktueller Supabase-Testprojekt-Smoke-Test und direkte Prüfung des separaten Repositories fehlen. |
| CI/CD | **Implementiert, aber nicht getestet** | `.github/workflows/ci.yml` führt Lint, Typen, Unit-/Static-Web-Tests, Seitenprüfung, Builds, Chromium-Installation und lokale E2E aus. YAML-Syntax und Schrittfolge sind lokal geprüft. Die Datei ist untracked und fehlt in GitHubs Workflow-Liste; kein CI-Lauf ist erfolgt. |

## Widersprüche und unbekannter externer Zustand

Diese Punkte müssen aufgelöst werden, bevor der Projektstatus als verlässlich „live“ bezeichnet
werden kann:

1. **Datenbank:** `docs/MOBILITY_PLATFORM_ARCHITECTURE.md` sagt an einer Stelle, Migrationen seien
   noch nicht angewendet; später behauptet es, Migrationen seien auf Produktion angewendet,
   45 Unternehmen freigegeben, DELFI-Daten importiert und eine Admin-Rolle gesetzt. Der Bericht
   `docs/MOBILITY_DATA_PLAN.md` nennt den Import weiterhin einen Entwurf. Keiner dieser
   Produktionszustände wurde in dieser Analyse direkt aus Supabase abgelesen.
2. **Scoring:** Der Scoring-Kern ist getestet; die Architektur dokumentiert aber, dass
   Snapshots/Methodikdatensätze und eine produktive Pipeline fehlen. Die Existenz der
   Score-Berechnung darf nicht mit veröffentlichten Scores verwechselt werden.
3. **Frontend-Verantwortung:** `web-static/` gilt als Hauptwebsite, während Next.js-Admin,
   bestehende Admin-Routen, die statischen Adminseiten und die nicht fertigen B2B-Konzepte
   parallel existieren. Wer welche Schreib- und Verwaltungsfunktionen bereitstellt, muss
   verbindlich festgelegt werden.
4. **Zahlungen:** `docs/PAYMENT_ARCHITECTURE.md` lässt Preise offen und verlangt Stripe-Preis-IDs
   aus der Konfiguration. `lib/stripe/client.ts` enthält dagegen feste 49-/199-EUR-Werte und
   Beispiel-IDs; die Webhook-Route verarbeitet keine Events und im Root-Manifest ist kein
   Stripe-SDK aufgeführt. Die Entwurfswerte nicht als Angebot oder betriebsfähige Integration
   behandeln.
5. **Auth-/E2E-Umgebung:** Ein früherer Gesprächseintrag sagt, dass `.env.local` Produktion
   nutzte und dass dort Testkonten sowie eine ausgeschaltete E-Mail-Bestätigung vorlagen.
   Die Datei ist git-ignoriert und wurde nicht geöffnet. Ihr heutiger Inhalt und der Zustand
   des Dashboards sind unbekannt. Root-E2E wurde deshalb hier nicht gestartet.
6. **Dokumentation:** `docs/PROJECT_AUDIT.md`, `docs/MOBILITY_PLATFORM_ARCHITECTURE.md`,
   `docs/SCORING_ENGINE.md`, `docs/MOBILITY_DATA_PLAN.md` und `docs/B2B_DASHBOARD_CONCEPT.md`
   enthalten teils überholte oder einander widersprechende Statusaussagen. Diese Statusdatei
   kennzeichnet den Konflikt, ersetzt aber keine datenbankseitige Prüfung.
7. **Website-Auftrag:** `docs/WEBSITE_SECTION_OVERVIEW.md` nennt sich Teilstand. HTML ist
   deutlich vollständiger erfasst als CSS, JavaScript und Backend. Der frühere Umfang „jede
   Section jeder Seite“ ist nicht erledigt.

## Offene Aufgaben und priorisierter Aktionsplan

Aufwände sind grobe relative Größen: **S** bis ca. 1 Arbeitstag, **M** mehrere Tage,
**L** mehrtägig/abhängig von externen Prüfungen. Sie sind keine verbindlichen Zeitprognosen.

| # | Aufgabe / Status | Kritikalität und Priorität | Verantwortung | Abhängigkeiten | Aufwand | Konkretes Ergebnis / nächster Schritt |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sichere Trennung Test/Produktion **– In Bearbeitung** | kritisch / P0 | Gemeinsam; Dashboard-Aktionen durch Eigentümer | Separates Testprojekt und eindeutige Umgebungswerte | S–M | Playwright erbt die Produktions-`.env.local` nicht mehr für den lokalen Server; Auth-E2E erfordert explizite Testprojekt-Variablen. Eigentümer prüft weiterhin Produktions-E-Mail-Bestätigung/Testkonten und konfiguriert das Testprojekt lokal. Keine Schlüssel im Chat teilen. |
| 2 | MVP und Frontend-Aufteilung verbindlich festlegen **– Geplant** | kritisch / P0 | Eigentümer, Architektur gemeinsam | Produktzielgruppen / gewünschter Startumfang | S | Entscheiden: Start nur öffentliche Mobilitätswebsite oder auch Bewertung, B2B, Admin, Android und Premium. Danach eine einzige Verantwortungsmatrix pro Route/Funktion festlegen. |
| 3 | Supabase-Istzustand und Schema-Drift verifizieren **– Blockiert** | kritisch / P0 | Eigentümer stellt Testumgebung/Zugriff bereit; KI erstellt Prüfplan und vergleicht | Aufgabe 1 | M | Read-only Migrationen, Tabellen, Rollen, RLS/Grants und relevante Datensatz-Zählungen zuerst im richtigen Projekt erfassen; Aussagen im Architektur-Dokument danach mit Datum und Umgebung korrigieren. Keine `db push`-Aktion ohne Freigabe. |
| 4 | Stripe-Webhook sicher und funktional fertigstellen **– In Bearbeitung** | hoch / P1, vor Zahlungen kritisch | KI implementiert, Eigentümer genehmigt Geschäftsentscheidungen | Testprojekt, Billing-Schema/Entitlements und bestätigte Preis-/Plan-Zuordnung | M–L | Fail-closed-Platzhalter ist umgesetzt; echte Raw-Body-Signaturvalidierung, Event-Idempotenz, serverseitige Statuspflege und Testmodus-Verarbeitung fehlen. Bis dahin nicht als Zahlungsintegration bewerben oder produktiv verwenden. |
| 5 | Root-Lint beheben **– Getestet und verifiziert** | hoch / P1 | KI | Keine | S | `npm.cmd run lint` besteht nach der fail-closed-Härtung des Webhook-Platzhalters. |
| 6 | Root-Next.js-Build verifizieren **– Blockiert** | hoch / P1 | Gemeinsam | Sandbox-Schreibzugriff auf den Projektpfad `.next` | M | `next build --webpack` kompiliert und typprüft, wird beim Prerender-Schreiben nach `.next` mit `EPERM` blockiert. ACLs/Prozessprüfung erklären den Fehler nicht. Wirksame Sandboxrichtlinie aktualisieren lassen, dann einmal erneut bauen; keine Umgehung über alternative Schreibwerkzeuge. |
| 7 | Automatisierte CI auf Branch/PR einrichten **– Implementiert, aber nicht getestet** | hoch / P1 | Gemeinsam | Workflow-Datei muss veröffentlicht werden; Buildfehler klären | M | `.github/workflows/ci.yml` enthält Static tests/build/pages:check, Scoring-Unit, Root-Typen/Lint/Build, Chromium-Installation und E2E mit leeren Backend-Secrets. YAML ist lokal parsebar; Datei ist noch untracked. Nach ausdrücklichem Commit/Push bzw. PR ersten GitHub-Lauf prüfen; keine Produktionsschlüssel hinterlegen. |
| 8 | Repository-Änderungen und PR #1 prüfen **– In Bearbeitung** | hoch / P1 | Gemeinsam | Entscheidung, welche uncommitteten Änderungen zum PR gehören | M | `git status` zeigt viele Änderungen/Untracked-Dateien. Diff in kohärente Einheiten aufteilen, ungewollte `.playwright-mcp/`-Logs/Bilder und lokale Dateien prüfen, Review-Threads aktualisieren, dann erst Commit/PR (kein Commit ohne Auftrag). |
| 9 | Mobilitätsdaten-Lizenzen, Anbieterzuordnung und Validatoren dokumentieren **– Blockiert** | hoch / P1 | Gemeinsam; Eigentümer klärt externe Rechte | Auswahl erster Datensätze | M–L | Jede Quelle mit Primärlizenz, Nutzungsrecht, Attribution, Umfang, Aktualität, Betreiberzuordnung und Validatorbericht versehen. Für BVG-/nah.sh-Daten keine Score-Freigabe ohne Eignungsnachweis. |
| 10 | Datenimport reproduzierbar in Testumgebung belegen **– Blockiert** | hoch / P1 | KI implementiert/prüft; Eigentümer entscheidet Datenfreigabe | Aufgaben 1, 3 und 9; passende Validatoren | L | Testimport mit Rohdaten-Hash, Idempotenz, Qualitätsbericht, gezählten Linien/Haltestellen und Rollback-/Fehlernachweis; danach erst separat über Produktion entscheiden. |
| 11 | Scoring-Snapshot-Pipeline und Datenmodellintegration **– Nicht begonnen** | hoch / P1 | KI + Scoring-/Supabase-Verantwortliche | 3, 9, 10; Review-Schema-Kategorien/Pseudonymisierung | L | Serverseitiger Job erzeugt versionierte Snapshots nur aus erlaubten Quellen und geeigneten Eingaben; Tests zu Rechteprüfung, Datenalter, fehlenden Kategorien und Reproduzierbarkeit. |
| 12 | Kritische Flows in einer Testumgebung Ende-zu-Ende prüfen **– Blockiert** | hoch / P1 | Gemeinsam; Testkonto durch Eigentümer | Aufgabe 1; Sandbox-Schreibzugriff für Next-Ausgaben; Chromium | M | Erst `.next`-Schreibzugriff freigeben, ein dediziertes Supabase-Testprojekt konfigurieren und Chromium verfügbar machen. Danach Playwright für Auth, geschützte Seiten, Bewertung, Beitrag, Moderation und Responsive-/Tastaturzustände ausführen. |
| 13 | Rollen/RLS und Datenschutz durchgängig prüfen **– Geplant** | kritisch vor Start / P1 | KI-QA/Supabase; Eigentümer liefert Rollen-Testkonten | Testprojekt, Schema-Iststand | L | Matrix für Gast, Nutzer, Anbieter-Mitglied, Moderator, Admin und Service Role; RLS- und RPC-Tests, Selbstbewertungs-/Dubletten-/Löschpfade, Audit und Datenminimierung. |
| 14 | Website-Section-Dokumentation vervollständigen **– In Bearbeitung** | mittel / P2 | KI | Keine | M–L | Alle relevanten Frontend- und Backend-Dateien pro Seite/Abschnitt zuordnen; dynamische Profilmarker samt bedingten Sections verlässlich machen oder dokumentierte Laufzeitzuordnung ergänzen; Zeilenbereiche automatisch prüfen. |
| 15 | Website-Accessibility, Responsive und Performance validieren **– Nicht begonnen** | hoch vor Start / P2 | KI + Eigentümer für visuelle Freigabe | Stabile lokale Vorschau | M | Screens bei 375/768/1280 px, Tastatur/Fokus, Screenreader-Semantik, Reduced Motion, Ladefehler, Karten- und Asset-Performance; konkrete Befunde und Fixes. |
| 16 | Rechtstexte, Preise, Produktversprechen und Markenrechte freigeben **– Blockiert** | kritisch vor Veröffentlichung / P1 | Eigentümer/Rechtsberatung; KI bereitet Checkliste vor | MVP und Geschäftsmodell | M | Impressum, Datenschutz, Cookies, AGB, Widerruf/Preisangaben, App-Store-Datenschutz, Drittanbieter- und Logo-/Bildrechte fachlich prüfen und freigeben. Keine KI-generierten Platzhalter als Rechtsfreigabe verwenden. |
| 17 | B2B-Dashboard und Unternehmens-Claim-Prozess **– Nicht begonnen** | mittel / P2 | Gemeinsam | Daten/Snapshot, Organisationrollen, MVP, Datenschutz | L | Sichere Unternehmensmitgliedschaft, Anspruchsprüfung, Teamrollen, nur aggregierte Daten; keine Rechte zum Ändern von Scores oder Unterdrücken von Bewertungen. |
| 18 | Android Smoke-Test und Store-Vorbereitung **– Blockiert** | niedrig für Web-MVP / P3 | Eigentümer für Gerät/Konten; KI für Code/Tests | Separates Repo, Test-Supabase, DSFA, Play-Billing-Entscheidung | L | Android-Repository direkt prüfen, auf Gerät/Emulator Auth/Secure Storage/Navigation testen, Push erst nach Datenschutz-Folgenabschätzung, Signing/Store erst mit Freigabe. |
| 19 | Release-Betrieb vorbereiten **– Nicht begonnen** | kritisch vor Launch / P1 | Gemeinsam; Hosting-/Projektzugriff durch Eigentümer | Aufgaben 3, 7, 12, 13, 16 | M–L | Deployment-Provider, Domains, getrennte Secrets, Backup/Wiederherstellung, Logs/Monitoring, Rate Limits, Incident-/Rollback-Plan und Supportkontakt. Kein Live-Deployment ohne ausdrückliche Freigabe. |
| 20 | Abhängigkeiten/Versionen aktualisieren und Lieferkette prüfen **– Geplant** | mittel / P2 | KI | Root-Build stabil | M | `latest`-Abhängigkeiten im Root (u. a. Next und Supabase) durch geprüfte, gelockte Versionen ersetzen; Audit, Upgrade- und Rollback-Plan. Kein Paket ohne Lizenz-/Wartungsprüfung ergänzen. |

## Aufgaben des Eigentümers

Diese Handlungen brauchen Kontozugriff, Geschäftsentscheidung oder rechtsverbindliche Freigabe
und können nicht sicher stellvertretend von der KI erledigt werden:

| Aufgabe | Warum | Benötigte Information/Entscheidung | Erwartetes Ergebnis | Zeitpunkt |
| --- | --- | --- | --- | --- |
| Produktions-Supabase-Einstellungen prüfen: E-Mail-Bestätigung und frühere Testkonten. Falls die frühere Notiz noch stimmt, E-Mail-Bestätigung wieder aktivieren und Konten gezielt prüfen/löschen. | Verhindert unsichere Auth-Einstellungen und Testdaten in Produktion. | Aktueller Dashboard-Zustand und welche Konten echte Nutzer vs. frühere Tests sind. Keine Schlüssel senden. | Bestätigte Produktionskonfiguration; keine unbeabsichtigten Testkonten. | Sofort, vor weiteren Auth-/E2E-Tests. |
| Separates Supabase-Testprojekt bereitstellen/benennen und die lokale Umgebung darauf ausrichten. | Auth-/RLS-Tests brauchen ein isoliertes Projekt; die lokale `.env.local` ist kein Testprojekt. | `E2E_SUPABASE_URL`, `E2E_SUPABASE_PUBLISHABLE_KEY` und optional `E2E_USER_*` nur lokal als Prozessumgebung setzen; Werte nie hier teilen. | Isoliertes Testprojekt und Testkonto, sicher für Auth-/RLS-Prüfungen. | Sofort. |
| Tatsächliche Copilot-Sandboxregel für Next.js-Ausgaben im Repository aktualisieren. | Die Freigabe änderte die wirksame Schreibberechtigung nicht; der vorherige Build scheiterte mit `EPERM`. ACLs/Prozessprüfung zeigen keinen Windows-ACL- oder Node-Lock-Grund. | Im Copilot-/Agent-Sandboxmodus Schreibzugriff auf den Workspace-Ausgabeordner `.next` zulassen; keine Windows-ACL-Änderung oder Umgehung. Im aktuellen Computer-Use-Kontext wurde kein offenes App-Fenster bereitgestellt, daher konnte keine Bildschirmführung erfolgen. | Vollständiger Build und anschließende lokale E2E-Ausführung können verifiziert werden. | Vor weiterem Next-Build/E2E-Lauf. |
| MVP-Umfang, erste Zielgruppe und führende Verwaltungsoberfläche entscheiden. | Verhindert, dass Website, Next.js-App, B2B und Android parallel ohne priorisierte Nutzeraufgabe wachsen. | Welche Zielgruppe zuerst bedient wird und ob Bewertung, Admin, B2B, Zahlungen und Android zum ersten Release gehören. | Freigegebene Release-Grenze und Zuständigkeit pro Oberfläche. | Sofort, vor neuer Feature-Implementierung. |
| Datenrechte/Anbieterzuordnungen bestätigen und dokumentieren; angefragte Rechteklärung (u. a. offizielle Daten/Qualitätsberichte) selbst versenden, falls noch nicht getan. | Downloadbarkeit ist keine Wiederverwendungserlaubnis; Quellen beeinflussen Scores und Veröffentlichung. | Antworten/Lizenzen der Rechteinhaber, zulässige Attribution, Nutzungsumfang und verifizierte Betreiberzuordnung. | Schriftliche Lizenz-/Nutzungsgrundlage je Datenquelle/Asset. | Vor Import oder Score. |
| Preise, Planumfang, Steuern, Rückerstattung/Kündigung und Google-Play-Regelung gemeinsam mit Fachberatung festlegen. | Vorhandene Planwerte sind widersprüchliche Konzept-/Code-Platzhalter und dürfen nicht als freigegebene Preise gelten. | Freigegebene Leistungen, Preis-IDs/-Beträge, Abrechnung, Refund-/Widerrufsregeln und Play-Policy-Beurteilung. | Abgenommenes Geschäftsmodell für Web und, falls relevant, Android. | Vor Payment-Implementierung; Android-Premium vor Android-Release. |
| Finale Rechtstexte, Domain/Branding und Support-/Betriebsverantwortung bereitstellen bzw. freigeben. | Voraussetzung für Veröffentlichung, Nutzervertrauen und gesetzliche Pflichten. | Zuständige juristische Prüfung, finale Unternehmensangaben, Domain und erreichbarer Supportkontakt. | Freigegebene Texte, Marken-/Domainrechte und Verantwortlichkeiten. | Vor öffentlichem Start. |
| Gerät/Emulator und Entwicklerkonten für Android-Tests bereitstellen; DSFA/Store-Freigaben verantworten. | Die KI kann Geräte- und Kontoprüfungen nicht aus Dokumentation ableiten. | Ob Android zum MVP gehört, geeignetes Testgerät/-konto und Freigabe zur Datenschutz-Folgenabschätzung. | Reproduzierbarer Android-Smoke-Test; Store-Vorbereitung nur nach Freigabe. | Später, falls Android Teil des MVP ist. |

## Was die KI übernehmen kann

### Sofort ohne weitere Freigabe

- Status- und Architekturkonflikte im Repository nachvollziehbar bereinigen, sobald die
  verifizierten Supabase-/MVP-Fakten vorliegen.
- Root-Lint besteht jetzt; den Root-Build nach Freigabe des `.next`-Schreibzugriffs erneut prüfen.
- CI, gezielte Unit-/Integrationstests und sichere RLS-/RPC-Prüfungen vorbereiten, sobald sie
  eindeutig gegen eine Testumgebung laufen.
- Website-Dokumentation, HTML-Marker und Zeilenbereiche vervollständigen.
- Stripe-Webhook, Scoring-Job und Datenimporte sicher implementieren, sobald Geschäftslogik,
  Quellenrechte und Testzugänge geklärt sind.
- Playwright-Tests, Accessibility-/Responsive-Prüfung und Performance-Befunde erstellen.

### Benötigt zusätzliche Informationen oder Testzugriff

- Exakten Supabase-Migrationsstand, Rollen, Datenmengen und RLS der gewählten Umgebung.
- Ob der lokale Auth- und Passwort-Reset-Ablauf mit dem Testprojekt noch funktioniert.
- Den Status des externen Android-Repositories und einen echten Emulator-/Gerätetest.
- Vollständige Produktions-/Hosting-Konfiguration, Domains und Deployment-Status.

### Benötigt deine Zustimmung

- Änderungen an Produktumfang, veröffentlichten Inhalten/Preisen, Produktionsdaten oder
  -Migrationen, Echtzeitdaten-Import, Live-Zahlungen und öffentliche Deployments.
- Commit/Push/Merge und Auflösen/Schließen des offenen PR #1.
- Aktivierung externer Dienste wie Firebase/Push, Analytics oder kostenpflichtiger Anbieter.

### Kann die KI allein nicht verifizieren

- Dashboard- und Kontoeinstellungen, rechtliche Freigaben, Datenlizenzen, Eigentums-/Claim-
  Nachweise, echtes Nutzerverhalten, App-Store-Abnahme und reale Gerätetests.
- Den aktuellen Inhalt von `.env.local` oder anderen lokalen Geheimnisdateien; sie wurden
  absichtlich nicht gelesen und dürfen nicht im Chat ausgegeben werden.

## Probleme, Risiken und Konsequenzen

| Befund | Konsequenz | Behandlung |
| --- | --- | --- |
| Beide lokalen `.env.local`-Dateien wurden zuvor als auf Produktion gerichtet klassifiziert; ihre Werte wurden nicht ausgegeben. | Tests könnten Nutzer oder Daten in Produktion treffen. | Lokale Playwright-Server überschreiben Supabase-/Stripe-Schlüssel mit leeren Werten oder expliziten `E2E_SUPABASE_*`-Werten. Externe Ziele erfordern ein separates Opt-in. E2E-Lauf bleibt noch unbestätigt. |
| `supabase/.temp/start-secrets/supabase_edge_runtime_MOVORA/env/docker.env` ist lokal vorhanden und wird durch `supabase/.gitignore` ausgeschlossen. Der Inhalt wurde absichtlich nicht gelesen. | Lokale Laufzeitdatei kann Geheimnisse enthalten; versehentliches Aufheben der Ignore-Regel oder Kopieren könnte sie offenlegen. | Ignore-Regel beibehalten, Datei nicht committen/teilen und nur bei Bedarf lokal durch Supabase CLI regenerieren. |
| Webhook verarbeitet keine Events; der Platzhalter gibt jetzt `503` statt falscher Erfolg-Antworten zurück. | Stripe erhält keine funktionsfähige Zahlungsintegration; es gibt keine vertrauenswürdigen Abo-Status/Entitlements. | Fail-closed-Verhalten beibehalten; Signatur, Idempotenz, Persistenz und Testmodus-Verarbeitung implementieren und testen. |
| Migrationen/Importe/Produktionsdaten werden in Dokumenten widersprüchlich beschrieben. | Falsche Annahmen bei Änderungen können Datenverlust, Schema-Drift oder falsche öffentliche Inhalte verursachen. | Read-only Inventur im richtigen Projekt und Abgleich mit Migrationstabelle vor jeder Änderung. |
| Kein CI für Projektqualität; PR hat keine Checks. | Fehler können trotz lokalem Teiltest in den Merge gelangen. | CI nach Fehlerbehebung erstellen und Branch Protection prüfen. |
| Root-Lint besteht; Next-Build wurde mit Webpack kompiliert und typgeprüft, aber zweimal beim Schreiben nach `.next` mit `EPERM` blockiert. Root- und Static-Web-E2E hängen ohne Testergebnis. | Vollständiger Build und browserbasierte Tests sind nicht verifiziert. | Tatsächliche Sandboxrichtlinie für `.next`-Build-Ausgabe aktualisieren lassen; erst danach erneut prüfen. |
| Zwei Frontends und mehrere Admin-/B2B-Konzepte. | Doppelte Funktion, inkonsistente Auth/Rechte und unklare Nutzerführung. | MVP und Zuständigkeit nach Route/Funktion festlegen; keine zweite Quelle der Wahrheit. |
| Score-Kern ohne Produktions-Snapshot-Job und bestätigte Quellenpipeline. | Es gibt keinen Beleg, dass veröffentlichte Scores valide oder reproduzierbar entstehen. | Keine echten Score-Versprechen; zuerst Methodik-/Input-/Quellenpfad end-to-end implementieren. |
| Ein früheres Sammelskript und 13 Beobachtungen sind als Prognosen, nicht als bestätigte Ist-Messungen beschrieben. | Verwendung als Pünktlichkeitsscore wäre fachlich irreführend. | Score-Zugriff suspendiert lassen, Daten kennzeichnen und nicht weiterverwenden, bis Rechte und Messmethodik geprüft sind. |
| Ungeprüfte Nutzungsrechte für Berichte, Logos, Feeds sowie fehlende finale Legal-Texte. | Urheber-/Marken-/Datenschutz- und Verbraucherrechtsrisiko. | Rechte pro Quelle/Asset belegen; Rechtstexte fachlich prüfen lassen. |
| Root-Dependencies `next`, `@supabase/ssr` und `@supabase/supabase-js` sind im Manifest als `latest` deklariert. | Der aktuelle Lockfile-Stand kann eine Installation fixieren, aber ein späteres Lockfile-Refresh kann unerwartete Versionssprünge aufnehmen. | Unterstützte Versionen fixieren und kontrollierte Updates einführen. |
| Zahlungsdokumentation lässt Preise offen, ein Codeentwurf enthält dagegen feste Preise/Beispiel-IDs; Stripe-SDK und echte Webhook-Verarbeitung fehlen. | Unbeabsichtigte Preisversprechen oder falsche Annahme, Zahlungen und Rechte seien funktionsfähig. | Beispielwerte entfernen oder eindeutig als nicht produktiv kennzeichnen; Geschäftsentscheidung abwarten, dann vollständige Stripe-Testintegration. |
| `docs/WEBSITE_SECTION_OVERVIEW.md` ist Teilstand, nicht komplette CSS-/JS-/Backend-Zuordnung. | Eine Section anzupassen kann gemeinsame Komponenten auf anderen Seiten verändern; Zeilenangaben sind nicht durchgängig vollständig. | Report vervollständigen und Shared-Code ausdrücklich markieren. |
| Aktueller Workspace enthält viele uncommittete Änderungen und neue Dateien. | Unklare Paketgrenzen, schwer zu reviewen; temporäre Artefakte könnten versehentlich committed werden. | Vor Commit Diff und Ignore-Regeln prüfen, Dateien in sinnvolle Changesets gliedern. |
| Android-Dokumentation berichtet Secure Storage, aber kein echter Gerätetest ist nachgewiesen. | Web-Fallback kann fälschlich als sicherer Gerätespeicher verstanden werden; Push/Play Billing unvollständig. | Nur Android-WebView/Keystore auf Gerät oder Emulator abnehmen; DSFA vor Push. |

## Fehlende Informationen – priorisiert

1. **Ist ein separates Supabase-Testprojekt vorhanden und auf welches Projekt zeigen lokale Tests
   aktuell?** Entscheidet, ob Auth-, E2E- und Migrationsprüfungen sicher laufen.
2. **Welche konkrete Nutzeraufgabe ist das erste Release?** Entscheidet Website-vs.-Next-Scope,
   Datenquellen und die Priorität von Bewertungen, B2B, Android und Zahlungen.
3. **Was ist der aktuelle Produktions-Migrations-/Datenstand?** Insbesondere welche SQL-
   Migrationen wirklich angewendet sind, ob der DELFI-Import noch vorhanden ist, welche
   Unternehmen veröffentlicht sind und welche Adminrollen existieren.
4. **Sind Rechteanfragen für BVG-/nah.sh-/andere Quellen oder Marken beantwortet?** Ohne Antwort
   bleiben Daten und Assets für produktive Nutzung gesperrt.
5. **Soll Android Teil des ersten Release sein?** Nur dann werden Gerät, DSFA, Play Billing und
   Store-Vorbereitung kurzfristig kritischer.
6. **Sind die damaligen Produktions-Auth-Einstellungen und Testkonten inzwischen korrigiert?**
   Diese historische offene Aufgabe kann nur der Eigentümer im Dashboard bestätigen.

## Vollständigkeitsprüfung nach Projektziel

- **Qualität:** Static-Web-Tests und Scoring-Unit-Tests bestehen; Root-Lint besteht. Der
  Next-Build und die E2E-Laufzeit sind durch Sandbox-/Ausführungsprobleme nicht verifiziert.
- **Sicherheit/Datenschutz:** Supabase/RLS-/Auth-Muster und Migrationsdateien existieren; reale
  RLS-Matrix, aktuelle Produktionskonfiguration, Löschung/Aufbewahrung, Quellenrechte und
  vollständige Security-Abnahme sind nicht nachgewiesen. Stripe-Webhook ist nicht releasefähig.
- **Fehlerbehandlung:** Static-Katalog-/Formularcode hat Zustands- und Fehlerpfade; keine
  vollständige externe Dienst- und Wiederanlaufprüfung. Der Webhook ist fail-closed, verarbeitet
  aber noch keine Events.
- **Dokumentation/Wartbarkeit:** viele fachliche Pläne vorhanden, aber Statusdrift; diese Datei
  schafft einen zentralen Einstieg, ersetzt keine inhaltliche Aktualisierung der widersprüchlichen
  Fachdocs.
- **Benutzerfreundlichkeit/Accessibility:** Designsystem und deutsche Static-Seiten vorhanden;
  Browser-/Screenreader-/Responsive-Abnahme der gesamten Website ist nicht belegt.
- **Performance:** keine aktuellen Bundle-/Ladezeit-/Datenbank- oder Lastmessungen in diesem
  Durchgang; Performance-Zielwerte fehlen.
- **Abhängigkeiten/Lizenzen:** Komponenten und Lizenzen dokumentiert, aber Update- und
  Sicherheitsprüfung für aktuelle Root-Abhängigkeiten fehlt; Nutzungsrechte externer Daten
  bleiben offen.
- **Deployment/Betrieb:** Hosting-/Produktionsreife, Monitoring, Backup, Restore, Domain und
  Rollback sind nicht verifiziert; keine Freigabe für Deployment erteilt.
- **Langfristige Weiterentwicklung:** Datenimporte, Snapshots, Claim-Prozess, B2B und Android
  brauchen klare Betriebsverantwortung, Datenaufbewahrung und versionierte Release-Ziele.

## Verlässlichkeit und Grenzen dieser Analyse

- Dieser Bericht kombiniert direkt geprüfte Workspace-Dateien, aktuelle lokale Testausgaben,
  `git status`, GitHub-PR-/Workflow-Metadaten sowie den bereitgestellten aktuellen und
  zusammengefassten früheren Gesprächskontext. Es ist **kein vollständiger Export aller
  früheren Gespräche**.
- GitHub bestätigt PR #1 und den Stand der dort sichtbaren Review-/Check-Metadaten; das beweist
  nicht den Zustand lokaler oder externer Dienste.
- Produktionsdatenbank, Supabase-Dashboard, Deployment-Provider, Zahlungsanbieter und das
  separate Android-Repository wurden nicht direkt abgefragt.
- Historische Aussagen sind jeweils als Gesprächs-/Dokumentationsnachweis behandelt, nicht als
  neu verifizierter Live-Zustand. Besonders die behaupteten DB-Importe und Rollen müssen erneut
  geprüft werden.
- `.env.local` wurde nicht geöffnet. Keine Schlüssel oder personenbezogenen Werte sind Teil
  dieser Übersicht.
- Eine lokale Supabase-Runtime-Env-Datei wurde nur auf Existenz und Git-Ignore-Regel geprüft;
  ihr Inhalt wurde nicht gelesen.
- Keine Migration, Produktionsänderung, Zahlung, Commit, Push, Merge oder Deployment wurde
  ausgeführt.

## Zusammenfassung

- **Wo stehen wir?** Bei einem vorangeschrittenen, aber noch nicht release-abgenommenen
  Prototyp: Static Website und Scoring-Kern haben aktuelle lokale Prüfnachweise; größere
  Teile von Datenpipeline, B2B, Payment und Android sind Konzepte oder unvollständige Pfade.
- **Was fehlt bis zum Ziel?** Ein freigegebener MVP, sichere getrennte Umgebungen,
  verifizierter Datenbankstand, gültige Datenrechte, funktionierende Snapshot-/Importpipeline,
  sichere Zahlungspfade (falls im MVP), durchgängige E2E-/RLS-Tests, CI, rechtliche Freigabe
  und ein belastbarer Releasebetrieb.
- **Größte Blocker:** Schreibzugriff auf `.next` bleibt trotz Nutzerfreigabe blockiert; lokal
  fehlt Chromium, ein dediziertes Supabase-Testprojekt ist nicht vorhanden und der reale
  Datenbankstand ist unbekannt.
- **Was ist als Nächstes vom Eigentümer nötig?** Die wirksame Copilot-Sandboxrichtlinie für
  `.next` aktualisieren und ein separates Supabase-Testprojekt bereitstellen. Eine Live-
  Bildschirmführung war nicht möglich, weil kein App-Fenster zur Steuerung bereitstand.
- **Was kann die KI als Nächstes übernehmen?** Nach tatsächlicher Sandboxfreigabe den Root-Build
  erneut verifizieren; sobald Chromium verfügbar ist, lokale E2E ausführen. Für einen GitHub-CI-
  Lauf muss die noch untracked Workflow-Datei über einen freigegebenen Git-Schritt veröffentlicht
  werden.
- **Sinnvollster nächster Schritt:** Zuerst die wirksame Sandboxregel für `.next` ändern; dann
  den Build einmal prüfen, Chromium verfügbar machen und anschließend die sicheren E2E-Tests mit
  einem dedizierten Supabase-Testprojekt ausführen.
