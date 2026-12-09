# Phase 0/1: Launch-Readiness-Bericht

Stand: Basis `origin/main` (`0bb4858`). Alle Angaben stammen aus Tests und lesenden Abfragen. Production wurde nicht verändert.

## 1. Branches und Pull Requests

Die PRs wurden danach vom Betreiber erstellt (siehe Nummern unten); nichts wurde gemergt.

| PR | Branch | Inhalt | Tests |
| --- | --- | --- | --- |
| A | `fix/reviews-public-read-architecture` | Migration `20261204000000`: View `public_reviews` ohne `user_id`, Tabellenrecht auf `reviews` entzogen, `review_contribution` mit `for update`; Frontend liest die View | Moderations- und RLS-Specs auf `movora-test` 11 bestanden, 4 übersprungen; Lint, `tsc`, `pages:check`, 16 Node-Tests, Build, Profil-E2E 11 grün |
| B | `chore/web-static-security-headers` | `web-static/vercel.json` mit CSP und Security-Headern, Header-Test, README | Node-Tests 18/18; 11 Seiten im Browser ohne CSP-/Konsolenfehler (lokal mit denselben Headern) |
| C | `feat/web-static-404-favicon-manifest` | 404-Seite (noindex), Favicon, Icons, Manifest, Generator-Links | Node-Tests 19/19, Build ok, 404 im Browser geprüft, `static:e2e` 53 bestanden |
| D | `fix/web-static-content-consistency` | Texte zu Datenquellen, Karte, Linien-Einstieg und FAQ an den realen DELFI-Import angepasst, Regressionstest | Node-Tests 18/18, Build ok, `static:e2e` 53 bestanden |
| E | `docs/web-static-legal-drafts` | Datenschutz-Entwurf (Hosting, Bewertungen, Rechte), Impressum-Platzhalter, `docs/LEGAL_INPUTS_NEEDED.md` | Node-Tests 16/16, Build ok |
| Bericht | `docs/phase-0-1-launch-readiness` | dieses Dokument | nur Doku |

PR-Nummern: A = #5, B = #6, C = #7, D = #8, E = #9, Bericht = #10; #4 ist die SEO-Korrektur und blieb unberührt.

Ergebnis des PR-Audits (Stand 2026-12-09):

- Die CI von #5 ist grün. Die Jobs von #6, #7, #8 und #9 sind rot, bei #10 war der Lauf zum Prüfzeitpunkt noch nicht abgeschlossen. Der einzige Fehler ist `tests/e2e/moderation.spec.ts` ("Rollen gehören ausschließlich den Testkonten"): `createReview` bekommt 403. Ursache: Die E2E-Tests laufen gegen das gemeinsame Testprojekt `movora-test`, dort ist die Migration aus PR A bereits angewendet (`user_id` nicht mehr lesbar). Die Test-Version auf `main` fügt Bewertungen mit `return=representation` ein, was alle Spalten inkl. `user_id` zurückgibt. Betroffen ist jeder Branch ohne die Testanpassung aus PR A, auch `main`. Es ist kein Fehler der Änderungen in B bis E.
- Lösung: PR A zuerst mergen. Danach die übrigen Branches mit `main` aktualisieren und die CI erneut laufen lassen.
- Konflikt: #7 (C) kollidiert mit #4 in `web-static/account.html`, `login.html` und `reset-password.html` (Head-Block: Icon-Links gegen `noindex`-Zeile). Auflösung: beide behalten. Wurde in einer Simulation geprüft: alle sieben PRs nacheinander (#4, #5, #6, #7 mit Auflösung, #8, #9, #10) ergeben 24/24 Node-Tests, erfolgreichen Build, 53 E2E-Tests und keinen Diff beim erneuten Generieren der Seiten.
- Empfohlene Reihenfolge: #4, #5 (A), #6 (B), #7 (C, vorher `main` einmergen und die drei Dateien auflösen), #8 (D), #9 (E), #10. Nach jedem Merge die offenen Branches aktualisieren und die CI abwarten.
- Hinweis zu A: Mit dem Merge wird das Frontend ausgeliefert, das `public_reviews` liest. Production hat die View noch nicht. Die Migration sollte deshalb unmittelbar nach dem Merge angewendet werden, und zwar nach `20261203010000` bis `20261203060000`, die Production nach den Anon-Abfragen nicht vollständig hat.
- Hinweis zu E: Der Datenschutztext sagt, Bewertungen seien ohne Konto-Kennung öffentlich sichtbar. Das stimmt in Production erst nach der Migration aus A. E daher erst nach A live nehmen.
- Hinweis zu B: Auf Vercel-Previews kann die CSP das Vercel-Kommentarskript (`vercel.live`) blockieren. Das betrifft nur Previews, nicht die Website.

## 2. Produktionsschema (nur lesend, anonymer Schlüssel)

Methode: HTTP-Abfragen mit dem öffentlichen Publishable Key aus dem Live-Bundle. Kein Datenbankzugriff, daher keine Migrationsliste aus `schema_migrations`. Anon-Sicht belegt nur Existenz und Rechte.

| Objekt | Production (anon) | Folgerung |
| --- | --- | --- |
| `companies`, `routes`, `stops`, `data_sources`, `source_records`, `transport_modes` | 200 | Migrationen bis `20261125050000` wirken angewendet |
| RPC `route_geometry` | liefert Haltestellenfolge | `20261125040000` angewendet |
| `user_roles`, `audit_log`, `contributions`, `departure_observations`, `review_replies` | 401 für anon | kein anon-Recht (erwartet) |
| `reviews` | 42501 permission denied | `20261203050000` (SELECT-Grant) **nicht** angewendet; Anbieterprofil zeigt Fehler beim Laden der Bewertungen |
| `public_reviews` | 404 | `20261204000000` **nicht** angewendet |
| RPC `suspend_unverified_punctuality` | nicht gefunden | `20261203040000` nicht angewendet oder nicht exponiert |
| RPC `list_pending_reviews` | 401 | Funktion vorhanden, anon ohne Recht |

Nicht belegbar ohne Zugriff: ob `20261203010000` bis `20261203060000` einzeln angewendet sind, Policies im Detail, Trigger. Voraussetzung für die Production-Migration: Abgleich über `supabase db diff` oder `list_migrations` mit Freigabe.

## 3. GitHub Pages

- Aktiv unter `https://easytech-it.github.io/MOVORA/` (HTTP 200). Jekyll rendert nur die README (Tech-Stack-Tabelle). Das Frontend ist dort nicht deployed.
- Kein Secret-Muster im ausgelieferten HTML gefunden. Die API-Abfrage ohne Login liefert 404, Einstellungen sind ohne Zugang nicht lesbar.
- Risiko: veraltete Außendarstellung (nennt nur Next.js), konkurriert mit der Production-URL.
- Empfehlung: abschalten oder auf die Production-URL verweisen lassen. Nicht geändert, Freigabe nötig.

## 4. Repo-Hygiene

- `.taste-skill/` ist nicht in `.gitignore` (nur lokal, untracked). Ignore-Regel empfohlen.
- Der Haupt-Arbeitsordner liegt in Proton Drive mit `autocrlf=true`. Das verursachte den CRLF-Fehler im Test `generated pages match their content source`. Empfehlung: `.gitattributes` mit `* text=auto eol=lf` oder Arbeit außerhalb von Proton Drive.
- Kommentare in älteren Migrationen nennen teilweise "NICHT angewendet". Nach Production-Abgleich aktualisieren.
- Offene Branches: `feature/ai-skills`, `feature/web-mvp-verification`, `feature/web-static-robots-sitemap` (Letzterer durch PR #3 erledigt, löschbar).
- `npm audit --omit=dev`: 0 Schwachstellen.
- Uncommittet im Hauptordner und absichtlich nicht in PRs: `docs/PROJECT_STATUS.md`, `docs/SECURITY_ADMIN_AUDIT.md`, `.github/skills/make-interfaces-feel-better/`.

## 5. Architekturentscheidung: `web-static` vs. Next.js

Ist: Production liefert nur `web-static/` (Vite, Multi-Page, Supabase im Browser). `app/` (Next.js) läuft in Production nicht. Dort liegen Stripe-Webhook, `auth/confirm`, Next-Admin, `anbieter/[slug]`, `sitemap.ts`, `robots.ts`.

| Option | Vorteile | Nachteile |
| --- | --- | --- |
| A: `web-static` beibehalten, serverseitiges nur per Supabase (RLS, RPC, Edge Functions) | Läuft, getestet, schnell, kein Server | Keine Zahlung/Webhooks, Anbieterprofile nur als `?slug=`, SEO pro Anbieter schwach |
| B: Auf Next.js migrieren | Eigene URLs pro Anbieter, SSR, Webhooks | Große Umschreibung, Risiko, Design und Tests neu |
| C: Hybrid (statisch + Next/Edge nur für Zahlung und SEO-Seiten) | Schrittweise | Zwei Deployments, höhere Komplexität |

Empfehlung: **A jetzt** für den Web-MVP, Zahlungen und Webhooks als Supabase Edge Functions oder separates kleines Next-Projekt nach Freigabe, `app/` nicht löschen. Anbieter-Profilseiten pro Slug später per Generator oder Edge-Rendering prüfen (Option C). Keine Migration wurde durchgeführt.

## 6. Funktionsstatus

- Nachweislich (Tests oder Live-Abfrage): statische Seiten, Katalog-Lesezugriff, Linienprofil mit Verlauf, Haltestellenseite, SEO-Dateien, Moderations- und RLS-Verhalten **auf `movora-test`**.
- Nur teilweise geprüft: Login in Production (kein Test mit echtem Konto), Auth-E-Mails (SMTP unbekannt).
- Nicht vorhanden: Benachrichtigungen, Newsletter, Einwilligungsverwaltung, Zahlungen in Production, Monitoring/Logging.

## 7. Entscheidungsliste

| Entscheidung | Empfehlung | Warum | Freigabe nötig? |
| --- | --- | --- | --- |
| PR #4 und PR B bis E mergen | Reihenfolge: #4, #5 (A), #6, #7, #8, #9, #10; nach jedem Merge Branches aktualisieren | A zuerst wegen der Testdatenbank, #7 hat Konflikt mit #4 | Ja (Merge) |
| Migration `20261204000000` auf Production | Direkt nach Merge von A, vorher `20261203010000` bis `20261203060000` abgleichen und anwenden | Frontend liest dann `public_reviews`; ohne Vorgängermigrationen fehlen Schreibrechte | Ja (Production-Migration) |
| Schema-Abgleich Production | Mit Zugriff auf Migrationsliste durchführen | Anon-Sicht reicht nicht | Ja (Zugriff) |
| GitHub Pages | Abschalten | Veraltete Darstellung, doppelte Domain | Ja |
| Architektur | Option A, Zahlung separat | Geringstes Risiko | Ja |
| Rechtstexte | Juristisch prüfen, Angaben aus `LEGAL_INPUTS_NEEDED.md` liefern | Pflicht vor Start | Ja (Inhalte) |
| SMTP und E-Mail-Dienst | Eigene Absenderdomain, SPF/DKIM/DMARC, transaktional getrennt von Marketing | Zustellbarkeit | Ja |
| Marketing-E-Mails | Nur mit Double-Opt-in | Einwilligung | Ja |
| Vercel-Header live prüfen | Nach Merge von PR B auf Production-Preview testen | Preview ist geschützt | Nein |
| `.gitattributes` und `.taste-skill/` ignorieren | Kleiner Hygiene-PR | Verhindert CRLF-Fehler | Ja (Commit) |

## 8. Offene Risiken

1. Production-Bewertungen auf Anbieterprofilen fehlerhaft, solange `reviews` nicht lesbar ist.
2. Production-Migrationsstand unvollständig belegt.
3. Rechtstexte unvollständig, Start nicht zulässig.
4. Kein Monitoring, kein Production-Login-Test.
5. Zahlung nicht produktiv.
