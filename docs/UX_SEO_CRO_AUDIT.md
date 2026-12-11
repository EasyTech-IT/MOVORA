# UX-, SEO- und CRO-Audit

Stand: nach den Merges `c987da7`, `20e099d`, `5345267`, `04e4312`, `7d2d907` und `4f74e24` auf `main`.
Messung: Chrome headless gegen `https://movora-lilac.vercel.app`, mobil (390 × 844 bzw. 412 × 823 mit gedrosseltem Netz) und Desktop (1350 × 940). Alle Zahlen stammen aus diesen Läufen. Was nicht gemessen wurde, ist als solches gekennzeichnet.

Kennzeichnung: **Beobachtung** = gemessen oder im Code gelesen. **Hypothese** = Annahme über Nutzerverhalten, nicht belegt.

## Einschränkungen

- Login, Registrierung und das Absenden einer Bewertung wurden auf Production nicht mit einem echten Konto getestet (es gibt keine Testkonten dort). Der Ablauf ist aus Code, Migrationen und E2E-Tests mit Supabase-Mock nachvollzogen.
- Persona-Zeiten sind Wandzeiten eines Skripts und schwanken um etwa ±1 s. Unterschiede unter 1 s sind kein Beleg für eine Veränderung.
- Rechtstexte wurden nicht umgeschrieben, nur auf Sichtbarkeit und Verlinkung geprüft.

## Nutzerreisen (Beobachtung)

| Persona | Ziel | Klickweg (nachher) | Stolpersteine vorher | Nachher |
|---|---|---|---|---|
| Neukunde | Verstehen, was MOVORA ist; Linien, Anbieter, Fahrzeuge finden | Startseite → Kachel „Linien“, „Anbieter“ oder „Fahrzeuge“ (1 Klick) | Linien und Fahrzeuge nur über das Menü (mobil 2 Klicks); Verzeichnis mit allen 45 Einträgen mitten auf der Startseite; 45 Anbieterlinks vor „Informationen für Unternehmen“ in der Tab-Folge | 6 Kacheln auf der Startseite, Verzeichnis zeigt 6 von 45 Einträgen plus „Alle Anbieter ansehen“; Tab-Stopps auf der Startseite 106 → 70 |
| Bewerter | Anbieter finden, bewerten | Verzeichnis → Suche → Profil → „Bewertung schreiben“ → Login-Gate | Nach dem Login landete man auf dem Konto statt beim Formular; Header-Suche fand nur Seitentitel, keine Anbieter | Login-Link trägt `?weiter=` und führt zurück; Header-Suche bietet immer „Im Anbieterverzeichnis suchen“ |
| Unternehmen | Nutzen, Präsenz, Kontakt, Registrierung, Preise | `/unternehmen/` → Preise / Profil beanspruchen | Weg endet in Vorschauformularen ohne Versand; Kontaktadresse fehlt; Preise nicht genannt | Unverändert, siehe offene Fragen |

Zeiten bis zum Ziel (gemessen, Persona-Skript, mobil / Desktop):

| Schritt | Vorher | Nachher |
|---|---|---|
| Linien über das Menü | 5,0 s / 4,0 s | 3,7 s / 4,3 s |
| Anbieter | 1,8 s / 1,0 s | 1,9 s / 1,0 s |
| Fahrzeuge | 4,4 s / 2,9 s | 4,4 s / 2,9 s |
| Bewerter bis Bewertungsformular | 4,2 s | 4,0 s |

Kein belastbarer Unterschied innerhalb der Streuung. Der Gewinn liegt in der Klickzahl und der Tab-Folge, nicht in der Zeit.

**Nebenwirkung (Beobachtung):** Das Verzeichnis liegt auf der Startseite durch die zusätzlichen Kacheln tiefer (Scrollposition des Ankers `#anbieter`: mobil 2161 → 3091, Desktop 1359 → 1710). Der Hero-Button „Anbieter entdecken“ springt weiter. Das ist akzeptiert, weil die Kacheln direkt darüber zu Anbietern, Linien und Fahrzeugen führen.

## Messwerte vorher / nachher

| Messung | Vorher | Nachher |
|---|---|---|
| Tab-Stopps Startseite | 106 (45 Anbieterlinks vor „Für Unternehmen“) | 70 (6 Anbieterlinks) |
| Kleine Tap-Ziele (< 44 px) Startseite mobil / Desktop | 38 / 37 | 5 / 4 |
| Kleine Tap-Ziele `/anbieter/` mobil / Desktop | 36 / 35 (nach der ersten Runde 29 / 28) | 0 / 0 (Production, Crawler nach `cd38404`) |
| Kleine Tap-Ziele `/bewertungen/schreiben/` mobil / Desktop | 29 / 30 | 1 / 2 |
| Kleine Tap-Ziele übrige Seiten | 6–11 | 0 (Ausnahmen: `/beitragen/` 0/1, `/ueber-uns/kontakt/` 1/1, `/unternehmen/profil-beanspruchen/` 1/1) |
| Position des Verzeichnisses `#anbieter` auf `/` (Production) mobil / Desktop | 3195 / 1814 px | 2364 / 1718 px (Kachelbereich 2004 → 1173 mobil, 929 → 833 Desktop; Merge `1772a0d`) |
| Sitemap-URLs | 46 | 46 |
| Canonical | korrekt | korrekt (Profilvorlagen zeigen auf die Übersicht) |
| Titel unter 30 Zeichen (inkl. „ – MOVORA“) | 45 von 46 | 7 (Rechtsseiten, `/login/`, `/registrieren/`) |
| Descriptions unter 120 Zeichen | 43 von 46 | `/` (117, handgeschrieben, unverändert), `/cookies/`, `/rechtliches/` und die noindex-Seiten (bewusst unverändert) |
| BreadcrumbList | keine | auf allen indexierbaren Unterseiten |
| LCP / CLS (Median aus 3, Production) | siehe `PERFORMANCE_A11Y_AUDIT.md` | `/` mobil 2188 ms, CLS 0; `/anbieter/` mobil 1800 ms, CLS 0; `/linien/` mobil 1972 ms, CLS 0; Desktop 164–200 ms, CLS ≤ 0,0019 |

Die LCP-Messung dient hier als Regressionsprüfung: keine Layout-Shifts, keine Fehler (err=0).

## Befunde

### Hoch (umgesetzt)

1. **Widersprüchliche Texte zu Kriterien und Favoriten** (Beobachtung: „Sechs Kriterien“ neben vier Eingabefeldern; Favoriten als vorhanden dargestellt). Behoben in `feature/ux-copy-consistency`. Nutzen: Vertrauen, weniger Abbrüche vor dem Formular (Hypothese).
2. **Login ohne Rückweg** (Beobachtung: nach Login Konto statt Bewertungsformular). Behoben in `feature/login-return-path` mit Whitelist für `weiter`. Nutzen: Bewertungsabschluss nach dem Login.
3. **Startseite zu lang, Linien/Fahrzeuge nicht direkt erreichbar, 45 Anbieterlinks in der Tab-Folge**. Behoben in `feature/home-discovery`.
4. **Tap-Ziele unter 44 px** auf fast allen Seiten. Behoben in `feature/tap-targets`.

### Mittel (umgesetzt)

5. Header-Suche findet keine Anbieter. Behoben mit Fallback-Link in `feature/header-search-fallback` (echte Anbietersuche im Header: siehe Vorschläge).
6. Titel kurz und nicht beschreibend, Descriptions meist zu kurz, doppelte Titel (`/login/` und `/anmelden/`), keine Breadcrumbs im Markup für Suchmaschinen. Behoben in `feature/seo-titles-breadcrumbs`. Nutzen für Klickrate und Snippets: Hypothese, nicht gemessen.
7. Footer-Link „Admin-Vorschau“ für alle sichtbar. Entfernt.
8. Passwortregel erst nach Fehler sichtbar. Hinweis „Mindestens 8 Zeichen.“ ergänzt.

### Mittel (offen, siehe auch umgesetzt unten)

9. `/anbieter/`: kleine Tap-Ziele waren die Anbieterlinks (25 px hoch). Behoben mit `min-height: 44px` und E2E-Test (`cd38404`). Production: 0 / 0.
10. Profilseiten mit `?slug=` teilen Description und Canonical der Vorlage (Beobachtung). Echte Einzel-URLs wären der Hebel, siehe Vorschläge.

### Niedrig (offen)

11. Bewertung absenden: jetzt Bestätigung mit „Anbieter ansehen“, „Weiteren Anbieter bewerten“ und „Mein Konto“ (umgesetzt, `b3ad100`, E2E-Test).
12. Registrierungsfehler: konkrete Meldungen für vorhandenes Konto, schwaches Passwort, ungültige E-Mail, Ratenlimit (umgesetzt, `b7fc783`). Hinweis: Ist die E-Mail-Bestätigung aktiv, meldet Supabase ein bereits registriertes Konto aus Datenschutzgründen nicht; die Meldung „schon ein Konto“ erscheint dann nur ohne diesen Schutz. Ich habe den Schutz bewusst nicht umgangen.
13. `weiter` bleibt nach der E-Mail-Bestätigung erhalten: Der Rückweg wird 24 Stunden im Browser gespeichert und nach der Bestätigung auf `account.html` einmalig eingelöst (umgesetzt, `b7fc783`). Bewusst nicht als Query-Parameter in `emailRedirectTo`, weil die Redirect-Allowlist in Supabase das ablehnen könnte (nicht geprüft).
14. `/bewertungen/schreiben/`: je 3 native Radiofelder (22 × 22 px) bleiben unter 44 px (Beobachtung im Crawl). Nicht geprüft, ob die umgebende Label-Fläche die 44 px erreicht. Offen.

## Seiten- und Architekturprüfung (Beobachtung)

- Alle 46 Sitemap-URLs: HTTP 200, genau eine H1, Canonical vorhanden, keine Formularfelder ohne Label, keine Bilder ohne `alt`.
- Breadcrumb-Navigation sichtbar auf allen Unterseiten, nicht auf `/`, `/login/` und der 404-Seite.
- Seiten ohne primären Call-to-Action über dem Falz: die meisten Detail- und Rechtsseiten (`cta<fold 0`). Bei Rechtsseiten gewollt; bei Erklärseiten (`/score/datenquellen/`, `/ueber-uns/mission/`, `/linien/karte/`) wäre ein Weiterlink Hypothese für bessere Weiterführung.
- 404-Seite hat Links zurück (4 CTAs) und ist `noindex`.
- Schema.org: nur `Organization` und `WebSite` auf der Startseite sowie `BreadcrumbList`. Keine Bewertungen, Preise oder Adressen, weil dafür keine echten Daten vorliegen.

## Rechtstexte (nur Sichtbarkeit)

Impressum, Datenschutz, AGB, Cookies und Rechtliches sind im Footer auf jeder Seite verlinkt. Platzhalter sind unverändert (der Crawl zählt je vier markierte Stellen in Impressum und Datenschutz; die Fundstellenliste wurde in einer früheren Runde übergeben). Ich habe nichts umgeschrieben.

## Offene Fragen an dich

1. Kontaktadresse (E-Mail) für `/ueber-uns/kontakt/`: aktuell „wird vor Veröffentlichung ergänzt“.
2. Claim-Ablauf: Entscheidung liegt vor (Formular, E-Mail der Firmen-Domain, manuelle Prüfung). Offen bleibt: Wohin gehen die Anträge (neue Tabelle, E-Mail-Benachrichtigung an dich), Aufbewahrungsdauer, Text der Datenschutzerklärung dazu. Siehe Vorschlag unten.
3. Preise: Entscheidung umgesetzt („Start kostenlos, Preise folgen“, keine Preise genannt, `06768be`). Die Paketnamen Basis, Business, Verbund und ihr Leistungsumfang stammen aus dem Entwurf; bitte bestätigen oder streichen.
4. Rechtstextangaben (Anbieter, Anschrift, Verantwortliche).
5. Review-Regel: Entscheidung liegt vor. Migration ist vorbereitet, aber NICHT auf Production angewendet (Anleitung unten).
6. Branch-Schutz auf `main` muss in den GitHub-Repo-Einstellungen aktiviert werden (PR nötig, Check „Lint, test, and build“).

## Größere Umbauten (nur Vorschlag)

| Vorschlag | Aufwand | Nutzen (Hypothese) |
|---|---|---|
| Eigene statische Profil-URLs pro Anbieter (45 in der Sitemap), dann Schema nur mit echten Daten | hoch | Auffindbarkeit einzelner Anbieter über Suchmaschinen |
| Anbietersuche direkt in der Header-Suche | mittel | kürzerer Weg für Bewerter |
| Code-Splitting zur Senkung des mobilen LCP | mittel | schnellere Ladezeit auf langsamen Netzen |
| Funktionierender Kontakt- und Claim-Weg (Backend, Moderation) | hoch | schließt die Unternehmens-Persona ab |
| Claim-Ablauf mit Tabelle `profile_claims` (Nutzer, Unternehmen, Name, Funktion, Firmen-E-Mail, Status), RLS „nur eigene lesen und anlegen“, Formular mit Anbieterauswahl, Prüfung durch dich im Supabase-Dashboard oder einer kleinen Admin-Funktion, E-Mail-Benachrichtigung | mittel (Migration, Formular, Tests, Datenschutztext; 1–2 Tage) | Unternehmen-Persona kommt bis zum Antrag; braucht deine Freigabe der Tabelle und des Datenschutztextes |

## Umgesetzt (Merges auf `main`)

| Branch | Merge |
|---|---|
| `feature/ux-copy-consistency` | `c987da7` |
| `feature/login-return-path` | `20e099d` |
| `feature/home-discovery` | `5345267` |
| `feature/header-search-fallback` | `04e4312` |
| `feature/tap-targets` | `7d2d907` |
| `feature/seo-titles-breadcrumbs` | `4f74e24` |
| `feature/anbieter-tap-targets` | `cd38404` |
| `feature/home-compact-tiles` | `1772a0d` |
| `feature/review-unique-edit` (Migration vorbereitet, nicht angewendet; Bewertungsformular bearbeitet vorhandene Bewertung, Bestätigung mit nächsten Schritten) | `b3ad100` |
| `feature/signup-errors` | `b7fc783` |
| `feature/pricing-claim` (Preise-Seite) | `06768be` |

Jeweils mit Tests (aktuell 57 Unit-Tests, 76 E2E-Tests), grüner CI und Production-Nachprüfung.

## Review-Regel: Migration freigeben

Datei: `supabase/migrations/20261205000000_review_unique_and_edit.sql`. Sie ist auf Production **nicht** angewendet. Das Bewertungsformular funktioniert ohne sie weiter (es fällt auf „neu anlegen“ zurück); mit ihr bearbeitet es die vorhandene Bewertung.

Inhalt: Unique `(user_id, company_id)`, UPDATE-Policy für eigene Bewertungen mit Status `pending` oder `published`, Trigger setzt eine geänderte Bewertung wieder auf `pending` (erneute Moderation), Funktion `my_review_for_company(uuid)` zum Lesen der eigenen Bewertung (nötig, weil `user_id` für die API-Rollen nicht lesbar ist). Abgelehnte und markierte Bewertungen bleiben für den Autor gesperrt.

Freigabe:
1. Vorab im Supabase-SQL-Editor (nur lesend, Ergebnis muss leer sein): `select user_id, company_id, count(*) from public.reviews group by user_id, company_id having count(*) > 1;`
2. Migration anwenden (`supabase db push` oder Dateiinhalt im SQL-Editor). Sie bricht selbst ab, wenn Dubletten existieren, und löscht nichts.
3. Rollback: siehe Kommentar am Dateianfang.

Getestet gegen eine lokale PostgreSQL-Instanz (PGlite) mit den Review-Migrationen: `web-static/tests/review-migration.test.js` (Dublette abgelehnt, Bearbeiten setzt auf `pending`, Status nicht schreibbar, fremde und abgelehnte nicht bearbeitbar, `public_reviews` ohne `user_id`).

## Echter Ablauf: Testumgebung

- Geprüft: Im Repo (`.env.example`, `vercel.json`, `supabase/config.toml`) gibt es keine Staging-Supabase-Instanz. Die Vercel-Einstellungen habe ich nicht gelesen; Previews sind per Login geschützt.
- Lokaler Supabase-Stack: Docker ist installiert, der Daemon läuft nicht, die Supabase-CLI fehlt. Nicht gestartet.
- Stattdessen: Datenbankregeln gegen PGlite (PostgreSQL in WebAssembly, neue Dev-Abhängigkeit `@electric-sql/pglite` nur in `web-static`) und Frontend-Abläufe mit Playwright gegen gemockte Supabase-Endpunkte (Registrierung, Login, Bewertung, Bearbeiten, gesperrte Bewertung). Es wurden keine Daten in Production geschrieben.
- Nicht abgedeckt: Moderation über die echte API und E-Mail-Versand der Bestätigung. Dafür wäre ein zweites Supabase-Projekt als Testinstanz nötig (Entscheidung bei dir).
