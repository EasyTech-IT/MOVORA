---
name: MOVORA
description: Klare Orientierung und nachvollziehbare Mobilitätsqualität.
colors:
  navy: "#173b63"
  navy-deep: "#0d1d30"
  teal: "#2878c8"
  teal-dark: "#205c9a"
  paper: "#f5f8fc"
  white: "#ffffff"
  on-dark: "#f3f7fa"
  surface: "#e9f2fb"
  ink: "#162a40"
  muted: "#40516a"
  line: "#d7e2ee"
  status: "#596a78"
typography:
  display:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(44px, 6vw, 76px)"
    fontWeight: 780
    lineHeight: 0.99
    letterSpacing: "-0.075em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(30px, 4vw, 46px)"
    fontWeight: 740
    lineHeight: 1.08
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    lineHeight: 1.65
  label:
    fontFamily: "Spline Sans Mono, monospace"
    fontSize: "12px"
    letterSpacing: "0.045em"
rounded:
  sm: "10px"
  md: "18px"
  lg: "28px"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.white}"
    rounded: "{rounded.sm}"
  provider-card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "16px"
---

# Design System: MOVORA

## Overview

**Creative North Star: „Klarer Überblick für Mobilität“**

MOVORA soll ruhig, klar und vertrauenswürdig wirken, zugleich zugänglich und freundlich, mit
gezielter technischer Präzision. Eine klare Hierarchie hilft dabei, Anbieter, Datenlage und
Bewertungen schnell zu verstehen.

Die Frontmatter-Werte beschreiben die helle statische Website in
[`web-static/src/styles.css`](./web-static/src/styles.css). Die bestehende Next.js-Oberfläche hat eigene Tokens in
[`app/globals.css`](./app/globals.css); die beiden Implementierungen nicht als identisch behandeln.

**Key Characteristics:**

- Helle, übersichtliche Flächen mit starken, gut lesbaren Überschriften.
- Freundliche, klare Komponenten und dezente Tiefe statt visueller Unruhe.
- Datenqualität und Bewertungsgrundlage verständlich machen; keine erfundenen Scores.
- Eigenständige MOVORA-Identität ohne Kopie fremder Marken, Oberflächen oder Assets.

## Colors

### Implementierte Palette

Die statische Website bleibt auch bei dunkler Systemeinstellung hell. Die bestehenden CSS-Tokennamen
`teal` und `teal-dark` tragen aus Kompatibilitätsgründen jetzt die blauen Aktionsfarben.

| Rolle | Gewünschter Wert | Einsatz |
|---|---|---|
| Eisblau | `#F5F8FC` | Heller Seitenhintergrund |
| Weiß | `#FFFFFF` | Karten und Inhaltsflächen |
| MOVORA Navy | `#173B63` | Navigation, Überschriften und Kontraste |
| MOVORA Blau | `#2878C8` | Primäre Aktionen und aktive Navigation |

Als Orientierung sind ungefähr 70 % helle Flächen, 20 % Blau/Navy und 10 % Statusfarben
gewünscht; das ist keine starre Messvorgabe für jede Seite. Kontrast und Zustände sind auch bei
dunkler Systemeinstellung im fest eingestellten hellen Design zu prüfen.

### Bewertung und Status – Gestaltungsvorschlag

Grün, Gelb, Orange und Rot sollen Bewertungen und Warnungen zurückhaltend, aber eindeutig
unterstützen. Der Vorschlag sieht 10–20 % Deckkraft für Hintergründe, 50 % für dezente
Diagrammelemente und volle Farbintensität für Markierungen vor. Kontrast ist jeweils auf der
tatsächlichen Hintergrundfarbe zu prüfen.

| Vorgeschlagene Bezeichnung | Vorgeschlagener Bereich |
|---|---|
| Sehr gut | 90–100 |
| Gut | 75–89 |
| Mittelmäßig | 60–74 |
| Schwach | 40–59 |
| Kritisch | 0–39 |

**Diese Bereiche sind ausschließlich ein Designvorschlag**, keine freigegebene Berechnung,
Umrechnung oder Veröffentlichungsschwelle. Die Zuordnung der fünf Stufen zu vier Farben und
konkrete Statusfarbwerte sind noch offen. Die vorhandene
[`lib/scoring/engine.ts`](./lib/scoring/engine.ts) verwendet andere Skalen und Regeln; sie darf
nicht aufgrund dieser Tabelle stillschweigend geändert oder als fachlich freigegeben gelten.

**Die Regel der nachvollziehbaren Bewertung.** Farbe erklärt einen Score nie allein: Zahl und
Text ergänzen sie. Fehlende Daten bleiben ausdrücklich fehlend; sie werden nicht als null oder
als schlechte Bewertung dargestellt. Datenbasis und Konfidenz sind kenntlich zu machen.

## Typography

Inter ist lokal gebündelte Hauptschrift für Überschriften und Fließtext. Spline Sans Mono
ergänzt sie für kurze technische Beschriftungen. Das Frontmatter dokumentiert die bestehenden
Größen und Gewichte; große Überschriften nutzen eine kompakte Zeilenhöhe und ausgewogenen
Zeilenumbruch. Lauftext ist großzügiger gesetzt.

**Do** Schriftfamilien lokal einbinden und gut lesbare Kontraste verwenden. Fremde oder
proprietäre Markenschriften sind nicht Bestandteil von MOVORA.

### UI-Kit: eigenständiger Entwurf

Die separate Vorschau unter [`web-static/ui-kit/`](./web-static/ui-kit/index.html) erprobt die
Bildvorlage mit Montserrat (800 für Überschriften, 400 für Fließtext), Ultramarin `#3670FF`,
Gelb `#F9D601`, Grau `#EFEFEF` und Schwarz `#171717`. Sie ist kein globaler Relaunch; die
bisherige Website und die Next.js-Tokens bleiben unverändert. Die lokal gebündelte Schrift und
die auf `.ui-kit` begrenzten Tokens und Bootstrap-Varianten stehen in
[`web-static/src/ui-kit.js`](./web-static/src/ui-kit.js) und
[`web-static/src/ui-kit.css`](./web-static/src/ui-kit.css).

Für normale weiße Schrift erreicht `#3670FF` nur etwa 4,27:1. Daher verwendet die Vorschau
für primäre Aktionen stattdessen `#2454C6`; Gelb ist ein Akzent, nicht die alleinige
Kennzeichnung eines Zustands. Abstände orientieren sich an 4 px, Bedienelemente sind mindestens
44 px hoch. Der Entwurf bleibt hell und verwendet Beispiele ohne echte Anbieter- oder Score-Daten.

Der UI-Kit-Entwurf enthält die vom Nutzer bereitgestellte Logovorlage als Primärlogo mit Slogan,
Symbol und Wortmarke. Die drei freigestellten PNG-Exporte sind jeweils 3840 Pixel breit;
sie wurden aus einer kleinen Rastervorlage hochskaliert und sind **keine Vektordateien**.
Die WebP- und 4K-Exporte wurden aus der später bereitgestellten, größeren Rastervorlage neu
freigestellt; fehlende Bilddetails lassen sich durch Hochskalieren nicht wiederherstellen.
Die WebP-Versionen können im UI-Kit über eine CSS-Maske weiß, blau oder gelb eingefärbt
werden: Weiß oder Gelb auf Blau, Blau auf Gelb oder Weiß. Für eine verlustfrei skalierbare
Marke und bessere Details wird die originale Vektordatei benötigt. Das Logo ist vorerst nur
im UI-Kit eingesetzt; der gemeinsame Website-Header und Footer bleiben unverändert.

Abgerundete Aktionsbuttons, Hinweise über Bildern, aufklappbare Informationen und ein nativer
Dialog übersetzen die Nutzerreferenzen in eigenständige MOVORA-Bausteine. Die Score-Grafik
ist ausdrücklich synthetisch und aktiviert keine Berechnung oder Veröffentlichungsschwelle.
Der per Aktion abspielbare Bogen und die grün, gelb, orange, rot und grau beschrifteten
Farbbeispiele dienen allein der Gestaltung; insbesondere sind keine Grenzwerte freigegeben.
Bei reduzierter Bewegung bleibt der Beispielwert ohne Animation sichtbar. Zwei Vorlagen zeigen
Startseite und Anbieterprofil mit KI-generierten Illustrationen und HTML-Hinweiskarten;
sie enthalten keine realen Anbieter- oder Bewertungsdaten.
Ein separater UI-Kit-Entwurf zeigt drei Navigationsinseln, eine Suche über verlinkte Seiten
und einen hellen Footer. Glasartige Oberflächen sind auf diesen Entwurf und Bildhinweise
begrenzt; bei reduzierter Transparenz oder erhöhtem Kontrast bleiben sie deckend.

## Layout

Die statische Oberfläche verwendet Bootstraps Container und Grid, mit großzügigen Abständen
zwischen Abschnitten und engerer Gruppierung zusammengehöriger Inhalte. Der Hauptbereich hat
eine klare Überschrift und eine erkennbare Hauptaktion.

Unter `1200px` wird die Navigation zusammengeklappt und das Auth-Layout einspaltig. Unter
`576px` werden unter anderem Hero-Aktionen, Abschnittsüberschriften und Footer vertikal
angeordnet. Inhalte und Bedienflächen müssen auch auf schmalen Geräten nutzbar bleiben.

## Elevation & Depth

Feine Grenzen und ruhige Flächen strukturieren Inhalte; weiche Schatten heben insbesondere
Auth-Flächen und die Hero-Grafik hervor. Der vorhandene weiche Schatten ist
`0 16px 48px rgb(20 40 63 / 10%)`. Das Design nutzt helle Flächen mit dezenten Schatten und klaren Grenzen.

## Shapes

Die bestehende statische Website verwendet Radien von 10px für kleine Bedienelemente, 18px
für Karten und 28px für große Flächen. Platzhalter für eigene Bilder sind erlaubt; sie dürfen
nicht den Eindruck echter Anbieterdaten oder fremder Marken vermitteln.

## Components

### Navigation und Footer

Header und Footer kommen auf den statischen Seiten aus
[`web-static/src/shell.js`](./web-static/src/shell.js). Die Navigation ist ruhig und klar,
mit sichtbarem aktuellen Zustand und mobilem Menü. Hover bleibt dezent. Keine fremden
Tracking- oder Login-Verknüpfungen einbauen.

### Buttons und Eingaben

Primäre Buttons sind blau; Sekundärbuttons haben eine feine Umrandung. Filter und Eingaben sollen hell und
übersichtlich sein. Fokus muss klar sichtbar bleiben. Die vorhandenen Buttons haben mindestens
44px Höhe, Eingaben mindestens 48px. Bestehende Übergänge sind kurz; reduzierte Bewegung wird
respektiert.

### Karten, Daten und Zustände

Anbieterkarten verwenden klare Titel, zurückhaltende Metadaten und Bildplatzhalter. Lade-,
Leer- und Fehlerzustände bleiben verständlich; Skeletons stehen nur für tatsächliches Laden.
Für künftige Score-Karten sind helle Flächen mit begrenzten, gezielten Statusakzenten
gewünscht. Warnungen setzen Orange oder Rot sparsam ein.

## Do's and Don'ts

### Do:

- **Do** bestehende gemeinsame Komponenten und Tokens der jeweiligen Oberfläche wiederverwenden.
- **Do** Tastaturfokus, lesbare Kontraste und reduzierte Bewegung berücksichtigen.
- **Do** echte Daten und deren Qualität von fehlenden oder nicht freigegebenen Angaben trennen.

### Don't:

- **Don't** die vorgeschlagenen Score-Bereiche als beschlossene Methodik implementieren.
- **Don't** Scores allein durch Farbe oder fehlende Daten als schlechte Qualität darstellen.
- **Don't** fremde Marken, Oberflächen, Tracking, Bilder oder Schriften ungeprüft übernehmen.
