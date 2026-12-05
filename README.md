# MOVORA

Mobilitätsplattform auf Basis von Next.js, Supabase, shadcn/ui und MapLibre.

## Tech-Stack

| Bereich | Technologie |
|---|---|
| Web-App | Next.js (App Router, React 19, TypeScript) |
| Datenbank & Auth | Supabase (PostgreSQL, Supabase Auth, SSR via `@supabase/ssr`) |
| UI | shadcn/ui + Tailwind CSS (Komponenten in `components/ui`) |
| Karten | MapLibre GL JS (vorbereitet: `components/map.tsx`) |
| Icons | lucide-react |

Alle verwendeten Open-Source-Komponenten, Lizenzen und offene Integrationen: [docs/OPEN_SOURCE_COMPONENTS.md](./docs/OPEN_SOURCE_COMPONENTS.md)

## Einrichtung

1. Abhängigkeiten installieren:

   ```bash
   npm install
   ```

2. Supabase-Projekt anlegen unter https://database.new und Zugangsdaten eintragen:

   ```bash
   cp .env.example .env.local
   ```

   In `.env.local` eintragen (aus Supabase: Project Settings → API):

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```

3. Entwicklungsserver starten:

   ```bash
   npm run dev
   ```

   App läuft unter http://localhost:3000

## Bereits enthaltene Funktionen

- Registrierung, Login, Passwort vergessen/ändern, E-Mail-Bestätigung (`app/auth`)
- Geschützter Bereich (`app/protected`)
- Cookie-basierte serverseitige Authentifizierung (`proxy.ts`, `lib/supabase`)
- Dark Mode (next-themes)
- UI-Basiskomponenten: Button, Card, Input, Label, Checkbox, Badge, Dropdown, Dialog, Table, Tabs, Select

## Skripte

| Befehl | Beschreibung |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run build` | Produktions-Build |
| `npm start` | Produktionsserver |
| `npm run lint` | Linting |

## Statische Weboberfläche

Eine eigenständige HTML/CSS/JavaScript-Oberfläche mit Bootstrap liegt unter `web-static/`.
Sie verwendet lokal gebündelte Schriften und greift mit dem öffentlichen Supabase-Publishable-Key
auf den Katalog und Supabase Auth zu. Start und Prüfung:

```bash
npm run static:dev
npm run static:test
npm run static:build
```

Der statische Build liegt danach in `web-static/dist/`. Die Next.js-Anwendung bleibt vorerst
erhalten: geschützte Admin-Funktionen und serverseitige Aktionen sind nicht durch statische
Clientseiten ersetzt.

Der Katalog benötigt das Schema aus
[`supabase/migrations/20260302000000_movora_core_schema.sql`](./supabase/migrations/20260302000000_movora_core_schema.sql).
Die Migrationen müssen auf dem jeweils verwendeten Supabase-Projekt angewendet werden. Es werden
bewusst keine Anbieter, Datenquellen oder Scores als Beispielwerte eingespielt; die
Scoring-Methodik bleibt offen, bis sie fachlich freigegeben ist.

Der Admin-Zugriff liest Rollen aus `user_roles`. Der Lesezugriff für angemeldete Nutzer wird durch
Row Level Security begrenzt; anonyme Nutzer haben keinen Zugriff. Admin-Rollen werden nicht
automatisch vergeben.

Die aktuelle, nachweisbasierte Projektübersicht und die priorisierten nächsten Schritte stehen in
[docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md).
