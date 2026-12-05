# MOVORA – Scoring Engine: Methodik

**Status: Methodik v1.0, freigegeben am 24.11.2026.** Umgesetzt in
[`lib/scoring/engine.ts`](../lib/scoring/engine.ts) mit der Konfiguration
[`lib/scoring/methodology-v1.ts`](../lib/scoring/methodology-v1.ts); Tests mit synthetischen Daten in
[`lib/scoring/engine.test.mjs`](../lib/scoring/engine.test.mjs) (`npm run test:unit`).

Startparameter v1.0, aus den Rechenbeispielen dieses Dokuments übernommen und nur über eine neue
Version änderbar:

| Parameter | Wert v1.0 |
| --- | --- |
| Overall | 75 % Operational, 25 % Community; nur wenn beide Teilscores vorliegen |
| Mindestabdeckung je Teilscore | 70 % der erwarteten Kriteriengewichte |
| Kriteriengewichte | gleich innerhalb einer Komponente und Kategorie |
| Prior der Bayes-Glättung | 60 von 100, Stärke 10 Bewertungen |
| Mindestbewertungen je Community-Kriterium | 10 |
| Höchstalter der Daten | 365 Tage zum Stichtag |
| Konfidenz | als Datenstatus (ausreichend, eingeschränkt, unzureichend, veraltet, keine Daten), nicht als Prozentzahl |

Kategorien in v1.0: Bahn Fernverkehr, Bahn Regionalverkehr, S-Bahn, Fernbus, Regionalbus, Stadtbus
und Taxi. Vermietung und Sharing sind noch nicht Teil der Methodik. Die Abschnitte unten beschreiben
die Herleitung; die Beispiele sind synthetisch.

## 1. Ist-Stand und Abgrenzung

- Die statische Website nutzt Bootstrap, Supabase und eine gemeinsame Navigation und Fußzeile
  aus [`web-static/src/shell.js`](../web-static/src/shell.js). Der Katalog liest echte
  Einträge; bei fehlender Datenbasis zeigt er keinen erfundenen Score.
- Das vorhandene Schema in der
  [Core-Migration](../supabase/migrations/20260302000000_movora_core_schema.sql) enthält
  `companies`, `transport_modes`, `reviews`, `data_sources`, `company_claims` und
  `company_members`. Es enthält noch keine nachvollziehbare Snapshot-Pipeline. Die getrennte
  [Admin-Migration](../supabase/migrations/20260301000000_admin_roles_and_audit.sql)
  definiert Rollen und Audit-Log. Der ältere [Datenmodell-Entwurf](./DATABASE_MODEL.md) ist
  nicht mit dem tatsächlichen Schema gleichzusetzen.
- Die bestehende [`engine.ts`](../lib/scoring/engine.ts) nutzt eine 1–5-Skala, fest codierte
  Gewichte und erlaubt einen veröffentlichten Overall-Wert nur aus Betriebsdaten. Der
  [`mobility-adapter.ts`](../lib/data-sources/mobility-adapter.ts) leitet
  Anschlussqualität aus Pünktlichkeit ab und setzt Datenabdeckung pauschal. Diese
  Vorimplementierungen erfüllen die folgenden Anforderungen nicht und dürfen nicht als
  freigegebene Methodik oder belastbare Datenquelle behandelt werden.
- Die konkrete Scoring-Logik wird erst nach Vorlage und Freigabe der Methodik umgesetzt.
  Keine Produktionsdaten ändern oder Beispielwerte als echte Scores veröffentlichen.

## 2. Ziele und Kategorien

Für jedes Unternehmen, jede Kategorie, jeden Erhebungszeitraum und jede Methodik-Version
werden Community Score, Operational Score und – bei ausreichender Grundlage – Overall Score
auf einer Skala von 0 bis 100 getrennt ausgewiesen. Konfidenz und Datenabdeckung beschreiben
die **Belastbarkeit**, nicht die Qualität des Unternehmens.

Erste Modelle: Bahn Fernverkehr, Bahn Regionalverkehr, S-Bahn, Fernbus, Regionalbus und Taxi.
Das bestehende Schema fasst S-Bahn noch unter Regionalbahn zusammen. Autovermietung und
Chauffeur gehören als spätere Anbieter-Kategorien zum Zielbild; ihre eigenen Kriterien und
Datenquellen sind noch zu definieren. Ein Unternehmen kann mehrere Kategorien benötigen;
das derzeitige einzelne `companies.mode_id` reicht hierfür möglicherweise nicht.

## 3. Community Score: Vorschlag

1. Nur zulässige, veröffentlichte und deduplizierte MOVORA-Bewertungen für Unternehmen,
   Kategorie und Zeitraum einbeziehen. Kriterien: Zufriedenheit, Zuverlässigkeit, Service,
   Fahrgastinformation, Sauberkeit/Komfort und Preis-Leistung. Die bestehende Tabelle besitzt
   noch nicht alle sechs Felder.
2. Bewertungen je Kriterium auf 0–100 normieren, z. B. bei 1–5 Punkten:
   `100 × (Wert − 1) / 4`. Ungültige Werte abweisen; fehlende Werte bleiben fehlend.
3. Für kleine Stichproben je Kriterium Bayesian Shrinkage anwenden:
   `(n × beobachteter Mittelwert + m × Priorwert) / (n + m)`. Der Prior muss fachlich
   begründet und passend zur Kategorie und zum Zeitraum sein. `m` ist seine Stärke, kein
   Nachweis zusätzlicher echter Bewertungen.
4. Verfügbare Kriterien mit konfigurierbaren Kategoriegewichten kombinieren. Fehlende
   Kriterien und ihre erwarteten Gewichte offenlegen; nur bei methodisch erlaubter
   Renormalisierung und ausreichender Abdeckung berechnen. Mindestanzahl und
   Freigabeschwellen sind offen.
5. Unterhalb der Freigabeschwelle: „Nicht genügend Daten“. Auch ein geglätteter Wert ist
   kein Ersatz für ausreichend viele unabhängige Bewertungen.

Externe Bewertungen nur nach Prüfung von API-Rechten, Lizenz, Datenschutz und
Nutzungsbedingungen einbeziehen. Fremde Bewertungen nicht als eigene ausgeben und mögliche
Überschneidungen nicht doppelt zählen. Anbieter oder Mitarbeiter dürfen ihre eigenen
Unternehmen nicht zur Manipulation bewerten; die Erkennung muss verhältnismäßig sein.

## 4. Operational Score: Vorschlag

| Kategorie | Vorgesehene Kriterien |
|---|---|
| Bahn Fern- und Regionalverkehr, S-Bahn | Pünktlichkeit, Ausfälle, Teilausfälle, Anschlüsse, Fahrgastinformation, Fahrzeugzustand, Barrierefreiheit |
| Fern- und Regionalbus | Pünktlichkeit, Ausfälle, Regelmäßigkeit, Fahrgastinformation, Fahrzeugzustand, Sauberkeit, Barrierefreiheit |
| Taxi | Abholpünktlichkeit, Verfügbarkeit, Zuverlässigkeit, Fahrzeugzustand, Preistransparenz, Beschwerdebearbeitung |

Für jedes Kriterium sind Definition, Einheit, Richtung, Berechnungsformel, Quelle,
Erhebungszeitraum, Mindestumfang, zulässiges Alter und Gewicht je Kategorie versioniert zu
definieren. Ein Kriterium wird nur verwendet, wenn die Daten dafür tatsächlich geeignet und
ausreichend belastbar sind; dies gilt besonders für Taxi. Eine Fahrplan-Datei belegt geplante
Fahrten, aber für sich allein weder Pünktlichkeit noch Ausfälle. Ein Validator-Ergebnis
beschreibt Feed-Qualität, nicht unmittelbar die Leistung des Unternehmens.

Fehlende, veraltete, nicht vergleichbare oder nicht einem Anbieter zurechenbare Daten werden
mit Grund ausgeschlossen. Fehlende Gewichtsanteile und Abdeckung ausweisen; Renormalisierung
nur bei erlaubtem Modell und erfüllten Mindestbedingungen. Keine Anschlussqualität oder
Datenabdeckung aus anderen Kennzahlen erfinden.

## 5. Overall, Abdeckung und Konfidenz

Als **zu prüfende Hypothese** gilt
`Overall = 0,75 × Operational + 0,25 × Community`. Die Gewichte müssen konfigurierbar
und versioniert sein. Beide Teilscores und alle freigegebenen Mindestanforderungen müssen
vorliegen; sonst kein Overall Score. Separat zulässige Teilscores bleiben als solche
gekennzeichnet. Keine einseitige Ersatzberechnung als Gesamtscore.

Die Kriterienabdeckung kann als Anteil der gültig belegten an den erwarteten
Kriteriengewichten beschrieben werden; sie ist von der Abdeckung erwarteter Fahrten und von
der Verfügbarkeit einzelner Quellen zu unterscheiden. Ein Konfidenzmodell berücksichtigt
mindestens Datenpunkte, tatsächlich unabhängige Quellen, Aktualität, Abdeckung,
Datenqualität, Bewertungsverteilung und Erhebungszeitraum. Doppelt verbreitete Daten sind
nicht automatisch unabhängige Quellen. Formel, Gewichtung, Grenzwerte und Validierung des
Konfidenzmodells sind noch offen; eine Prozentzahl ohne Kalibrierung wäre irreführend.

## 6. Synthetische Rechenbeispiele

**Nur Demonstration, keine echten Anbieter oder freigegebenen Schwellen.**

1. Community-Kriterium: 20 gültige Bewertungen mit Mittelwert 80; Beispiel-Prior 60 mit
   Stärke 10. Glättung: `(20 × 80 + 10 × 60) / 30 = 73,33`. Die 20 Bewertungen bleiben
   die echte Stichprobengröße. Ob veröffentlicht werden darf, hängt von den später
   festgelegten Anforderungen ab.
2. Operational: zwei beispielhaft verfügbare, normierte Kriterien 80 und 60 mit Gewichten
   60 % und 40 % ergeben `0,6 × 80 + 0,4 × 60 = 72`. Diese Gewichte sind nur Rechenhilfe.
3. Wenn **alle** später festgelegten Freigabebedingungen erfüllt wären, ergibt die
   hypothetische 75/25-Kombination `0,75 × 72 + 0,25 × 73,33 = 72,33`.
4. Fehlt im Beispiel ein Kriterium mit 40 % Gewicht, beträgt die Kriterienabdeckung 60 %.
   Bei einer rein hypothetischen Mindestabdeckung von 70 % gibt es keinen Operational- und
   damit keinen Overall Score. Fehlende Werte werden nicht zu null.

## 7. Datenquellen: Prüfung vor Integration

| Quelle | Möglicher Nutzen | Voraussetzung und Grenze |
|---|---|---|
| [DB Open Data / API Marketplace](https://data.deutschebahn.com/opendata) | Sollfahrplan und aktuelle Abweichungen über Timetables; Stations- und Infrastrukturdaten | Registrierung, Produktbedingungen, Zugriff, Grenzen, Historisierung und Anbieterzuordnung je API prüfen. Aktuelle Abweichungen allein sind kein vollständiger historischer Score. |
| [Mobilithek](https://mobilithek.info/search-and-use-data) | Katalog für statische und dynamische Mobilitätsdaten | Datengeber, Lizenz, kommerzielle Nutzung, Aktualität und Zugang je Datensatz prüfen. |
| [DELFI-GTFS bei Mobility Database](https://mobilitydatabase.org/feeds/gtfs/mdb-3215) | Deutschlandweite Sollfahrpläne | Feed-Eintrag nennt CC BY und Registrierung; Primärbedingungen, Namensnennung und Nutzungsrechte vor Import prüfen. Der dort verlinkte Validatorbericht weist Fehler aus; nicht ungeprüft importieren. |
| [Bundesnetzagentur: Marktuntersuchungen](https://www.bundesnetzagentur.de/DE/Fachthemen/Eisenbahnen/Veroeffentlichungen/Marktuntersuchungen/start.html) | Offizielle Branchen- und Netzstatistik | Granularität und Wiederverwendung je Veröffentlichung prüfen; aggregierte Netzwerte nicht einzelnen Unternehmen zuschreiben. |
| [Land Berlin: Qualitätsvorgaben BVG](https://www.berlin.de/sen/uvk/mobilitaet-und-verkehr/verkehrsplanung/oeffentlicher-personennahverkehr/bvg-verkehrsvertrag/qualitaetsvorgaben/) | Monatliche und jährliche BVG-Qualitätskennzahlen nach Verkehrsmittel; Quelle nennt Erhebung durch die BVG | Für die Monatsgrafik gibt es einen [CSV-Export](https://datawrapper.dwcdn.net/ZlEQq/29/dataset.csv), geprüft am 03.12.2026. Nutzungsrechte für Übernahme und Weiterverwendung sind ungeklärt; der Download allein ist keine Lizenz. Keine unabhängige Messung, keine Linienwerte. Definitionsänderung ab 2025 beachten. |
| [nah.sh: Pünktlichkeit im SPNV](https://opendata.schleswig-holstein.de/dataset/puenktlichkeit-spnv) | Gemessene Ankunftspünktlichkeit je Linie und Monat in Schleswig-Holstein | CC0 laut Datensatz und CSV-Metadaten. Am 03.12.2026 enthielt die CSV Werte für 2010–2025; Aktualisierungsintervall nicht angegeben. Die Quelle nennt eine Grenze von höchstens 300 Sekunden Verspätung. Betreiberzuordnung über den jeweiligen Zeitraum, Messumfang und Repräsentativität fehlen in den CSV-Feldern und müssen vor einer Score-Nutzung geklärt werden. |
| [VBB: Datensätze](https://unternehmen.vbb.de/digitale-services/datensaetze/) | GTFS-Sollfahrpläne und GTFS-Realtime für Berlin und Brandenburg | VBB nennt CC BY 4.0; Namensnennung und Bedingungen des konkreten Feeds prüfen. Echtzeitprognosen sind keine bestätigten Ist-Abfahrten; ein Sollfahrplanarchiv ist kein Pünktlichkeitsarchiv. |
| MOVORA-Bewertungen | Eigene Community-Daten | Moderation, Einwilligung bzw. Rechtsgrundlage, Missbrauchsschutz, Löschung und Mindeststichprobe klären. |
| Externe Bewertungsanbieter | Ergänzende Community-Daten | Vertragliche Nutzungs-, Kombinations- und Anzeigerechte sowie Datenschutz separat klären; kein Scraping oder Umgehen von Zugangsbeschränkungen. |

Für jeden konkreten Feed festhalten: Herkunft, URL, Lizenz und Bedingungen, Abruf- und
Erhebungszeit, Aktualisierungsintervall, Format, räumliche Abdeckung, Qualitätsprüfung,
Zuordnung zum Anbieter und Verantwortlichkeit. GTFS Schedule und GTFS-Realtime mit den
jeweils passenden offiziellen Validatoren prüfen; Rohdaten und Transformationen
nachvollziehbar versionieren.

### Pünktlichkeit: fachlicher Entwurf für BVG-Daten

Laut Berliner Verkehrsvertrag gilt seit dem 01.01.2025 eine regelmäßige BVG-Fahrt als
pünktlich, wenn die tatsächliche Abfahrt zwischen 60 Sekunden vor und 210 Sekunden nach
der Soll-Abfahrt liegt. Die vor 2025 verwendete Grenze für Verfrühungen war anders; die
Kennzahlen sind laut Quelle nicht ohne Weiteres vergleichbar. Ausfälle und die nach
Vertrag separat definierte Regelmäßigkeit sind keine bestätigten Abfahrten und werden
nicht mit der Pünktlichkeitsquote gleichgesetzt.

Für eine mögliche Berechnung pro Monat und Verkehrsmittel sind bestätigte Soll- und
Ist-Abfahrten, eindeutige Fahrt- und Haltestellenzuordnung, ein vollständiger Zeitraum und
eine nachweisbare Zuordnung zum Betreiber nötig. Vorhersagen, fehlende Ist-Zeiten und
Ausfälle dürfen nicht als pünktliche Fahrten gewertet werden. Die Zahl der verfügbaren
Messungen allein belegt keine repräsentative Abdeckung; fehlende Fahrten, Tageszeiten,
Linien und Haltestellen müssen gesondert berücksichtigt werden.

Dies ist ein **Entwurf**, keine freigegebene MOVORA-Schwelle oder Importanweisung.
Stichprobengrenzen, Repräsentativität, Ursachen und Vergleichbarkeit mit anderen
Verkehrsunternehmen müssen fachlich festgelegt werden. Die 13 bislang aus
transport.rest gespeicherten Beobachtungen sind Prognosen und dürfen nicht als
historische Ist-Daten oder als Score-Eingabe verwendet werden. Die amtlichen BVG-Werte
sind nach Verkehrsmittel getrennt und nicht automatisch mit anderen Betreibern vergleichbar.

Die nah.sh-CSV ist ein anderer Indikator: Sie enthält Ankunftsmessungen je Linie und Monat,
keine Berliner BVG-Abfahrtswerte. Am 03.12.2026 war die Datei erreichbar und enthielt 5.751
Datensätze mit den Feldern `linie`, `puenktlichkeitsniveau_an`, `jahr` und `monat`.
Die Lizenz erlaubt nicht automatisch eine fachlich belastbare Anbieterzuordnung. Ohne
Messungszahl je Zeitraum lassen sich Mindeststichprobe und gewichtete Aggregation nicht
nachweisen; Angaben zu Ausfällen und vollständiger Abdeckung fehlen ebenfalls. Vor einer
Verarbeitung sind diese Grenzen, die altersabhängige Gültigkeit und die Vergleichbarkeit
mit der jeweiligen Kategorie zu prüfen. Die Quelle ist noch nicht für die Score-Pipeline
freigegeben; es wurden keine Daten importiert.

## 8. Datenmodell und Rechte: Entwurf

Vorhandene Tabellen wiederverwenden und erweitern statt paralleler Anbieter-, Bewertungs-
oder Quellenverzeichnisse. Nach fachlicher Freigabe folgende Lücken anhand tatsächlicher
Migrationen und vorhandener Daten prüfen:

| Geplanter Baustein | Verantwortung |
|---|---|
| `scoring_methodologies`, `scoring_categories`, `scoring_criteria`, `scoring_weights` | Versionierte Modelle, Kategorien, Kriterien, Regeln und Gewichte; je nach tatsächlicher Beziehung zusammenführen, wenn keine eigene Tabelle nötig ist. |
| Bestehende `data_sources`, dazu `source_records`, `data_import_jobs`, `data_quality_checks` | Quellenmetadaten, unveränderte bzw. referenzierte Eingangsdaten, Importstatus und Prüfprotokolle. |
| `score_snapshots`, `score_components`, `confidence_metrics` | Unveränderliche Versionen je Anbieter/Kategorie/Zeitraum mit Einzelwerten, Ausschlussgründen, Abdeckung und Konfidenz; geeignete Felder bei Bedarf zusammenfassen. |

Jeder Snapshot referenziert Methodik und konkrete Eingangsdatenversionen, enthält
Gewichtungen, Einzelkriterien, Berechnungszeitpunkt, Ergebnis und Gründe für fehlende Werte.
Neue Berechnungen erzeugen neue Snapshots statt alte zu überschreiben; Reproduzierbarkeit
erfordert zusätzlich stabile Algorithmusversion, Eingabe-Hash und definierte Rundung.
Personenbezogene Rohbewertungen nicht in öffentlich lesbaren Snapshots kopieren.
Datenschutz- und Löschpflichten für Rohdaten sowie deren Einfluss auf Reproduzierbarkeit
müssen gesondert geregelt werden.

RLS und Grants je Tabelle: öffentlich nur freigegebene, datensparsame Ergebnisse;
angemeldete Nutzer nur ihre zulässigen Einreichungen; Unternehmensmitglieder nur
verifizierte Rechte für ihr Unternehmen; Moderation und Datenoperatoren nur nach
serverseitiger Rollenprüfung. Import, Score-Berechnung und Veröffentlichung ausschließlich
über autorisierte Serverprozesse; Audit-Ereignisse für Freigaben und Änderungen.

## 9. Unternehmen vorschlagen und Profil beanspruchen

Empfehlung: Angemeldete Nutzer können Name, Kategorie, Region und optional die offizielle
Website **vorschlagen**. Vor dem Senden bestehende Anbieter durchsuchen; Dubletten anhand
mehrerer Merkmale prüfen. Vorschläge bleiben ausstehend und werden moderiert, bevor ein
öffentlicher Eintrag entsteht. Eine URL ist ein Hinweis, kein Besitznachweis; keine
benutzerdefinierte URL ohne SSRF-Schutz serverseitig abrufen.

Unternehmen können bestehende Profile beanspruchen. Ein Anspruch benötigt eine überprüfte
Unternehmenszugehörigkeit und eine administrative Entscheidung; er verleiht keine Rechte,
Bewertungen oder Scores zu löschen bzw. zu verändern. Rate Limits, Validierung,
Beschwerdeweg, Missbrauchsschutz und datensparsame Verarbeitung sind vor Freischaltung
notwendig. Vorhandene `company_claims` und `company_members` dienen als Ausgangspunkt;
eine sichere Vorschlagsstrecke existiert damit noch nicht automatisch.

## 10. API, Website und Tests: nach Freigabe

- **API:** lesende öffentliche Endpunkte nur für freigegebene Ergebnisse und nachvollziehbare
  Quellenangaben; Schreib- und Moderationswege authentifiziert und autorisiert. Format,
  Caching und Versionierung festlegen.
- **Website:** Startseite, Mobilität, Anbieter, Bewertungen, Score/Methodik, Unternehmen,
  Über MOVORA, Konto, Administration und Rechtliches entsprechend dem Seitenbrief
  schrittweise verknüpfen. Nicht verfügbare Funktionen als solche kennzeichnen; keine
  erfundenen Preise, Rechtstexte, Anbieter oder Rankings.
- **Unternehmensprofil:** verfügbare Scores, Kriterien, Anzahl der Bewertungen,
  Abdeckung, Konfidenz, Quellen, Aktualisierung und Methodik anzeigen; bei unzureichender
  Datenbasis den Grund nennen.
- **Tests:** synthetische, als solche markierte Datensätze für Normierung, Gewichtung,
  fehlende Werte, Stichprobengrenzen, Dubletten, alte Daten, Kategorien, Versionierung und
  Reproduzierbarkeit. Zusätzlich Quellen- und RLS-Tests für Gäste, Nutzer, Unternehmen
  und Administration. Bestehende Testwerkzeuge prüfen, bevor eine Abhängigkeit ergänzt wird.

## 11. Entscheidungen vor Umsetzung

1. Fachliche Definition und Eignung jedes Kriteriums pro Kategorie; Prior und Stichproben.
2. Sollwerte, Schwellen, Datenalter, Abdeckungs- und Freigaberegeln; 75/25 nur als Hypothese.
3. Kalibriertes Konfidenzmodell und Behandlung von Quellenabhängigkeiten.
4. Konkrete Datenfeeds, rechtmäßige Nutzung, Kosten und Zugriff; Anbieterzuordnung.
5. Moderation, Löschung, Dublettenregel und Rechte für Unternehmensvorschläge und Ansprüche.
6. Reihenfolge der Website-Bereiche und belastbare Inhalte für Rechtliches und Preise.
