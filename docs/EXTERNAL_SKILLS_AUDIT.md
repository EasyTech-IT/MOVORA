# Externe Skills und Audit (nur Analyse)

Stand: Live-Prüfung von `https://movora-lilac.vercel.app` (46 Sitemap-URLs). Es wurde nichts an Production geändert.

## Übernommene Skills (unter `.github/skills/`)

| Quelle | Commit | Lizenz | Übernommen |
| --- | --- | --- | --- |
| Jakeschincariol/founder-skill | `fd9385b` | MIT | alle 11 `founder-*` Skills |
| coreyhaines31/marketingskills | `e3c5fbb` | MIT | `seo-audit`, `schema`, `cro`, `copywriting`, `site-architecture`, `emails`, `product-marketing` |
| ChromeDevTools/chrome-devtools-mcp | `fa590dc` | Apache-2.0 | `cdt-a11y-debugging`, `cdt-debug-optimize-lcp`, `cdt-troubleshooting` |

Geprüft: nur Markdown, JSON-Beispiele und vier Python-Skripte (`compile.py`, `panel.py`, `unit_economics.py`, `van_westendorp.py`). Die Skripte nutzen nur die Standardbibliothek und lesen und schreiben lokale Dateien (kein Netzwerk, kein `subprocess`). `evals/` wurde nicht übernommen. Der MCP-Server von chrome-devtools-mcp wurde nicht installiert.

Regeln für die Anwendung in MOVORA:
- Die Projektregeln haben Vorrang (keine erfundenen Daten, keine Fake-Bewertungen, keine Marketing-E-Mails ohne Einwilligung).
- `founder-consumer` simuliert Käufer. Die Ergebnisse sind Hypothesen und dürfen nie als Nutzerzahlen oder Bewertungen erscheinen.
- `founder-cfo` und `founder-pricing` brauchen echte Eingaben des Betreibers. Ohne diese bleibt das Ergebnis "Incomplete".

## Befunde Website (gemessen)

| # | Befund | Evidenz | Priorität |
| --- | --- | --- | --- |
| 1 | Kein `canonical` auf allen 46 URLs | HTML aller Sitemap-URLs | P1 |
| 2 | Kein Open Graph (`og:title`, `og:image`) auf allen 46 URLs | wie oben | P1 |
| 3 | Kein JSON-LD (Organization, WebSite, BreadcrumbList) | wie oben | P2 |
| 4 | Profilseiten (`anbieter/profil/`, `linien/profil/`, `fahrzeuge/profil/`) sind je eine URL mit `?slug=`. Einzelne Anbieter sind damit nicht indexierbar | Sitemap und Profil-URL | P2 |
| 5 | Meta-Beschreibungen teils sehr kurz: `/impressum/` 21, `/datenschutz/` 31, `/agb/` 43 Zeichen | gemessen | P3 |
| 6 | Hashed Assets mit `Cache-Control: public, max-age=0, must-revalidate` statt `immutable` | `curl -I` auf `/assets/...` | P2 |
| 7 | Bundle moderat: JS 86 KB gz, CSS 45 KB gz (gemeinsam für alle Seiten) | `curl --compressed` | Info |
| 8 | Jede Seite hat genau ein `<h1>`, Titel 12 bis 42 Zeichen, lang="de" | gemessen | in Ordnung |

Nicht gemessen (braucht Browser mit DevTools): LCP, CLS, INP, Kontrast, Fokusreihenfolge, Speicherlecks. Dafür wäre der MCP-Server `chrome-devtools-mcp` nach Freigabe geeignet.

## Texte und Conversion (Einschätzung nach `copywriting` und `cro`)

- Es gibt ehrliche Leerzustände ("Ohne Bewertungen zeigt MOVORA keinen Community-Wert"). Das ist ein Vertrauensvorteil und sollte in der Kommunikation betont werden.
- Es gibt noch keinen echten Nachweis (Bewertungen, Nutzerzahlen). Kein Social Proof erfinden. Stattdessen Methodik und Datenquellen (`/score/methodik/`, `/score/datenquellen/`) prominent verlinken.
- Es gibt kein Newsletter-Formular und kein Analytics. Beides erst mit Einwilligung, Double-Opt-in und Datenschutztext einführen.

## Strategie (Einschätzung nach `founder-*`)

- Positionierung: transparente, nachvollziehbare Mobilitätsqualität statt Rankings ohne Datenbasis.
- Voraussetzung für Launch: echte Daten (GTFS/Mobilithek), echte Bewertungen, Rechtstexte (siehe `docs/LEGAL_INPUTS_NEEDED.md`).
- Zahlen für Preise und Wirtschaftlichkeit fehlen. `founder-cfo` und `founder-pricing` erst mit echten Annahmen des Betreibers ausführen.

## Empfohlene nächste PRs (nach Freigabe)

1. SEO: `canonical`, Open Graph und `og:image` im Generator (`web-static/scripts/generate-pages.mjs`) und in den handgeschriebenen Seiten, JSON-LD für Organization und WebSite, Tests dazu. Aufwand: klein bis mittel.
2. `vercel.json`: `Cache-Control: public, max-age=31536000, immutable` für `/assets/*`. Aufwand: klein.
3. Indexierbare Anbieterseiten (statische Pfade je Anbieter) erst, wenn echte Anbieterdaten importiert sind. Aufwand: mittel bis groß.
4. Messung mit Chrome DevTools (LCP, A11y) nach Freigabe zur Installation des MCP-Servers.
