# MOVORA – Open-Source-Komponenten

Dieses Dokument listet alle verwendeten Open-Source-Projekte, deren Lizenzen, Herkunft und Integrationsstatus.

## Integrierte Repositories und Bibliotheken

| Komponente | Herkunft | Lizenz | Status | Integrierte Funktionen |
|---|---|---|---|---|
| Supabase Next.js Starter (`with-supabase`) | [vercel/next.js examples](https://github.com/vercel/next.js/tree/canary/examples/with-supabase) (offizielles Supabase-Template) | MIT | ✅ Integriert | Next.js (App Router), Supabase-Anbindung (`@supabase/ssr`, `@supabase/supabase-js`), kompletter Auth-Flow (Login, Registrierung, Passwort vergessen/ändern, E-Mail-Bestätigung), geschützte Routen (`app/protected`), Cookie-basierte SSR-Authentifizierung (`proxy.ts`, `lib/supabase`), Tailwind CSS, Dark Mode (`next-themes`) |
| shadcn/ui | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT | ✅ Integriert | Komponenten in `components/ui`: badge, button, card, checkbox, dropdown-menu, input, label, dialog, table, tabs, select. Weitere Komponenten bei Bedarf: `npx shadcn@latest add <name>` |
| MapLibre GL JS | [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js) | BSD-3-Clause | 🟡 Vorbereitet | `maplibre-gl` als Dependency installiert, wiederverwendbare Kartenkomponente unter `components/map.tsx`. Noch nicht in Seiten eingebunden. |
| Tailwind CSS | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) | MIT | ✅ Integriert | Design-/Utility-System, Basis für shadcn/ui |
| Bootstrap 5 | [twbs/bootstrap](https://github.com/twbs/bootstrap) | MIT | 🟡 Integriert in `web-static/` | Responsives Raster, Formulare und Navigation; MOVORA-Komponenten und -Tokens bleiben eigenständig |
| Vite | [vitejs/vite](https://github.com/vitejs/vite) | MIT | 🟡 Integriert in `web-static/` | Lokaler Entwicklungsserver und Build für statische HTML-, CSS- und JavaScript-Dateien |
| Inter (Fontsource) | [fontsource/font-files](https://github.com/fontsource/font-files) | OFL-1.1 | 🟡 Integriert in `web-static/` | Lokal gebündelte variable Schrift für Fließtext und Überschriften, inklusive Kursivschnitt |
| Montserrat (Fontsource) | [fontsource/font-files](https://github.com/fontsource/font-files) | OFL-1.1 | 🟡 UI-Kit-Entwurf in `web-static/` | Lokal gebündelte variable Schrift, ausschließlich für die UI-Kit-Vorschau; keine externe Font-Anfrage |
| Spline Sans Mono (Fontsource) | [fontsource/font-files](https://github.com/fontsource/font-files) | OFL-1.1 | 🟡 Integriert in `web-static/` | Lokal gebündelter Regular-Schnitt für technische Beschriftungen |
| Radix UI | [radix-ui/primitives](https://github.com/radix-ui/primitives) | MIT | ✅ Integriert (via shadcn/ui) | Barrierefreie Primitives für Dialog, Dropdown, Tabs, Select, Checkbox, Label |
| lucide-react | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | ISC | ✅ Integriert | Icon-Bibliothek; drei SVG-Icons auch auf der statischen Startseite, Lizenzhinweis in `web-static/public/lucide-license.txt` |

## Noch offene Integrationen

| Komponente | Herkunft | Lizenz | Geplanter Einsatz |
|---|---|---|---|
| Next.js SaaS Starter (nur Konzepte/Stripe-Logik) | [nextjs/saas-starter](https://github.com/nextjs/saas-starter) | MIT | Stripe Checkout, Abos, Kundenportal, Rollen/Teams. **Nicht kopieren** – verwendet Drizzle statt Supabase; nur Stripe-Muster übernehmen und an Supabase anpassen. |
| MobilityData GTFS Validator | [MobilityData/gtfs-validator](https://github.com/MobilityData/gtfs-validator) | Apache-2.0 | Validierung von GTFS-Schedule-Feeds, sobald MOVORA Mobilitätsdaten verarbeitet. Java-Tool, Einsatz als CLI/CI-Schritt. Für GTFS-Realtime, GBFS und Geodaten gelten eigene Validatoren bzw. Schemas (siehe Skill `mobility-data-engineering`). |
| Ionic Capacitor Starters | [ionic-team/capacitor-starters](https://github.com/ionic-team/capacitor-starters) | MIT | Android-App-Grundgerüst, sobald die Web-Basis stabil ist. Noch nicht integriert. Rollenregeln: [movora-mobile](../.github/agents/movora-mobile.agent.md), Skill [android-mobile-capacitor](../.github/skills/android-mobile-capacitor/SKILL.md). |
| Playwright | [microsoft/playwright](https://github.com/microsoft/playwright) | Apache-2.0 | End-to-End-Tests. |

## Technische Anpassungen

- Das Starter-Template wurde kontrolliert in das bestehende MOVORA-Repository integriert; die Git-Historie blieb erhalten.
- `components/map.tsx` wurde als MOVORA-eigene MapLibre-Wrapper-Komponente erstellt (Client Component, Demo-Style von [demotiles.maplibre.org](https://demotiles.maplibre.org)).
- Supabase-Zugangsdaten werden über `.env.local` konfiguriert (siehe `.env.example`); keine Secrets im Repository.
- `web-static/` ist eine separate statische Weboberfläche. Ihr Browser-Bundle erhält ausschließlich `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; Service-Role-Zugangsdaten bleiben serverseitig.
- Bootstrap, Vite und Fontsource-Pakete werden für `web-static/` mit exakt festgelegten Versionen und eigenem Lockfile installiert. Schriftdateien werden lokal gebündelt; keine Google-Fonts-Anfrage ist nötig.

## Wartungs- und Sicherheitshinweise

- `npm audit` zum Zeitpunkt der Integration: 0 bekannte Schwachstellen.
- `@supabase/ssr` und `@supabase/supabase-js` sind auf `latest` gepinnt → vor Produktivbetrieb auf feste Versionen festlegen.
- shadcn/ui-Komponenten werden in das Repo kopiert (kein npm-Paket) → Updates manuell über die shadcn-CLI.
- MapLibre-Styles/Tiles: Für den Produktivbetrieb eigenen Tile-Server oder Anbieter (z. B. MapTiler, OpenFreeMap) mit passender Lizenz wählen; OSM-Attribution beachten.

## KI-Skills und Projektregeln

Die Nutzung der Bausteine ist in Skills beschrieben: [docs/AI_SKILLS.md](./AI_SKILLS.md). Der Skill [open-source-integration](../.github/skills/open-source-integration/SKILL.md) legt fest, wie neue Repositories geprüft und hier eingetragen werden.

- [make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better), MIT, Revision `6d9f2f1df10e8ce2ae1708598a73b0506fb98794`: projektlokaler Design-Engineering-Skill; Lizenz liegt im Skill-Verzeichnis. Keine ausführbaren Skripte oder zusätzlichen Website-Abhängigkeiten.
- [aiblueprint/apex](https://github.com/Melvynx/aiblueprint/tree/main/agents-config/skills/apex): nicht integriert, da keine Repository-Lizenz erkennbar ist. Der allgemeine Implementierungsablauf überschneidet sich zudem mit bestehenden Projektregeln.
