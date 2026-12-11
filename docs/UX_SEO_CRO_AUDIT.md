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
| Kleine Tap-Ziele `/anbieter/` mobil / Desktop | 36 / 35 | 29 / 28 |
| Kleine Tap-Ziele `/bewertungen/schreiben/` mobil / Desktop | 29 / 30 | 1 / 2 |
| Kleine Tap-Ziele übrige Seiten | 6–11 | 0 (Ausnahmen: `/beitragen/` 0/1, `/ueber-uns/kontakt/` 1/1, `/unternehmen/profil-beanspruchen/` 1/1) |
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

### Mittel (offen)

9. `/anbieter/` hat weiterhin 29 / 28 kleine Tap-Ziele mobil / Desktop (Beobachtung; vermutlich Elemente der Verzeichnisliste und Filter). Nächster Schritt: Detail mit `ux-table.mjs … small /anbieter/` auswerten und gezielt beheben.
10. Profilseiten mit `?slug=` teilen Description und Canonical der Vorlage (Beobachtung). Echte Einzel-URLs wären der Hebel, siehe Vorschläge.

### Niedrig (offen)

11. Nach dem Absenden einer Bewertung nur ein Statustext, kein nächster Schritt.
12. Registrierungsfehler generisch.
13. Nach Registrierung mit E-Mail-Bestätigung geht `weiter` verloren (`emailRedirectTo` bleibt `account.html`).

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
2. Wie sollen Unternehmen ihr Profil beanspruchen (Prozess, Prüfung, wohin gehen die Daten)? Formulare sind Vorschau ohne Versand.
3. Preise oder Pakete für `/unternehmen/preise/`: nur du kannst sie nennen.
4. Rechtstextangaben (Anbieter, Anschrift, Verantwortliche).
5. Gilt „ein Review pro Nutzer und Anbieter“? In den Migrationen nicht gefunden.
6. Branch-Schutz auf `main` muss in den GitHub-Repo-Einstellungen aktiviert werden (PR nötig, Check „Lint, test, and build“).

## Größere Umbauten (nur Vorschlag)

| Vorschlag | Aufwand | Nutzen (Hypothese) |
|---|---|---|
| Eigene statische Profil-URLs pro Anbieter (45 in der Sitemap), dann Schema nur mit echten Daten | hoch | Auffindbarkeit einzelner Anbieter über Suchmaschinen |
| Anbietersuche direkt in der Header-Suche | mittel | kürzerer Weg für Bewerter |
| Code-Splitting zur Senkung des mobilen LCP | mittel | schnellere Ladezeit auf langsamen Netzen |
| Funktionierender Kontakt- und Claim-Weg (Backend, Moderation) | hoch | schließt die Unternehmens-Persona ab |
| Nächste-Schritte-Seite nach der Bewertung („Zurück zum Anbieter“) | niedrig | mehr Folgeaktionen |

## Umgesetzt (Merges auf `main`)

| Branch | Merge |
|---|---|
| `feature/ux-copy-consistency` | `c987da7` |
| `feature/login-return-path` | `20e099d` |
| `feature/home-discovery` | `5345267` |
| `feature/header-search-fallback` | `04e4312` |
| `feature/tap-targets` | `7d2d907` |
| `feature/seo-titles-breadcrumbs` | `4f74e24` |

Jeweils mit Tests (43 Unit-Tests, 68 E2E-Tests), grüner CI und Production-Nachprüfung.
