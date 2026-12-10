# SEO-Metadaten und Caching (web-static)

Umgesetzt im Branch `feat/seo-meta-and-caching`, geprüft mit dem lokalen Build und den 46 Sitemap-URLs.

## Umgesetzt

- Canonical: genau ein absoluter Canonical (`https://movora-lilac.vercel.app/...`) auf allen 46 Sitemap-URLs, ohne Query und Anker. Die Profilvorlagen `anbieter/profil/`, `linien/profil/` und `fahrzeuge/profil/` verweisen auf ihre Übersichtsseiten, solange es keine Einzel-URLs gibt.
- Open Graph und Twitter Card (`summary_large_image`): `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:locale` (`de_DE`), `og:image`. Titel und Beschreibung stimmen mit `<title>` und `meta description` überein. Seiten mit `noindex` bekommen keinen Canonical und keine Open-Graph-Daten.
- JSON-LD: nur auf der Startseite, `Organization` (Name, URL, Logo-Pfad) und `WebSite` (Name, URL, Sprache). Kein `SearchAction`, keine Adresse, keine Telefonnummer, keine Bewertungen, keine Social-Profile.
- Meta-Beschreibungen von Impressum, Datenschutz und AGB auf 120 bis 160 Zeichen erweitert. Die Texte nennen die Seiten weiterhin Vorschau und behaupten keine geprüften Inhalte.
- Caching: `/assets/(.*)` erhält `Cache-Control: public, max-age=31536000, immutable`. Voraussetzung geprüft: alle Dateien unter `dist/assets` haben Hashes im Namen. HTML, `sitemap.xml`, `robots.txt` und `og-default.png` behalten das Standardverhalten (`must-revalidate`).

## Vorschaubild

`og:image` zeigt auf `https://movora-lilac.vercel.app/og-default.png`. Die Datei gehört nach `web-static/public/og-default.png` (1200x630, unter 300 KB) und nicht nach `/assets/`, weil `immutable` dort einen späteren Austausch verhindern würde. Solange die Datei fehlt, liefert die URL 404.

## Tests

`web-static/tests/catalog.test.js` prüft Canonical (genau einer, ohne `?` und `#`, in der Sitemap), Open-Graph-Felder, gültiges JSON-LD und die Länge der Rechtsbeschreibungen. `web-static/tests/headers.test.js` prüft, dass nur `/assets/(.*)` einen `Cache-Control`-Header setzt.
