# Performance- und Barrierefreiheits-Audit (Production)

Gemessen gegen `https://movora-lilac.vercel.app` am 10.12.2026, Stand `main` nach PR #11.

## Methode

- Werkzeug: `chrome-devtools-mcp` 1.16.0 wurde lokal außerhalb des Repos installiert (keine Änderung an `package.json`). Die Messungen laufen über `puppeteer-core` 26.1.0 (dieselbe CDP-Basis wie der MCP-Server) mit Chrome 158. Der MCP-Server selbst wurde nicht als Client eingebunden.
- Vorgehen nach den Skills `cdt-debug-optimize-lcp` (LCP-Element, Ladeverlauf, CLS-Quellen), `cdt-a11y-debugging` (Kontrast, Fokus, Tap-Ziele, Labels, Alt-Texte, Überschriften) und `cdt-troubleshooting`.
- Profile: **Mobil** 412x823, DPR 2,625, 4x CPU-Drosselung, 1,6 Mbit/s, 150 ms RTT. **Desktop** 1350x940 ohne Drosselung. Cache aus.
- Performance: je Seite und Profil dreimal gemessen, ausgewiesen ist der Median (Einzelwerte in Klammern). A11y: ein Lauf je Seite und Profil, Werte sind deterministisch.
- Seiten: `/`, `/anbieter/`, `/linien/`, `/fahrzeuge/`, `/anbieter/profil/?slug=demo`, `/impressum/`.
- Das Profil `?slug=demo` zeigt den Zustand „kein veröffentlichtes Profil gefunden“. Es gibt noch keine echten Anbieterprofile, ein Profil mit Daten wurde deshalb nicht gemessen.
- Grenzen: Der Kontrast wird für Text auf einfarbigem Hintergrund berechnet (Text auf Bildern ausgelassen). Die Tab-Reihenfolge wurde auf `/` und `/impressum/` einzeln durchlaufen. Die Messung ersetzt keinen Test mit Screenreader.

## Messwerte vorher

| Profil | Seite | LCP (Median, Einzelwerte) | LCP-Element | CLS (Median) | FCP | Requests | Übertragen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mobil | `/` | 4040 ms (5428/4040/3908) | IMG bahnhof-muenchen.webp | 0 | 1904 ms | 13 | 1064,6 KB |
| Desktop | `/` | 232 ms (196/232/248) | IMG bahnhof-muenchen.webp | 0,1307 | 232 ms | 13 | 1064,7 KB |
| mobil | `/anbieter/` | 2080 ms (1856/2192/2080) | IMG ui-kit-bahn-ki.webp | 0 | 1844 ms | 14 | 981 KB |
| Desktop | `/anbieter/` | 192 ms (192/220/192) | IMG ui-kit-bahn-ki.webp | 0,1141 | 192 ms | 14 | 980,8 KB |
| mobil | `/linien/` | 2868 ms (2952/2816/2868) | IMG regionalverkehr-ki.webp | 0,0209 | 1776 ms | 9 | 1022,6 KB |
| Desktop | `/linien/` | 176 ms (172/220/176) | IMG regionalverkehr-ki.webp | 0,3099 | 160 ms | 9 | 1022,4 KB |
| mobil | `/fahrzeuge/` | 2000 ms (2000/2032/1912) | IMG fernbus-ki.webp | 0 | 1632 ms | 8 | 866,3 KB |
| Desktop | `/fahrzeuge/` | 156 ms (264/148/156) | IMG fernbus-ki.webp | 0,1141 | 156 ms | 9 | 1001,9 KB |
| mobil | `/anbieter/profil/?slug=demo` | 2624 ms (2624/2568/3072) | H1 (Text) | 0,491 | 1836 ms | 13 | 930,7 KB |
| Desktop | `/anbieter/profil/?slug=demo` | 384 ms (388/376/384) | H1 (Text) | 0,4423 | 212 ms | 13 | 930,7 KB |
| mobil | `/impressum/` | 1236 ms (1200/1284/1236) | P (Text) | 0 | 1236 ms | 7 | 763,6 KB |
| Desktop | `/impressum/` | 140 ms (176/140/136) | H1 (Text) | 0,1141 | 140 ms | 7 | 763,5 KB |

TTFB liegt bei etwa 150 ms mobil (davon 150 ms simulierte RTT) und unter 12 ms am Desktop. JS ca. 90 KB, CSS ca. 50 KB, Schriften ca. 37 bis 50 KB (alle übertragen). Bilder sind mit 586 bis 868 KB der Hauptanteil jeder Seite. Konsolenfehler: keine. Fehlgeschlagene Requests: keine.

Hinweis zum CLS: Mobil ist der Wert auf mehreren Seiten 0, weil unter CPU-Drosselung der Header vor dem ersten Paint eingefügt wird. Am Desktop wird die Verschiebung sichtbar. Der Median hängt daher stark vom Timing ab, die Ursache (unten) ist auf beiden Profilen dieselbe.

## Befunde nach Schwere

### Hoch

**H1. Markenbilder sind um ein Vielfaches zu groß (alle Seiten).**
`brand/movora-wordmark.webp` hat 1474x228 px (218 KB) und wird mit 118x18 px im Header angezeigt. `brand/movora-primary.webp` hat 1510x378 px (369 KB), wird mit 240x60 px im Footer angezeigt und mit `loading=auto` sofort geladen, obwohl der Footer erst nach 1600 bis 20000 px erscheint. Zusammen sind das rund 590 KB auf jeder Seite, auf `/impressum/` mehr als drei Viertel der 764 KB. Sie konkurrieren auf der Mobilverbindung mit dem LCP-Bild.
Lösungsvorschlag: Auf doppelte Anzeigegröße verkleinerte WebP-Varianten verwenden (Wortmarke 480 px, Primärlogo 480 px Breite) und das Footer-Logo mit `loading="lazy"` laden. Die Originale bleiben unverändert im Repo.

**H2. LCP auf Mobil bis 4,0 s auf der Startseite.**
Das LCP-Element ist das Heldenbild `bahnhof-muenchen.webp` (1440x960, 281 KB), angezeigt mit 386x298 px. Der Verlauf: TTFB ca. 150 ms, Ressourcenstart ca. 275 ms, Download ca. 3,7 s. Ursache ist die Dateigröße des Bildes und die parallelen Logo-Downloads (H1). Das Bild trägt bereits `fetchpriority="high"` und ist nicht lazy. Auf `/linien/` (2,9 s) gilt dasselbe mit `regionalverkehr-ki.webp` (157 KB).
Lösungsvorschlag: Zusätzlich eine 800 px breite Variante mit `srcset` und `sizes` anbieten, sodass Mobilgeräte rund ein Drittel der Bytes laden. Zusammen mit H1 entfallen rund 500 KB konkurrierender Verkehr.

**H3. Layout-Verschiebung durch den per JS eingefügten Header (alle Seiten, Desktop 0,11 bis 0,31).**
`<div data-site-header>` ist im ausgelieferten HTML leer (`display: contents`, Höhe 0) und wird erst durch `shell.js` gefüllt. Der Inhalt springt danach um 145 bis 211 px nach unten. Gemessen: `main` verschiebt sich von y=0 auf 145 bis 147 px. Werte über 0,1 gelten als „verbesserungswürdig“, über 0,25 als „schlecht“ (`/linien/` Desktop: 0,31).
Lösungsvorschlag: Platz im leeren Container reservieren (`[data-site-header]:empty` mit der gemessenen Höhe je Breakpoint). Die langfristige Lösung ist, den Header beim Seitenbau statisch ins HTML zu schreiben.

**H4. Layout-Verschiebung auf Profilseiten (CLS 0,44 bis 0,49).**
`mountEntityPage()` leert den Container (`replaceChildren(breadcrumbs)`) und füllt ihn nach dem asynchronen Laden. Der Footer springt dabei zweimal (0,78 und 0,33 in einer Einzelmessung). Das gilt für alle Profilvorlagen (Anbieter, Linien, Haltestellen, Fahrzeuge).
Lösungsvorschlag: Dem Hauptcontainer der Profilseiten eine Mindesthöhe geben, damit der Footer unterhalb des Sichtbereichs bleibt, bis der Inhalt da ist.

### Mittel

**M1. Tap-Ziele unter 24 px.** Auf `/` sind drei Textlinks (`.text-link`: „Mobilitätsarten ansehen“, „Anbieter suchen“, „Mehr über Bewertungen“) 23 px hoch. WCAG 2.2 (2.5.8, AA) verlangt mindestens 24x24 px. Lösungsvorschlag: `min-height` für `.text-link`. Einfach.

**M2. Tap-Ziele unter 44 px.** Auf allen Seiten 7 bis 8 interaktive Elemente (Mobil auf `/` und `/anbieter/` 39 bis 41, vor allem die Anbieterlisten mit 25 px Höhe). Das ist kein AA-Verstoß, bleibt aber unter der empfohlenen Größe. Lösungsvorschlag: Zeilenhöhe der Listenlinks vergrößern. Aufwändiger, weil es das Layout betrifft. Nicht Teil der Fixes.

**M3. Die Startseite listet das gesamte Anbieterverzeichnis (ca. 40 Links in der Tab-Folge).** Tastaturnutzer müssen sie vor dem Footer durchlaufen. Lösungsvorschlag: Verzeichnis auf der Startseite kürzen oder einen Sprunglink anbieten. Eine Inhaltsentscheidung, nicht Teil der Fixes.

### Niedrig

**N1.** Der Header erscheint in der Tab-Reihenfolge erst nach Suche und Schnellzugriff (Topbar steht im DOM vor dem Hauptmenü). Logisch nachvollziehbar, aber ungewohnt.
**N2.** Der Skip-Link „Zum Inhalt“ ist vorhanden und funktioniert. Er überspringt aber nicht die Topbar-Suche (zweiter Tab-Stopp).
**N3.** Kein Preload für die Schrift „Montserrat Variable“, die als einzige sofort geladen wird. Das Risiko ist durch `font-display` bereits klein. Messbar kein CLS-Beitrag.

## Was geprüft wurde und in Ordnung ist

- **Kontrast:** 60 bis 276 geprüfte Textelemente je Seite, 0 Verstöße gegen WCAG AA (4,5:1 bzw. 3:1 bei großem Text).
- **Fokus:** Alle Tab-Stopps haben einen sichtbaren Fokusindikator (3-px-Outline oder Box-Shadow, die Suche über `:focus-within` am Feld). Keine Tastaturfalle. Der Skip-Link ist der erste Stopp.
- **Labels:** 0 unbeschriftete Formularfelder. 0 Links oder Buttons ohne zugänglichen Namen.
- **Bilder:** 0 `img` ohne `alt`. Dekorative Bilder haben `alt=""` (Wortmarke im Header, daneben steht der Link-Name per `aria-label`).
- **Überschriften:** Genau ein `<h1>` je Seite, keine übersprungenen Ebenen.
- **Struktur:** `lang="de"`, ein `<main>`, Viewport-Meta gesetzt, Landmarken vorhanden.
- **Fehler:** Keine Konsolenfehler und keine fehlgeschlagenen Requests auf allen gemessenen Seiten.

## Nicht gemessen

- Echte Anbieterprofile mit Daten (es gibt keine).
- Screenreader-Test, Zoom auf 400 %, Windows-Kontrastmodus, `prefers-reduced-motion` (nur im CSS vorhanden).
- Interaktions-Metriken (INP) und Felddaten. Es gibt kein Monitoring.
- Login- und Kontoseiten, Admin-Bereich, übrige Seiten der Sitemap.

## Messwerte nachher (Production, Commit `d744f10`)

Gleiche Methode, gleiche Profile, 3 Läufe, Median. Gemessen nach dem Production-Deploy des Fix-Branches `fix/perf-a11y-quick-wins`.

| Profil | Seite | LCP vorher → nachher | CLS vorher → nachher | Übertragen vorher → nachher |
| --- | --- | --- | --- | --- |
| mobil | `/` | 4040 → 2956 ms | 0 → 0 | 1064,6 → 312,9 KB |
| Desktop | `/` | 232 → 200 ms | 0,1307 → 0,0031 | 1064,7 → 267,9 KB |
| mobil | `/anbieter/` | 2080 → 1724 ms | 0 → 0,0069 | 981,0 → 373,0 KB |
| Desktop | `/anbieter/` | 192 → 200 ms | 0,1141 → 0,0029 | 980,8 → 351,1 KB |
| mobil | `/linien/` | 2868 → 2060 ms | 0,0209 → 0 | 1022,6 → 396,6 KB |
| Desktop | `/linien/` | 176 → 204 ms | 0,3099 → 0,154 (später 0,0011, siehe unten) | 1022,4 → 357,3 KB |
| mobil | `/fahrzeuge/` | 2000 → 1612 ms | 0 → 0 | 866,3 → 256,5 KB |
| Desktop | `/fahrzeuge/` | 156 → 184 ms | 0,1141 → 0,003 | 1001,9 → 230,9 KB |
| mobil | Profil (`?slug=demo`) | 2624 → 2596 ms | 0,491 → 0 | 930,7 → 337,8 KB |
| Desktop | Profil (`?slug=demo`) | 384 → 320 ms | 0,4423 → 0 | 930,7 → 298,3 KB |
| mobil | `/impressum/` | 1236 → 1336 ms | 0 → 0 | 763,6 → 220,7 KB |
| Desktop | `/impressum/` | 140 → 120 ms | 0,1141 → 0,002 | 763,5 → 220,5 KB |

Lesehinweise: Die Desktop-LCP-Werte liegen bei 120 bis 320 ms im Rauschbereich der Messung. Die Abweichungen nach oben und unten sind keine belastbare Änderung. Bei `/` mobil streuen die Einzelwerte (5152/2084/2956 ms), der Median ist daher nur eine Orientierung. Bei `/impressum/` mobil streuen die Einzelwerte (1336/1668/1328 ms); der Unterschied zu vorher (1236 ms) liegt im Messrauschen und wird nicht als Änderung gewertet.

### Status der Befunde

| Befund | Status | Beleg |
| --- | --- | --- |
| H1 Markenbilder zu groß | behoben | Übertragung auf `/` 1064,6 → 312,9 KB (mobil) |
| H2 LCP-Heldenbild mobil | teilweise behoben | Mobil wird `…-1200.webp` statt 1440 px geladen. `/` mobil 4040 → 2956 ms, Streuung hoch |
| H3 CLS durch leeren Header | behoben | CLS auf allen Seiten ≤ 0,007, außer `/linien/` Desktop |
| H4 CLS auf Profilseiten | behoben | 0,491 → 0 (mobil), 0,4423 → 0 (Desktop) |
| M1 `.text-link` unter 24 px | behoben | Elemente unter 24 px auf `/`: 3 → 0 |
| M2 Tap-Ziele unter 44 px | offen | bewusst nicht Teil der Fixes |
| M3 Anbieterverzeichnis in der Tab-Folge | offen | Inhaltsentscheidung |

Offen aus der Nachmessung: `/linien/` Desktop hat weiter CLS 0,154 (vorher 0,3099). Die Ursache wurde nicht untersucht. Kontrast, Labels und Alt-Texte blieben auf allen zwölf Messungen ohne Verstoß.

## Folgemessungen (Production, nach `0c0bb5d`)

Gleiche Methode und Profile, 3 Läufe, Median.

### `/linien/` Desktop: Ursache und Fix

- Gemessen mit einem `layout-shift`-Observer: ein einzelner Shift von 0,193 bei ca. 3,2 s. Quellen: das Heldenbild (Oberkante 278 → 321 px), die Unternavigation und der Folgeabschnitt.
- Ursache: Der Schriftwechsel auf Montserrat (variabel) bricht den Einleitungstext um (Absatzhöhe 58 → 87 px), weil die Ersatzschrift schmaler ist. Messung: Montserrat ist ca. 109 bis 113 % so breit wie Arial.
- Fix: `@font-face "Montserrat Fallback"` mit `size-adjust: 112%` und Metrik-Overrides, als Fallback in `site.css` und `ui-kit.css`.
- Ergebnis lokal: CLS 0,192 → 0,0032. Production, 3 Läufe: 0,0011 / 0,0032 / 0,0032, Median im Messskript 0,0011.

### Header-Reservierung

Die festen Werte je Breakpoint sind jetzt eine CSS-Variable `--mv-header-h`. Ein serverseitig gerenderter Header oder ein reines `aspect-ratio` hätte den Aufbau geändert (Header kommt per JS), das wäre eine Architekturänderung und keine Fix-Maßnahme. Neu: `e2e/header-reservation.pw.js` prüft bei 10 Breiten (390 bis 1700 px), dass die reservierte Höhe der gerenderten Header-Höhe entspricht (Toleranz 2 px). CLS vorher/nachher unverändert: `/` 0 / 0,0001, `/anbieter/` 0 / 0,0033, `/fahrzeuge/` 0 / 0,0023, `/impressum/` 0 / 0,0002 (mobil / Desktop).

### LCP mobil auf `/`

- Das LCP-Element ist das Heldenbild (`bahnhof-muenchen-1200.webp`, `fetchpriority="high"`, bereits im HTML).
- Die Streuung entsteht durch die Zeit bis zur ersten Antwort: bei 8 Kaltläufen lag TTFB entweder bei ca. 1,1 s oder bei ca. 2,1 s (Verbindungsaufbau unter Drosselung), das Bild wird dann 1,2 s später gestartet. LCP: 2680 bis 2968 ms bei schnellem TTFB, 4048 bis 4428 ms bei langsamem. Median 2968 ms.
- Getestet: AVIF-Variante (54 KB statt 107 KB). Das Bild kam ca. 400 ms früher an, der LCP blieb gleich (Median 2676 → 2700 ms), weil der erste Paint von JS und CSS (ca. 2,5 s) bestimmt wird. Keine Verbesserung belegt, deshalb nicht übernommen.
- Offen: Der Engpass sind Script und Stylesheet im Hauptpfad (`app-*.js` 1,1 s Übertragung unter Drosselung). Das wäre Code-Splitting, nicht Teil dieser Fixes.
