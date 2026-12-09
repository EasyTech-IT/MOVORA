# Phase 0/1: Launch-Readiness-Bericht

Stand: 2026-12-09, nach dem Merge der PRs #4 bis #9 auf `main` (`b084391`) und der Production-Migration. Die Abschnitte 1 und 2 beschreiben den tatsächlichen Stand nach diesen Schritten, die Abschnitte 3 bis 6 den Stand der Untersuchung.

## 1. Branches und Pull Requests

| PR | Branch | Inhalt | Tests |
| --- | --- | --- | --- |
| A | `fix/reviews-public-read-architecture` | Migration `20261204000000`: View `public_reviews` ohne `user_id`, Tabellenrecht auf `reviews` entzogen, `review_contribution` mit `for update`; Frontend liest die View | Moderations- und RLS-Specs auf `movora-test` 11 bestanden, 4 übersprungen; Lint, `tsc`, `pages:check`, 16 Node-Tests, Build, Profil-E2E 11 grün |
| B | `chore/web-static-security-headers` | `web-static/vercel.json` mit CSP und Security-Headern, Header-Test, README | Node-Tests 18/18; 11 Seiten im Browser ohne CSP-/Konsolenfehler (lokal mit denselben Headern) |
| C | `feat/web-static-404-favicon-manifest` | 404-Seite (noindex), Favicon, Icons, Manifest, Generator-Links | Node-Tests 19/19, Build ok, 404 im Browser geprüft, `static:e2e` 53 bestanden |
| D | `fix/web-static-content-consistency` | Texte zu Datenquellen, Karte, Linien-Einstieg und FAQ an den realen DELFI-Import angepasst, Regressionstest | Node-Tests 18/18, Build ok, `static:e2e` 53 bestanden |
| E | `docs/web-static-legal-drafts` | Datenschutz-Entwurf (Hosting, Bewertungen, Rechte), Impressum-Platzhalter, `docs/LEGAL_INPUTS_NEEDED.md` | Node-Tests 16/16, Build ok |
| Bericht | `docs/phase-0-1-launch-readiness` | dieses Dokument | nur Doku |

PR-Nummern: SEO = #4, A = #5, B = #6, C = #7, D = #8, E = #9, Bericht = #10.

Tatsächlicher Ablauf (2026-12-09):

1. #4 gemergt (`66262fd`), Production zeigt `noindex` auf Login, Konto, Passwort-Reset und UI-Kit, `robots.txt` sperrt nichts mehr.
2. Production-Migrationen angewendet (Abschnitt 2), danach #5 gemergt (`04a036b`). Die CI auf `main` ist seitdem grün.
3. #6 (`794f170`), #7 (`6b05ef4`), #8 und #9 (`b084391`) gemergt, jeweils nach Update mit `main` und grüner CI. Bei #7 wurden die Konflikte in `account.html`, `login.html` und `reset-password.html` so gelöst, dass Icon-/Manifest-Links und die `noindex`-Zeile erhalten bleiben.
4. Zwischenfall: Die CI von #6 bis #10 war rot, weil die E2E-Tests gegen das gemeinsame Testprojekt `movora-test` laufen, auf dem die Migration aus A schon lag. Die Testversion auf `main` fügte Bewertungen mit `return=representation` ein (liefert `user_id`), das ergab 403. Mit dem Merge von #5 (angepasster Test) behoben.
5. Hinweis zu B: Auf Vercel-Previews kann die CSP das Vercel-Kommentarskript (`vercel.live`) blockieren. Das betrifft nur Previews.

## 2. Produktionsschema und Migrationen

Methode: Die Migrationshistorie (`supabase_migrations.schema_migrations`) und Rechte wurden mit der Supabase CLI (`db query --remote`, zunächst `--read-only`) gelesen. Keine Daten wurden verändert oder gelöscht.

Stand vorher: Production hatte 14 Migrationen bis `20261203040000`. Es fehlten `20261203050000`, `20261203060000` und `20261204000000`. Die Tabelle `reviews` hatte 0 Zeilen, RLS war aktiv, API-Rollen hatten keine Tabellenrechte. Die Funktionen `current_admin_role`, `write_audit_entry`, `review_contribution`, `moderate_review` und `list_pending_reviews` waren vorhanden, damit waren alle Voraussetzungen erfüllt.

Angewendet (je einzeln, in dieser Reihenfolge, danach in `schema_migrations` eingetragen):

| Migration | Wirkung |
| --- | --- |
| `20261203050000_reviews_api_grants` | Tabellenrechte für `reviews` (Insert/Update nur auf Spalten ohne Status) |
| `20261203060000_audit_log_read_grant` | Select auf `audit_log` für `authenticated` (Policy begrenzt auf Admins) |
| `20261204000000_reviews_public_view` | View `public_reviews` ohne `user_id`, Spaltenrechte statt Tabellen-Select, `review_contribution` mit `for update` |

Prüfung nach der Migration (Production):

- `public_reviews` für anon: 200, `user_id` existiert nicht (42703). `reviews`, `audit_log`, `review_replies` für anon: 401 (permission denied).
- `authenticated`: kein Select auf `reviews.user_id`; Insert auf `user_id` erlaubt (RLS-Check), kein Insert und Update auf `status`.
- Die Policy `Review replies are viewable by everyone` (`using (true)`) bleibt unverändert. `anon` hat kein Tabellenrecht auf `review_replies`, `authenticated` ebenfalls nicht (dort wurde nichts vergeben).

Offen: Ein End-to-End-Test mit echtem Production-Konto (Review schreiben, moderieren) wurde nicht durchgeführt, um keine Nutzerdaten anzulegen.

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
| PRs #4 bis #9 mergen | Erledigt (siehe Abschnitt 1) | | Erteilt |
| Production-Migrationen `20261203050000` bis `20261204000000` | Erledigt (siehe Abschnitt 2) | | Erteilt |
| Schema-Abgleich Production | Migrationshistorie gelesen; ein vollständiger Schema-Diff (Funktionen, Trigger, Policies) steht noch aus | Historie belegt keine manuellen Abweichungen | Nein (lesend) |
| GitHub Pages | Abschalten | Veraltete Darstellung, doppelte Domain | Ja |
| Architektur | Option A, Zahlung separat | Geringstes Risiko | Ja |
| Rechtstexte | Juristisch prüfen, Angaben aus `LEGAL_INPUTS_NEEDED.md` liefern | Pflicht vor Start | Ja (Inhalte) |
| SMTP und E-Mail-Dienst | Eigene Absenderdomain, SPF/DKIM/DMARC, transaktional getrennt von Marketing | Zustellbarkeit | Ja |
| Marketing-E-Mails | Nur mit Double-Opt-in | Einwilligung | Ja |
| Vercel-Header live prüfen | Erledigt: CSP, HSTS, `X-Frame-Options`, `nosniff`, Referrer- und Permissions-Policy sind auf Production aktiv | | Nein |
| `.gitattributes` und `.taste-skill/` ignorieren | Kleiner Hygiene-PR | Verhindert CRLF-Fehler | Ja (Commit) |

## 8. Offene Risiken

1. Rechtstexte unvollständig (Platzhalter, siehe `docs/LEGAL_INPUTS_NEEDED.md`), Start nicht zulässig.
2. Kein Monitoring, kein Production-Login-Test mit echtem Konto, Bewertungen nicht mit einem echten Konto auf Production getestet (0 Bewertungen vorhanden).
3. Zahlung nicht produktiv.
4. GitHub Pages weiterhin aktiv.
5. Policy `Review replies are viewable by everyone` ist `using (true)`; wirksam geschützt nur durch fehlende Tabellenrechte. Bei einer späteren Vergabe von `select` auf `review_replies` muss eine View ohne `user_id` genutzt werden.
