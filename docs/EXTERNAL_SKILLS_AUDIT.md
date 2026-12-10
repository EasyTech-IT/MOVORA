# Externe Skills und Audit

Der Hauptbericht liegt auf dem Branch `chore/external-skills`. Diese Datei enthält nur den Abschnitt, der in `feat/seo-meta-and-caching` umgesetzt wurde. Beim Zusammenführen beider Branches die Abschnitte vereinen.

## Umgesetzt

Branch `feat/seo-meta-and-caching`, geprüft mit dem lokalen Build und den 46 Sitemap-URLs.

- Canonical: genau ein absoluter Canonical (`https://movora-lilac.vercel.app/...`) auf allen 46 Sitemap-URLs, ohne Query und Anker. Die Profilvorlagen `anbieter/profil/`, `linien/profil/` und `fahrzeuge/profil/` verweisen auf ihre Übersichtsseiten, solange es keine Einzel-URLs gibt.
- Open Graph und Twitter Card (`summary_large_image`): `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale` (`de_DE`), `og:image`. Titel und Beschreibung stimmen mit `<title>` und `meta description` überein. Seiten mit `noindex` bekommen keinen Canonical und keine Open-Graph-Daten.
- JSON-LD: nur auf der Startseite, `Organization` (Name, URL, Logo-Pfad) und `WebSite` (Name, URL, Sprache). Kein `SearchAction`, keine Adresse, keine Telefonnummer, keine Bewertungen, keine Social-Profile.
- Meta-Beschreibungen von Impressum, Datenschutz und AGB auf 120 bis 160 Zeichen erweitert. Die Texte benennen die Seiten weiterhin als Vorschau und behaupten keine geprüften Inhalte.
- Caching: `/assets/(.*)` erhält `Cache-Control: public, max-age=31536000, immutable`. Voraussetzung geprüft: alle Dateien unter `dist/assets` haben Hashes im Namen. HTML, `sitemap.xml` und `robots.txt` behalten das Standardverhalten (`must-revalidate`).

Offen:
- `og:image` verweist auf `/assets/og-default.png`. Die Datei (1200x630) existiert noch nicht und muss geliefert werden. Bis dahin liefert die URL 404.
- Der Pfad `/assets/` ist durch Vite und `immutable` für gehashte Dateien gedacht. Das Vorschaubild sollte deshalb besser unter einem festen Namen in `public/` liegen (zum Beispiel `/og-default.png`). Diese Entscheidung steht aus.
