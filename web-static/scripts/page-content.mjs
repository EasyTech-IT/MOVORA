// Content for every generated MOVORA page. Text only: no invented scores, prices or rankings.
const img = {
  station: { src: "bahnhof-muenchen.webp", alt: "U-Bahn-Züge an einem Münchner Bahnsteig", width: 1440, height: 960 },
  busCity: { src: "bus-haltestelle.webp", alt: "Busse im Berliner Straßenverkehr", width: 1100, height: 1412 },
  kitTrain: { src: "ui-kit-bahn-ki.webp", alt: "Moderner Zug an einem hellen Bahnsteig", width: 1440, height: 960, ai: true },
  kitBus: { src: "ui-kit-bus-ki.webp", alt: "Linienbus an einer Haltestelle in der Stadt", width: 1440, height: 810, ai: true },
  longDistance: { src: "fernverkehr-ki.webp", alt: "Weißer Hochgeschwindigkeitszug fährt durch grüne Landschaft", ai: true },
  regional: { src: "regionalverkehr-ki.webp", alt: "Fahrgäste steigen an einem kleinen Bahnhof in einen Doppelstock-Regionalzug", ai: true },
  coach: { src: "fernbus-ki.webp", alt: "Weißer Reisebus auf einer Autobahn zwischen grünen Hügeln", ai: true },
  regionalBus: { src: "regionalbus-ki.webp", alt: "Eine ältere Frau und ein Schüler steigen in einem Dorf in einen Niederflurbus", ai: true },
  taxi: { src: "taxi-ki.webp", alt: "Hellbeiges Taxi wartet vor einem Bahnhof, eine Reisende mit Koffer geht vorbei", ai: true },
  team: { src: "unternehmen-ki.webp", alt: "Drei Personen besprechen Diagramme an einem großen Bildschirm in einem hellen Büro", ai: true },
  review: { src: "bewertung-ki.webp", alt: "Junge Frau sitzt am Bahnsteig und tippt auf ihrem Smartphone", ai: true },
};

const communityCriteria = [
  ["Allgemeine Zufriedenheit", "Gesamteindruck der Fahrt aus Sicht der Fahrgäste."],
  ["Zuverlässigkeit", "Wie verlässlich die Fahrt aus Fahrgastsicht war."],
  ["Service und Freundlichkeit", "Umgang des Personals mit Fahrgästen."],
  ["Fahrgastinformation", "Verständlichkeit und Rechtzeitigkeit von Informationen."],
  ["Sauberkeit", "Zustand von Fahrzeug und Haltestelle."],
  ["Komfort", "Sitzplatz, Platzangebot, Klima und Ruhe."],
  ["Preis-Leistungs-Verhältnis", "Ob Preis und erlebte Leistung zueinander passen."],
  ["Barrierefreiheit", "Zugang für Menschen mit Einschränkungen, Kinderwagen und Gepäck."],
];

const operational = {
  rail: ["Pünktlichkeit", "Zugausfälle", "Teilausfälle", "Anschlusszuverlässigkeit", "Fahrgastinformation", "Fahrzeugzustand", "Barrierefreiheit"],
  regional: ["Pünktlichkeit", "Ausfälle", "Regelmäßigkeit", "Taktfrequenz", "Anschlussqualität", "Fahrzeugzustand", "Fahrgastinformation", "Barrierefreiheit"],
  coach: ["Pünktlichkeit", "Ausfälle", "Verspätungen", "Komfort", "Fahrzeugzustand", "Fahrgastinformation", "Service", "Preis-Leistung"],
  bus: ["Pünktlichkeit", "Ausfallquote", "Regelmäßigkeit", "Taktqualität", "Haltestelleninformation", "Fahrzeugzustand", "Sauberkeit", "Barrierefreiheit"],
  taxi: ["Abholpünktlichkeit", "Verfügbarkeit", "Zuverlässigkeit", "Fahrzeugzustand", "Preis-Transparenz", "Beschwerdebearbeitung"],
};

const sourceRows = [
  ["Deutsche Bahn", "Fahrplan- und Betriebsdaten über offizielle Schnittstellen", "`developers.deutschebahn.com", "Je Schnittstelle zu prüfen", "In Vorbereitung"],
  ["Bundesnetzagentur", "Berichte und Marktdaten zum Eisenbahnmarkt", "`bundesnetzagentur.de", "Je Veröffentlichung zu prüfen", "In Vorbereitung"],
  ["GTFS Deutschland", "Soll-Fahrpläne im GTFS-Format", "`gtfs.de", "Vor Nutzung zu prüfen", "In Vorbereitung"],
  ["Mobilithek", "Nationaler Zugangspunkt für Mobilitätsdaten", "`mobilithek.info", "Je Datensatz angegeben", "In Vorbereitung"],
  ["DELFI", "Deutschlandweite Soll-Fahrplandaten: Linien, Haltestellen, Verläufe", "`opendata-oepnv.de", "CC BY 4.0 (DELFI e.V.)", "Angebunden, Stand 21.11.2026"],
  ["Verkehrsverbünde", "Open-Data-Angebote einzelner Verbünde", "Je Verbund", "Je Verbund zu prüfen", "In Vorbereitung"],
  ["MOVORA-Bewertungen", "Moderierte Erfahrungen registrierter Fahrgäste", "Eigene Plattform", "Nutzungsbedingungen", "In Vorbereitung"],
  ["Externe Bewertungen", "Nur mit rechtmäßiger API- oder Lizenznutzung", "Je Anbieter", "Vertrag erforderlich", "Nicht angebunden"],
];

const scoreCta = {
  type: "cta",
  title: "So entsteht ein MOVORA Score.",
  text: "Methodik, Kriterien und Datenquellen sind offen dokumentiert, bevor ein Wert erscheint.",
  actions: [{ label: "Methodik ansehen", href: "score/methodik/" }, { label: "Datenquellen", href: "score/datenquellen/" }],
};

const reviewCta = {
  type: "cta",
  title: "Deine Erfahrung hilft anderen.",
  text: "Teile, wie deine Fahrt war. Bewertungen werden vor der Veröffentlichung geprüft.",
  actions: [{ label: "Bewertung schreiben", href: "bewertungen/schreiben/" }, { label: "So prüfen wir", href: "bewertungen/" }],
};

function mobilityPage(config) {
  return {
    path: `mobilitaet/${config.slug}/`,
    nav: "mobility",
    description: config.description,
    sections: [
      { type: "hero", badge: config.badge, title: config.title, lead: config.lead, image: config.image, bubbles: config.bubbles, actions: [{ label: "Anbieter entdecken", href: "anbieter/" }, { label: "Kriterien ansehen", href: "#kriterien" }], note: "Bewertungen erscheinen erst mit ausreichender Datenbasis." },
      { type: "cards", eyebrow: "Überblick", title: config.overviewTitle, text: config.overviewText, items: config.features },
      { type: "table", anchor: "kriterien", tone: "blue", eyebrow: "Operational Score", title: "Woran der Betrieb gemessen werden soll", text: "Die Kriterien sind ein fachlicher Entwurf. Gewichtungen sind noch nicht freigegeben.", caption: `Geplante Betriebskriterien für ${config.short}`, head: ["Kriterium", "Mögliche Datenquelle", "Status"], rows: operational[config.model].map((criterion) => [criterion, config.sourceFor(criterion), "In Vorbereitung"]) },
      { type: "cards", cols: 3, eyebrow: "Community Score", title: "Was Fahrgäste bewerten können", items: communityCriteria.map(([title, text]) => ({ icon: "star", title, text })) },
      { type: "split", tone: "mint", eyebrow: "Typische Anbieter", title: config.providerTitle, text: config.providerText, points: config.providerPoints, image: config.secondImage, bubbles: [{ icon: "verified", title: "Ohne Bewertung genannt", text: "Nennung ist keine Empfehlung" }, { icon: "chart", title: "Score folgt", text: "Erst nach Datenprüfung" }], actions: [{ label: "Zum Anbieterverzeichnis", href: "anbieter/" }] },
      { type: "scoreTrio", title: "So sieht ein Profil ohne ausreichende Daten aus", text: "Fehlende Daten werden nie als schlechte Leistung gewertet." },
      { type: "faq", title: `Häufige Fragen zum ${config.short}`, items: config.faq },
      { type: "related", title: "Weitere Mobilitätsarten", links: config.related },
      scoreCta,
    ],
  };
}

const railSource = (criterion) =>
  ({ "Ausfälle": "Echtzeitdaten der Betreiber", "Regelmäßigkeit": "Soll- und Ist-Fahrplan im Abgleich", "Taktfrequenz": "Soll-Fahrplan (GTFS)", "Anschlussqualität": "Soll- und Ist-Fahrplan im Abgleich", "Pünktlichkeit": "Echtzeit- und Soll-Fahrplandaten", "Zugausfälle": "Echtzeitdaten der Betreiber", "Teilausfälle": "Echtzeitdaten der Betreiber", "Anschlusszuverlässigkeit": "Soll- und Ist-Fahrplan im Abgleich", "Fahrgastinformation": "Community-Bewertungen", "Fahrzeugzustand": "Community-Bewertungen", "Barrierefreiheit": "Stationsdaten und Bewertungen" })[criterion];
const busSource = (criterion) =>
  ({ "Ausfallquote": "Echtzeitdaten der Verbünde", "Taktqualität": "Soll-Fahrplan (GTFS)", "Haltestelleninformation": "Haltestellendaten und Bewertungen", "Verspätungen": "Echtzeitdaten, soweit verfügbar", "Komfort": "Community-Bewertungen", "Service": "Community-Bewertungen", "Preis-Leistung": "Community-Bewertungen", "Pünktlichkeit": "GTFS-Realtime, soweit verfügbar", "Ausfälle": "Echtzeitdaten der Verbünde", "Regelmäßigkeit": "Soll-Fahrplan (GTFS)", "Fahrgastinformation": "Community-Bewertungen", "Fahrzeugzustand": "Community-Bewertungen", "Sauberkeit": "Community-Bewertungen", "Barrierefreiheit": "Haltestellen- und Fahrzeugdaten" })[criterion];
const taxiSource = (criterion) =>
  ({ "Abholpünktlichkeit": "Nur mit belastbaren Betreiberdaten", "Verfügbarkeit": "Nur mit belastbaren Betreiberdaten", "Zuverlässigkeit": "Community-Bewertungen", "Fahrzeugzustand": "Community-Bewertungen", "Preis-Transparenz": "Community-Bewertungen", "Beschwerdebearbeitung": "Angaben der Unternehmen, geprüft" })[criterion];

const mobilityRelated = (exclude) =>
  [["mobilitaet/fernverkehr/", "Fernverkehr"], ["mobilitaet/regionalverkehr/", "Regionalverkehr"], ["mobilitaet/s-bahn/", "S-Bahn"], ["mobilitaet/fernbus/", "Fernbus"], ["mobilitaet/regionalbus/", "Regionalbus"], ["mobilitaet/taxi/", "Taxi"], ["mobilitaet/", "Alle Mobilitätsarten"]].filter(([path]) => path !== exclude).slice(0, 4);

const adminIntro = (title, lead) => ({ type: "hero", badge: "Statische Admin-Vorschau", badgeTone: "error", title, lead, note: "Diese Seite prüft keine Berechtigungen und zeigt keine Admin-Daten." });

export const pages = [
  // Mobilität
  {
    path: "mobilitaet/",
    description: "Mobilitätsarten bei MOVORA: Bahn, Bus, Taxi und weitere Angebote in Deutschland.",
    sections: [
      { type: "hero", badge: "Mobilität", title: "Mobilität in Deutschland", lead: "Vom Fernverkehr bis zur Fahrt vor Ort: MOVORA ordnet Anbieter nach ihren Mobilitätsangeboten ein und vergleicht nur, was vergleichbar ist.", image: img.station, bubbles: [{ icon: "route", title: "Eigene Kriterien", text: "Je Mobilitätsart" }, { icon: "shield", title: "Ehrliche Datenlage", text: "Fehlende Daten bleiben sichtbar" }], actions: [{ label: "Anbieter entdecken", href: "anbieter/" }, { label: "Bewertungsprinzip ansehen", href: "score/" }] },
      { type: "cards", eyebrow: "Kategorien", title: "Unterwegs auf Schiene und Straße", text: "Jede Kategorie hat ein eigenes Kriterienmodell. So wird ein Fernzug nicht mit einem Taxi verglichen.", items: [
        { icon: "train", title: "Bahn", text: "Fernverkehr, Regionalverkehr und S-Bahn verbinden Städte und Regionen.", href: "mobilitaet/bahn/", linkLabel: "Mehr zur Bahn" },
        { icon: "bus", title: "Bus", text: "Fernbusse und Regionalbusse ergänzen das Angebot auf der Straße.", href: "mobilitaet/bus/", linkLabel: "Mehr zum Bus" },
        { icon: "taxi", title: "Taxi", text: "Individuelle Fahrten mit eigenen, belastbaren Qualitätskriterien.", href: "mobilitaet/taxi/", linkLabel: "Mehr zum Taxi" },
      ] },
      { type: "cards", tone: "blue", eyebrow: "Unterkategorien", title: "Genauer hinsehen", items: [
        { icon: "train", title: "Fernverkehr", text: "Schnelle Verbindungen zwischen großen Städten.", href: "mobilitaet/fernverkehr/" },
        { icon: "route", title: "Regionalverkehr", text: "Regionalexpress und Regionalbahn im Alltag.", href: "mobilitaet/regionalverkehr/" },
        { icon: "clock", title: "S-Bahn", text: "Dichte Takte in Ballungsräumen.", href: "mobilitaet/s-bahn/" },
        { icon: "bus", title: "Fernbus", text: "Günstige Reisen über weite Strecken.", href: "mobilitaet/fernbus/" },
        { icon: "pin", title: "Regionalbus", text: "Linienverkehr in Stadt und Land.", href: "mobilitaet/regionalbus/" },
        { icon: "taxi", title: "Taxi", text: "Fahrten von Tür zu Tür.", href: "mobilitaet/taxi/" },
      ] },
      { type: "cards", eyebrow: "Tiefer einsteigen", title: "Linien, Fahrzeuge und Verbindungen", text: "Unternehmen, Linien, Fahrzeuge und einzelne Fahrten sind bei MOVORA getrennte Objekte mit eigenen Profilen.", items: [
        { icon: "route", title: "Linien & Strecken", text: "Linienverläufe, Haltestellen und Fahrplaninformationen.", href: "linien/" },
        { icon: "bus", title: "Fahrzeuge", text: "Fahrzeugmodelle und einzelne Fahrzeuge mit belegten Daten.", href: "fahrzeuge/" },
        { icon: "search", title: "Verbindung suchen", text: "Weiter zur offiziellen Fahrplanauskunft der Anbieter.", href: "verbindungen/", linkLabel: "Zur Verbindungssuche" },
      ] },
      { type: "split", eyebrow: "Vergleichbarkeit", title: "Vergleiche innerhalb passender Kategorien", text: "Pünktlichkeit bedeutet beim Fernzug etwas anderes als bei der Taxi-Abholung. Deshalb bekommt jede Kategorie eigene Kriterien, Datenquellen und Mindestanforderungen.", points: [["Eigene Kriterienmodelle", "Bahn, Bus und Taxi werden getrennt bewertet."], ["Dokumentierte Quellen", "Herkunft, Lizenz und Aktualität jeder Quelle sind nachvollziehbar."], ["Keine Scheingenauigkeit", "Ohne ausreichende Daten erscheint kein Score."]], image: img.regional, bubbles: [{ icon: "filter", title: "Kategorie gewählt", text: "Regionalverkehr" }, { icon: "info", title: "Datenlage geprüft", text: "Vor jeder Anzeige" }] },
      { type: "cards", cols: 2, tone: "sand", eyebrow: "Geplant", title: "Weitere Angebote", text: "Diese Kategorien sind vorgesehen. Bewertungen dafür sind noch nicht verfügbar.", items: [
        { icon: "car", badge: "Geplant", title: "Autovermietung", text: "Mietwagen mit Kriterien wie Fahrzeugzustand, Abholung und Preis-Transparenz." },
        { icon: "user", badge: "Geplant", title: "Chauffeurdienste", text: "Fahrdienste mit Fahrer, bewertet nach Zuverlässigkeit und Service." },
      ] },
      { type: "faq", title: "Häufige Fragen", items: [
        ["Warum werden Kategorien getrennt bewertet?", "Weil Leistung je Verkehrsmittel unterschiedlich gemessen wird. Ein gemeinsamer Wert für alle Kategorien wäre irreführend."],
        ["Kann ein Anbieter in mehreren Kategorien vorkommen?", "Ja. Ein Unternehmen mit Bahn- und Busangeboten wird in jeder Kategorie getrennt eingeordnet."],
        ["Warum sehe ich noch keine Scores?", "Ein Score erscheint erst, wenn Datenquellen angebunden und Mindestanforderungen erfüllt sind."],
      ] },
      scoreCta,
    ],
  },
  {
    path: "mobilitaet/bahn/",
    description: "Bahn bei MOVORA: Fernverkehr, Regionalverkehr und S-Bahn nachvollziehbar eingeordnet.",
    sections: [
      { type: "hero", badge: "Bahn", title: "Bahn – auf der Schiene durch Deutschland", lead: "Fernverkehr, Regionalverkehr und S-Bahn haben unterschiedliche Aufgaben. MOVORA bewertet sie deshalb in eigenen Kategorien mit passenden Kriterien.", image: img.longDistance, bubbles: [{ icon: "clock", title: "Pünktlichkeit", text: "Aus Echtzeitdaten geplant" }, { icon: "access", title: "Barrierefreiheit", text: "Eigenes Kriterium" }], actions: [{ label: "Fernverkehr", href: "mobilitaet/fernverkehr/" }, { label: "Regionalverkehr", href: "mobilitaet/regionalverkehr/" }] },
      { type: "cards", eyebrow: "Kategorien", title: "Drei Arten, Bahn zu fahren", items: [
        { icon: "train", title: "Fernverkehr", text: "Schnelle Verbindungen zwischen Metropolen, oft mit Reservierung.", href: "mobilitaet/fernverkehr/" },
        { icon: "route", title: "Regionalverkehr", text: "Regionalexpress und Regionalbahn im täglichen Pendelverkehr.", href: "mobilitaet/regionalverkehr/" },
        { icon: "pin", title: "S-Bahn", text: "Dichte Takte in Ballungsräumen, als eigene Kategorie bewertet.", href: "mobilitaet/s-bahn/", linkLabel: "Mehr zur S-Bahn" },
      ] },
      { type: "table", tone: "blue", eyebrow: "Operational Score", title: "Betriebskriterien für die Bahn", text: "Ein fachlicher Entwurf. Gewichtungen sind nicht freigegeben.", caption: "Geplante Betriebskriterien Bahn", head: ["Kriterium", "Mögliche Datenquelle", "Status"], rows: operational.rail.map((criterion) => [criterion, railSource(criterion), "In Vorbereitung"]) },
      { type: "split", reverse: true, eyebrow: "Datenquellen", title: "Offizielle Daten statt Schätzungen", text: "Für die Bahn sind offizielle Fahrplan- und Betriebsdaten vorgesehen. Jede Quelle wird mit Herkunft, Lizenz und Aktualisierungsintervall dokumentiert.", points: ["Soll-Fahrpläne über DELFI und GTFS Deutschland", "Betriebsdaten über offizielle Schnittstellen", "Keine Scraper, keine umgangenen Zugangsbeschränkungen"], image: img.kitTrain, bubbles: [{ icon: "database", title: "Quelle dokumentiert", text: "Herkunft und Lizenz" }, { icon: "refresh", title: "Aktualität", text: "Datenstand sichtbar" }], actions: [{ label: "Alle Datenquellen", href: "score/datenquellen/" }] },
      { type: "scoreTrio", tone: "gray", title: "Aktueller Stand der Bahn-Scores" },
      { type: "faq", title: "Häufige Fragen zur Bahn", items: [
        ["Wird die S-Bahn getrennt bewertet?", "Ja. Die S-Bahn ist eine eigene Kategorie. Sie nutzt das Kriterienmodell für Regionalverkehr und S-Bahn, wird aber getrennt eingeordnet."],
        ["Zählen Verspätungen durch Bauarbeiten mit?", "Wie geplante Baustellen behandelt werden, legt die Methodik fest. Die Regel wird vor einer Veröffentlichung dokumentiert."],
        ["Kann ich eine Zugfahrt bewerten?", "Ja, sobald Bewertungen freigeschaltet sind. Der Ablauf ist bereits als Vorschau sichtbar."],
      ] },
      { type: "related", title: "Weiterlesen", links: [["mobilitaet/fernverkehr/", "Fernverkehr"], ["mobilitaet/regionalverkehr/", "Regionalverkehr"], ["score/kriterien/", "Alle Einzelkriterien"], ["bewertungen/schreiben/", "Bewertung schreiben"]] },
      scoreCta,
    ],
  },
  mobilityPage({
    slug: "fernverkehr", short: "Fernverkehr", model: "rail", sourceFor: railSource, badge: "Bahn · Fernverkehr",
    title: "Fernverkehr", lead: "Hochgeschwindigkeits- und Intercity-Züge verbinden Metropolen. Hier zählen Pünktlichkeit, Anschlüsse und Komfort auf langen Strecken.",
    description: "Fernverkehr bei MOVORA: Kriterien, Datenquellen und Bewertungen für Fernzüge in Deutschland.",
    image: img.longDistance, bubbles: [{ icon: "clock", title: "Pünktlichkeit", text: "Planwert und Ist-Wert" }, { icon: "route", title: "Anschlüsse", text: "Erreicht oder verpasst" }],
    overviewTitle: "Was den Fernverkehr ausmacht", overviewText: "Lange Strecken, wenige Halte und hohe Erwartungen an Information und Komfort.",
    features: [
      { icon: "clock", title: "Lange Strecken", text: "Verspätungen summieren sich über viele Kilometer. Anschlüsse werden dadurch besonders wichtig." },
      { icon: "info", title: "Information unterwegs", text: "Rechtzeitige Hinweise zu Gleiswechseln und Anschlüssen prägen das Reiseerlebnis." },
      { icon: "star", title: "Komfort", text: "Sitzplatz, Sauberkeit und Ruhe spielen auf langen Fahrten eine größere Rolle." },
    ],
    providerTitle: "Wer im Fernverkehr fährt", providerText: "In Deutschland wird der Fernverkehr vor allem von DB Fernverkehr betrieben. Daneben gibt es weitere Anbieter wie FlixTrain.",
    providerPoints: ["Aufnahme ins Verzeichnis nach Prüfung", "Keine Bewertung ohne ausreichende Datenbasis"], secondImage: img.kitTrain,
    faq: [
      ["Ab wann gilt ein Fernzug als verspätet?", "Die Schwelle legt die Methodik fest. Sie wird veröffentlicht, bevor Pünktlichkeitswerte erscheinen."],
      ["Werden verpasste Anschlüsse berücksichtigt?", "Ja, die Anschlusszuverlässigkeit ist als eigenes Kriterium vorgesehen."],
      ["Wie aktuell sind die Daten?", "Jede Anzeige nennt den Datenstand. Veraltete Daten senken die Konfidenz."],
    ],
    related: mobilityRelated("mobilitaet/fernverkehr/"),
  }),
  mobilityPage({
    slug: "regionalverkehr", short: "Regionalverkehr", model: "regional", sourceFor: railSource, badge: "Bahn · Regionalverkehr",
    title: "Regionalverkehr", lead: "Regionalexpress, Regionalbahn und S-Bahn bringen täglich Menschen zur Arbeit, zur Schule und nach Hause. Verlässlichkeit im Alltag steht im Mittelpunkt.",
    description: "Regionalverkehr und S-Bahn bei MOVORA: Kriterien, Datenquellen und Bewertungen.",
    image: img.regional, bubbles: [{ icon: "calendar", title: "Pendelalltag", text: "Jeden Tag verlässlich?" }, { icon: "access", title: "Barrierefrei", text: "Einstieg und Station" }],
    overviewTitle: "Was den Regionalverkehr ausmacht", overviewText: "Dichte Takte, viele Halte und viele unterschiedliche Betreiber im Auftrag der Länder.",
    features: [
      { icon: "calendar", title: "Alltagsverkehr", text: "Viele Fahrgäste fahren täglich dieselbe Strecke. Ausfälle wirken sich direkt auf den Alltag aus." },
      { icon: "building", title: "Viele Betreiber", text: "Netze werden ausgeschrieben. Ein Betreiber kann sich je Region unterscheiden." },
      { icon: "access", title: "Zugang für alle", text: "Stufenloser Einstieg und klare Informationen sind besonders wichtig." },
    ],
    providerTitle: "Wer im Regionalverkehr fährt", providerText: "Neben DB Regio fahren zahlreiche weitere Eisenbahnverkehrsunternehmen im Auftrag der Länder, zum Beispiel Transdev, Go-Ahead, National Express oder Netinera.",
    providerPoints: ["Bewertung je Netz und Betreiber vorgesehen", "Vergleich nur innerhalb des Regionalverkehrs"], secondImage: img.station,
    faq: [
      ["Wird nach Netz oder nach Unternehmen bewertet?", "Vorgesehen ist beides: je Unternehmen und, wo Daten es erlauben, je Netz."],
      ["Gehört die S-Bahn dazu?", "Die S-Bahn nutzt dasselbe Kriterienmodell, wird aber als eigene Kategorie eingeordnet."],
      ["Was passiert bei Schienenersatzverkehr?", "Wie Ersatzverkehre gewertet werden, regelt die Methodik. Die Regel wird vorab veröffentlicht."],
    ],
    related: mobilityRelated("mobilitaet/regionalverkehr/"),
  }),
  mobilityPage({
    slug: "s-bahn", short: "S-Bahn", model: "regional", sourceFor: railSource, badge: "Bahn · S-Bahn",
    title: "S-Bahn", lead: "S-Bahnen verbinden Städte mit ihrem Umland in dichtem Takt. Für Fahrgäste zählen ein verlässlicher Takt, Anschlüsse und gute Information bei Störungen.",
    description: "S-Bahn bei MOVORA: Kriterien, Datenquellen und Bewertungen für S-Bahn-Netze.",
    image: img.station, bubbles: [{ icon: "clock", title: "Takt", text: "Regelmäßig unterwegs?" }, { icon: "info", title: "Störungen", text: "Rechtzeitig informiert?" }],
    overviewTitle: "Was die S-Bahn ausmacht", overviewText: "Hohe Fahrgastzahlen, dichte Takte und viele Umstiege in Ballungsräumen.",
    features: [
      { icon: "clock", title: "Dichter Takt", text: "Bei kurzen Takten zählt die Regelmäßigkeit oft mehr als einzelne Minuten." },
      { icon: "route", title: "Umstiege", text: "Viele Fahrten enden nicht an der S-Bahn. Anschlüsse sind deshalb ein eigenes Kriterium." },
      { icon: "access", title: "Stufenloser Zugang", text: "Aufzüge und Bahnsteighöhen entscheiden über die Nutzbarkeit für alle." },
    ],
    providerTitle: "Wer S-Bahnen betreibt", providerText: "S-Bahn-Netze werden im Auftrag der Länder und Verbünde betrieben, häufig durch Gesellschaften der DB, teilweise auch durch andere Eisenbahnverkehrsunternehmen.",
    providerPoints: ["Bewertung je Netz und Betreiber vorgesehen", "Linien wie S1 oder S8 erhalten eigene Linienprofile"], secondImage: img.regional,
    faq: [
      ["Wird jede S-Bahn-Linie einzeln bewertet?", "Linien erhalten eigene Profile. Ein Linienscore erscheint nur mit ausreichender Datenbasis für genau diese Linie."],
      ["Gilt der Unternehmensscore auch für jede Linie?", "Nein. Unternehmens- und Linienbewertungen werden getrennt berechnet."],
      ["Gibt es Live-Abfahrten?", "Nur wenn eine echte Echtzeitquelle angebunden ist. Bisher ist keine angebunden."],
    ],
    related: mobilityRelated("mobilitaet/s-bahn/"),
  }),
  {
    path: "mobilitaet/bus/",
    description: "Bus bei MOVORA: Fernbus und Regionalbus nachvollziehbar eingeordnet.",
    sections: [
      { type: "hero", badge: "Bus", title: "Bus – flexibel auf der Straße", lead: "Fernbusse verbinden Städte, Regionalbusse erschließen Stadt und Land. Beide brauchen eigene Kriterien, weil Fahrgäste Unterschiedliches erwarten.", image: img.busCity, bubbles: [{ icon: "bus", title: "Zwei Kategorien", text: "Fernbus und Regionalbus" }, { icon: "clock", title: "Regelmäßigkeit", text: "Takt eingehalten?" }], actions: [{ label: "Fernbus", href: "mobilitaet/fernbus/" }, { label: "Regionalbus", href: "mobilitaet/regionalbus/" }] },
      { type: "cards", cols: 2, eyebrow: "Kategorien", title: "Zwei Arten, Bus zu fahren", items: [
        { icon: "route", title: "Fernbus", text: "Reisen über weite Strecken mit Buchung und festem Sitzplatz.", href: "mobilitaet/fernbus/" },
        { icon: "pin", title: "Regionalbus", text: "Linienverkehr mit Haltestellen in Stadt und Land, meist im Verbundtarif.", href: "mobilitaet/regionalbus/" },
      ] },
      { type: "table", tone: "blue", eyebrow: "Operational Score", title: "Betriebskriterien für den Bus", text: "Ein fachlicher Entwurf. Gewichtungen sind nicht freigegeben.", caption: "Geplante Betriebskriterien Bus", head: ["Kriterium", "Mögliche Datenquelle", "Status"], rows: operational.bus.map((criterion) => [criterion, busSource(criterion), "In Vorbereitung"]) },
      { type: "split", eyebrow: "Daten", title: "Fahrpläne aus offiziellen Quellen", text: "Soll-Fahrpläne vieler Verkehrsverbünde liegen als GTFS vor. Echtzeitdaten sind nicht überall verfügbar. Wo sie fehlen, bleibt das Kriterium offen und die Konfidenz sinkt.", points: ["Fehlende Echtzeitdaten werden nicht geschätzt", "Datenabdeckung wird je Anbieter angezeigt"], image: img.kitBus, bubbles: [{ icon: "database", title: "GTFS", text: "Soll-Fahrplan" }, { icon: "info", title: "Echtzeit", text: "Nur wo verfügbar" }] },
      { type: "scoreTrio", tone: "gray", title: "Aktueller Stand der Bus-Scores" },
      { type: "related", title: "Weiterlesen", links: [["mobilitaet/fernbus/", "Fernbus"], ["mobilitaet/regionalbus/", "Regionalbus"], ["score/kriterien/", "Alle Einzelkriterien"], ["score/datenquellen/", "Datenquellen"]] },
      scoreCta,
    ],
  },
  mobilityPage({
    slug: "fernbus", short: "Fernbus", model: "coach", sourceFor: busSource, badge: "Bus · Fernbus",
    title: "Fernbus", lead: "Fernbusse verbinden Städte im ganzen Land und darüber hinaus. Für Reisende zählen Pünktlichkeit, Komfort und ein faires Preis-Leistungs-Verhältnis.",
    description: "Fernbus bei MOVORA: Kriterien, Datenquellen und Bewertungen für Fernbusreisen.",
    image: img.coach, bubbles: [{ icon: "clock", title: "Ankunft", text: "Wie geplant?" }, { icon: "card", title: "Preis-Leistung", text: "Community-Kriterium" }],
    overviewTitle: "Was den Fernbus ausmacht", overviewText: "Buchbare Fahrten, lange Strecken und Haltestellen an zentralen Punkten.",
    features: [
      { icon: "card", title: "Buchung", text: "Fahrten werden vorab gebucht. Transparente Preise sind deshalb ein wichtiges Kriterium." },
      { icon: "clock", title: "Straßenverkehr", text: "Stau und Baustellen beeinflussen die Pünktlichkeit stärker als bei der Bahn." },
      { icon: "star", title: "Komfort", text: "Sitzplatz, Sauberkeit und Pausen prägen lange Fahrten." },
    ],
    providerTitle: "Wer im Fernbusmarkt fährt", providerText: "Der deutsche Fernbusmarkt wird von FlixBus geprägt. Daneben gibt es weitere Anbieter wie BlaBlaCar Bus.",
    providerPoints: ["Aufnahme ins Verzeichnis nach Prüfung", "Bewertung erst mit ausreichender Datenbasis"], secondImage: img.kitBus,
    faq: [
      ["Werden Partnerunternehmen getrennt bewertet?", "Fernbusmarken arbeiten oft mit Partnerbetrieben. Bewertet wird zunächst das Angebot unter der Marke, die Fahrgäste buchen."],
      ["Gibt es Echtzeitdaten für Fernbusse?", "Nicht immer öffentlich. Ohne belastbare Daten bleibt die Pünktlichkeit offen."],
      ["Zählen internationale Fahrten mit?", "Zunächst werden Fahrten innerhalb Deutschlands betrachtet."],
    ],
    related: mobilityRelated("mobilitaet/fernbus/"),
  }),
  mobilityPage({
    slug: "regionalbus", short: "Regionalbus", model: "bus", sourceFor: busSource, badge: "Bus · Regionalbus",
    title: "Regionalbus", lead: "Regional- und Stadtbusse sind für viele Orte die wichtigste Verbindung. Entscheidend sind ein verlässlicher Takt, gute Information und ein barrierefreier Einstieg.",
    description: "Regionalbus bei MOVORA: Kriterien, Datenquellen und Bewertungen für Linienbusse.",
    image: img.regionalBus, bubbles: [{ icon: "access", title: "Niederflur", text: "Einstieg ohne Stufe" }, { icon: "calendar", title: "Takt", text: "Regelmäßigkeit zählt" }],
    overviewTitle: "Was den Regionalbus ausmacht", overviewText: "Viele Haltestellen, Verbundtarife und Fahrgäste mit sehr unterschiedlichen Bedürfnissen.",
    features: [
      { icon: "calendar", title: "Regelmäßigkeit", text: "Ein eingehaltener Takt ist oft wichtiger als die Minute bei einzelnen Fahrten." },
      { icon: "access", title: "Barrierefreiheit", text: "Niederflurfahrzeuge und ausgebaute Haltestellen machen den Bus für alle nutzbar." },
      { icon: "pin", title: "Fläche", text: "Im ländlichen Raum ist der Bus häufig die einzige öffentliche Verbindung." },
    ],
    providerTitle: "Wer Regionalbusse betreibt", providerText: "Regionalbusse werden von kommunalen Verkehrsunternehmen und von privaten Betreibern wie DB Regio Bus oder Transdev gefahren, meist im Auftrag von Landkreisen und Verbünden.",
    providerPoints: ["Viele lokale Unternehmen", "Unternehmen können ihr Profil später selbst beanspruchen"], secondImage: img.busCity,
    faq: [
      ["Werden Stadtbusse auch hier eingeordnet?", "Ja. Stadt- und Regionalbusse im Linienverkehr gehören zu dieser Kategorie."],
      ["Was ist mit Rufbussen?", "Bedarfsverkehre sind als spätere Erweiterung vorgesehen."],
      ["Wie wird Barrierefreiheit gemessen?", "Über Haltestellen- und Fahrzeugdaten, wo vorhanden, und über Erfahrungen der Fahrgäste."],
    ],
    related: mobilityRelated("mobilitaet/regionalbus/"),
  }),
  mobilityPage({
    slug: "taxi", short: "Taxi", model: "taxi", sourceFor: taxiSource, badge: "Taxi",
    title: "Taxi", lead: "Für die Fahrt von Tür zu Tür zählen Abholung, Verfügbarkeit und ein nachvollziehbarer Preis. Taxi-Kriterien fließen nur ein, wenn belastbare Daten vorliegen.",
    description: "Taxi bei MOVORA: Kriterien, Datenquellen und Bewertungen für Taxiunternehmen.",
    image: img.taxi, bubbles: [{ icon: "clock", title: "Abholung", text: "Pünktlich vor Ort?" }, { icon: "card", title: "Preis-Transparenz", text: "Vorher klar?" }],
    overviewTitle: "Was das Taxi ausmacht", overviewText: "Individuelle Fahrten, lokale Unternehmen und Tarife, die von Kommunen festgelegt werden.",
    features: [
      { icon: "pin", title: "Lokal organisiert", text: "Viele kleine Unternehmen und Taxizentralen. Die Datenlage unterscheidet sich stark." },
      { icon: "card", title: "Tarife", text: "Taxitarife werden in Deutschland regional festgelegt. Bewertet wird die Transparenz, nicht der Tarif." },
      { icon: "message", title: "Beschwerden", text: "Wie mit Rückmeldungen umgegangen wird, ist ein eigenes Kriterium." },
    ],
    providerTitle: "Wer Taxifahrten anbietet", providerText: "Taxifahrten werden von lokalen Taxiunternehmen und Taxizentralen angeboten. Vermittlungsplattformen und Mietwagen mit Fahrer werden getrennt betrachtet.",
    providerPoints: ["Taxi und Mietwagen werden nicht vermischt", "Chauffeurdienste sind als eigene Kategorie geplant"], secondImage: img.station,
    faq: [
      ["Warum gibt es für Taxis noch keinen Operational Score?", "Weil es kaum öffentliche Betriebsdaten gibt. Kriterien fließen erst ein, wenn belastbare Daten vorliegen."],
      ["Wird der Fahrpreis bewertet?", "Nein. Bewertet wird, ob der Preis vorab transparent war und zur Fahrt passte."],
      ["Kann ich einen einzelnen Fahrer bewerten?", "Nein. Bewertet werden Unternehmen. Personenbezogene Angaben werden nicht veröffentlicht."],
    ],
    related: mobilityRelated("mobilitaet/taxi/"),
  }),

  {
    path: "mobilitaet/vermietung/",
    description: "Vermietung und Sharing bei MOVORA: Autovermietung, Transporter, Carsharing, Fahrrad- und E-Scooter-Verleih.",
    sections: [
      { type: "hero", badge: "Vermietung & Sharing", title: "Vermietung und Sharing", lead: "Mietwagen, Transporter, Carsharing, Fahrräder oder E-Scooter: Diese Angebote haben keine Fahrpläne, aber eigene Qualitätsmerkmale. MOVORA ordnet sie getrennt vom Linienverkehr ein.", image: img.taxi, bubbles: [{ icon: "car", title: "Eigene Kategorie", text: "Getrennt vom ÖPNV" }, { icon: "card", title: "Preis-Transparenz", text: "Ohne versteckte Kosten?" }], actions: [{ label: "Anbieter entdecken", href: "anbieter/" }, { label: "Anbieter vorschlagen", href: "beitragen/" }] },
      { type: "cards", eyebrow: "Kategorien", title: "Was dazugehört", items: [
        { icon: "car", title: "Autovermietung", text: "Pkw-Vermietung an Stationen, Flughäfen und Bahnhöfen." },
        { icon: "bus", title: "Transportervermietung", text: "Transporter und Kleinlaster für Umzüge und Gewerbe." },
        { icon: "route", title: "Carsharing", text: "Stationsbasiert oder frei im Stadtgebiet." },
        { icon: "bike", title: "Fahrradverleih", text: "Fahrräder und Pedelecs zum Ausleihen." },
        { icon: "target", title: "E-Scooter-Verleih", text: "Elektrische Tretroller im Stadtgebiet." },
        { icon: "pin", title: "Wohnmobilvermietung", text: "Wohnmobile und Campervans." },
      ] },
      { type: "table", tone: "blue", eyebrow: "Kriterienvorschlag", title: "Woran Vermietung gemessen werden soll", text: "Ein Vorschlag für eine spätere Methodik-Version. Vermietung ist nicht Teil der Methodik v1.0.", caption: "Vorgeschlagene Kriterien für Vermietung und Sharing", head: ["Kriterium", "Mögliche Datenquelle", "Status"], rows: [["Preis- und Tariftransparenz", "Community-Bewertungen", "Vorschlag"], ["Transparenz bei Zusatzkosten", "Community-Bewertungen", "Vorschlag"], ["Fahrzeugzustand", "Community-Bewertungen", "Vorschlag"], ["Verfügbarkeit", "Nur mit belastbaren Anbieterdaten", "Vorschlag"], ["Buchungsprozess", "Community-Bewertungen", "Vorschlag"], ["Abholung und Rückgabe", "Community-Bewertungen", "Vorschlag"], ["Kundenservice", "Community-Bewertungen", "Vorschlag"]] },
      { type: "split", eyebrow: "Regeln", title: "Unternehmen und Fahrzeug bleiben getrennt", text: "Ein Unternehmensscore gilt nicht automatisch für jedes Mietfahrzeug. Plattformen wie Vermittlungs-Apps werden von den ausführenden Betrieben unterschieden.", points: [["Plattform ist nicht Betreiber", "Eine Vermittlungs-App besitzt die Fahrzeuge nicht automatisch."], ["Flotte zusammengefasst", "Flotten erscheinen als Übersicht ohne Kennzeichen."], ["Belegte Angaben", "Jede Flottenangabe nennt Quelle und Stand."]], image: img.station, bubbles: [{ icon: "building", title: "Unternehmen", text: "Eigenes Profil" }, { icon: "car", title: "Flotte", text: "Ohne Kennzeichen" }] },
      { type: "related", title: "Weitere Mobilitätsarten", links: [["mobilitaet/taxi/", "Taxi"], ["mobilitaet/fernbus/", "Fernbus"], ["mobilitaet/", "Alle Mobilitätsarten"], ["beitragen/", "Anbieter vorschlagen"]] },
    ],
  },

  // Anbieter
  {
    path: "anbieter/",
    script: "main",
    description: "Finde Mobilitätsanbieter im MOVORA-Verzeichnis und sieh, welche Daten hinter einer Bewertung stehen.",
    sections: [
      { type: "hero", badge: "Anbieterverzeichnis", title: "Anbieter finden", lead: "Das Verzeichnis zeigt veröffentlichte Einträge aus dem MOVORA-Katalog. Fehlen Daten, bleibt die Bewertung offen.", image: img.kitTrain, bubbles: [{ icon: "search", title: "Suchen", text: "Nach Name oder Stadt" }, { icon: "shield", title: "Geprüfte Einträge", text: "Nur veröffentlichte Daten" }], actions: [{ label: "Zum Verzeichnis", href: "#verzeichnis" }, { label: "Anbieter vergleichen", href: "anbieter/vergleichen/" }] },
      { type: "catalog", anchor: "verzeichnis", title: "Das Verzeichnis", text: "Suche nach einem Anbieter oder einer Stadt. Die Einträge werden live aus dem Katalog geladen." },
      { type: "cards", tone: "blue", eyebrow: "Nach Kategorie", title: "Anbieter nach Mobilitätsart", items: [
        { icon: "train", title: "Bahn", text: "Fernverkehr, Regionalverkehr und S-Bahn.", href: "mobilitaet/bahn/" },
        { icon: "bus", title: "Bus", text: "Fernbusse und Regionalbusse.", href: "mobilitaet/bus/" },
        { icon: "taxi", title: "Taxi", text: "Taxiunternehmen und Taxizentralen.", href: "mobilitaet/taxi/" },
      ] },
      { type: "cards", eyebrow: "Mehr entdecken", title: "Profile, Vergleiche und Bestenlisten", items: [
        { icon: "file", title: "Anbieterprofil", text: "So ist ein Profil aufgebaut: Scores, Kriterien, Quellen und Bewertungen.", href: "anbieter/profil/", linkLabel: "Profil-Aufbau ansehen" },
        { icon: "scale", title: "Vergleichen", text: "Anbieter derselben Kategorie nebeneinander betrachten.", href: "anbieter/vergleichen/", linkLabel: "Zum Vergleich" },
        { icon: "trophy", title: "Top-Anbieter", text: "Bestenlisten erscheinen erst mit belastbarer Datenbasis.", href: "anbieter/top/", linkLabel: "Zu den Top-Anbietern" },
      ] },
      { type: "steps", tone: "sand", eyebrow: "Aufnahme", title: "Wie ein Anbieter ins Verzeichnis kommt", items: [
        ["Vorschlag", "Unternehmen werden aus offiziellen Quellen übernommen oder von Nutzern vorgeschlagen."],
        ["Prüfung", "MOVORA prüft Name, Kategorie und Tätigkeitsgebiet."],
        ["Veröffentlichung", "Der Eintrag erscheint ohne Score, bis genug Daten vorliegen."],
        ["Beanspruchen", "Das Unternehmen kann sein Profil verifizieren und ergänzen."],
      ] },
      { type: "cta", title: "Ein Anbieter fehlt?", text: "Eine Möglichkeit, Unternehmen zur Prüfung vorzuschlagen, ist geplant und noch nicht verfügbar.", actions: [{ label: "Mehr für Unternehmen", href: "unternehmen/" }, { label: "Kontakt", href: "ueber-uns/kontakt/" }] },
    ],
  },
  {
    path: "anbieter/profil/",
    script: "entity",
    entity: "company",
    description: "So ist ein MOVORA-Anbieterprofil aufgebaut: Scores, Einzelkriterien, Datenquellen und Bewertungen.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Anbieterprofil", lead: "So zeigt MOVORA ein Unternehmen: drei Scores, Einzelkriterien, Datenabdeckung, Konfidenz, Quellen und Bewertungen. Diese Vorlage enthält keine echten Werte.", image: img.regional, bubbles: [{ icon: "verified", title: "Profil verifiziert", text: "Beispielzustand" }, { icon: "info", title: "Datenlage", text: "Nicht genug Daten" }], actions: [{ label: "Zum Verzeichnis", href: "anbieter/" }, { label: "Profil beanspruchen", href: "unternehmen/profil-beanspruchen/" }] },
      { type: "facts", title: "Steckbrief", text: "Stammdaten eines Profils. In dieser Vorlage sind keine Daten hinterlegt.", items: [["Kategorie", "Nicht festgelegt"], ["Tätigkeitsgebiet", "Nicht festgelegt"], ["Datenstand", "Keine Daten"], ["Profilstatus", "Vorlage"]] },
      { type: "scoreTrio", tone: "blue", eyebrow: "Scores", title: "Overall, Operational und Community", text: "Liegen zu wenige Daten vor, zeigt MOVORA statt einer Zahl den Hinweis „Nicht genug Daten“." },
      { type: "table", eyebrow: "Einzelkriterien", title: "Jedes Kriterium einzeln sichtbar", text: "Nicht messbare Kriterien werden ausgeschlossen und begründet, nie mit 0 bewertet.", caption: "Beispielansicht der Einzelkriterien, ohne Werte", head: ["Kriterium", "Wert", "Datenpunkte", "Quelle"], rows: operational.rail.slice(0, 5).map((criterion) => [criterion, "Keine Daten", "—", "—"]) },
      { type: "facts", tone: "gray", eyebrow: "Transparenz", title: "Datenabdeckung und Konfidenz", text: "Konfidenz beschreibt die Belastbarkeit der Daten, nicht die Qualität des Unternehmens.", items: [["Datenabdeckung", "Nicht bestimmt"], ["Konfidenz", "Nicht bestimmt"], ["Unabhängige Quellen", "Keine Daten"], ["Methodik-Version", "Entwurf"]] },
      { type: "states", eyebrow: "Bewertungen", title: "Erfahrungen von Fahrgästen", items: [["neutral", "Noch keine Bewertungen", "Noch keine Erfahrungen", "Sobald Bewertungen geprüft sind, erscheinen sie hier."], ["info", "Wird geladen", "Bewertungen werden geladen", "So sieht der Ladezustand aus."], ["error", "Fehler", "Bewertungen nicht verfügbar", "So sieht ein Fehlerzustand aus. Ein erneuter Versuch ist möglich."]] },
      { type: "related", title: "Weiter", links: [["anbieter/vergleichen/", "Anbieter vergleichen"], ["score/methodik/", "Berechnungsmethodik"], ["score/datenquellen/", "Datenquellen"], ["bewertungen/schreiben/", "Bewertung schreiben"]] },
    ],
  },
  {
    path: "anbieter/vergleichen/",
    description: "Anbieter derselben Mobilitätsart bei MOVORA vergleichen.",
    sections: [
      { type: "hero", badge: "Vergleich", title: "Anbieter vergleichen", lead: "Stelle bis zu drei Anbieter derselben Kategorie nebeneinander. Verglichen wird nur, was mit derselben Methodik gemessen wurde.", image: img.coach, bubbles: [{ icon: "scale", title: "Gleiche Kategorie", text: "Fair vergleichen" }, { icon: "info", title: "Datenlage", text: "Je Anbieter sichtbar" }] },
      { type: "form", title: "Vergleich zusammenstellen", text: "Wähle Kategorie und Anbieter. Die Vergleichsfunktion ist noch nicht verfügbar.", submit: "Vergleich anzeigen", fields: [
        { id: "vergleich-kategorie", label: "Kategorie", type: "select", options: ["Fernverkehr", "Regionalverkehr", "Fernbus", "Regionalbus", "Taxi"], required: true, wide: true },
        { id: "vergleich-a", label: "Erster Anbieter", required: true },
        { id: "vergleich-b", label: "Zweiter Anbieter", required: true },
        { id: "vergleich-c", label: "Dritter Anbieter" },
      ] },
      { type: "table", tone: "blue", eyebrow: "Vorlage", title: "So sieht ein Vergleich aus", text: "Ohne ausreichende Daten bleiben die Felder leer. Es werden keine Beispielwerte angezeigt.", caption: "Vergleichsvorlage ohne Daten", head: ["", "Anbieter A", "Anbieter B", "Anbieter C"], rows: [["Overall Score", "Keine Daten", "Keine Daten", "Keine Daten"], ["Operational Score", "Keine Daten", "Keine Daten", "Keine Daten"], ["Community Score", "Keine Daten", "Keine Daten", "Keine Daten"], ["Konfidenz", "Nicht bestimmt", "Nicht bestimmt", "Nicht bestimmt"], ["Datenstand", "—", "—", "—"]] },
      { type: "cards", eyebrow: "Regeln", title: "Damit Vergleiche fair bleiben", items: [
        { icon: "filter", title: "Nur gleiche Kategorien", text: "Ein Fernzug wird nicht mit einem Regionalbus verglichen." },
        { icon: "file", title: "Gleiche Methodik-Version", text: "Werte aus unterschiedlichen Methodik-Versionen werden nicht gegenübergestellt." },
        { icon: "eye", title: "Konfidenz sichtbar", text: "Neben jedem Wert steht, wie belastbar die Datenbasis ist." },
      ] },
      { type: "related", title: "Weiter", links: [["anbieter/", "Alle Anbieter"], ["anbieter/top/", "Top-Anbieter"], ["score/kriterien/", "Einzelkriterien"], ["score/methodik/", "Methodik"]] },
    ],
  },
  {
    path: "anbieter/top/",
    description: "Top-Anbieter bei MOVORA: Bestenlisten je Kategorie, sobald belastbare Daten vorliegen.",
    sections: [
      { type: "hero", badge: "Bestenlisten", title: "Top-Anbieter", lead: "Bestenlisten zeigen die stärksten Anbieter je Kategorie. Sie erscheinen erst, wenn genug Anbieter einer Kategorie die Mindestanforderungen an Daten erfüllen.", image: img.longDistance, bubbles: [{ icon: "trophy", title: "Je Kategorie", text: "Keine Gesamtliste" }, { icon: "lock", title: "Nicht käuflich", text: "Platzierungen sind unabhängig" }] },
      { type: "states", title: "Aktueller Stand", items: [["neutral", "Noch keine Rankings", "Noch keine Bestenliste veröffentlicht", "Für keine Kategorie liegen bisher ausreichend geprüfte Daten vor."]] },
      { type: "cards", cols: 4, tone: "blue", eyebrow: "Kategorien", title: "Geplante Bestenlisten", items: [
        { icon: "train", badge: "Geplant", title: "Fernverkehr", text: "Bestenliste der Fernverkehrsanbieter.", href: "mobilitaet/fernverkehr/", linkLabel: "Zur Kategorie" },
        { icon: "route", badge: "Geplant", title: "Regionalverkehr", text: "Bestenliste je Betreiber und Netz.", href: "mobilitaet/regionalverkehr/", linkLabel: "Zur Kategorie" },
        { icon: "bus", badge: "Geplant", title: "Fernbus", text: "Bestenliste der Fernbusanbieter.", href: "mobilitaet/fernbus/", linkLabel: "Zur Kategorie" },
        { icon: "pin", badge: "Geplant", title: "Regionalbus", text: "Bestenliste je Region.", href: "mobilitaet/regionalbus/", linkLabel: "Zur Kategorie" },
      ] },
      { type: "steps", eyebrow: "Regeln", title: "Wann ein Anbieter in eine Bestenliste kommt", items: [
        ["Mindestdaten erfüllt", "Genug Datenpunkte aus unabhängigen Quellen im Erhebungszeitraum."],
        ["Overall Score veröffentlicht", "Operational und Community Score sind ausreichend belegt."],
        ["Konfidenz ausgewiesen", "Die Belastbarkeit steht neben jeder Platzierung."],
        ["Versioniert", "Jede Liste nennt Methodik-Version und Berechnungszeitpunkt."],
      ] },
      { type: "related", title: "Weiter", links: [["score/rankings/", "Wie Rankings entstehen"], ["anbieter/vergleichen/", "Anbieter vergleichen"], ["anbieter/", "Alle Anbieter"]] },
      scoreCta,
    ],
  },

  // Linien & Strecken
  {
    path: "linien/",
    description: "Linien und Strecken bei MOVORA: Linienprofile, Haltestellen, Streckenkarten und Fahrten.",
    sections: [
      { type: "hero", badge: "Linien & Strecken", title: "Linien und Strecken verstehen", lead: "Eine Linie ist ein eigenes Mobilitätsobjekt: mit Betreiber, Haltestellen, Fahrplan und Qualität. MOVORA zeigt nur, was durch Daten belegt ist.", image: img.regional, bubbles: [{ icon: "route", title: "Linienverlauf", text: "Nur aus Geodaten" }, { icon: "clock", title: "Fahrplan", text: "Planmäßig oder Echtzeit, immer gekennzeichnet" }], actions: [{ label: "Linienprofil ansehen", href: "linien/profil/" }, { label: "Linien über Anbieter finden", href: "anbieter/" }, { label: "Haltestellen", href: "linien/haltestellen/" }] },
      { type: "cards", eyebrow: "Ordnung", title: "Unternehmen, Linie, Fahrt und Fahrzeug", text: "Diese Ebenen werden nie vermischt. Eine Unternehmensbewertung ist keine Linienbewertung.", cols: 4, items: [
        { icon: "building", title: "Unternehmen", text: "Betreibt Linien und besitzt Fahrzeuge.", href: "anbieter/", linkLabel: "Zu den Anbietern" },
        { icon: "route", title: "Linie", text: "Regelmäßiges Angebot, zum Beispiel eine S-Bahn- oder Buslinie.", href: "linien/profil/", linkLabel: "Linienprofil" },
        { icon: "calendar", title: "Fahrt", text: "Eine konkrete Durchführung zu einer bestimmten Zeit.", href: "linien/fahrt/", linkLabel: "Fahrt-Ansicht" },
        { icon: "bus", title: "Fahrzeug", text: "Modell oder konkretes Fahrzeug mit Kennung.", href: "fahrzeuge/", linkLabel: "Zu den Fahrzeugen" },
      ] },
      { type: "table", tone: "blue", eyebrow: "Kennzeichnung", title: "Welche Art von Daten du siehst", text: "Jede Zeit- und Statusangabe trägt eine dieser Kennzeichnungen.", caption: "Datenarten bei Fahrplan- und Statusangaben", head: ["Kennzeichnung", "Bedeutung", "Aktueller Stand"], rows: [["Planmäßig", "Aus dem veröffentlichten Soll-Fahrplan", "Linien, Haltestellen und Verläufe aus DELFI importiert"], ["Echtzeit", "Aus einer angebundenen Echtzeitquelle", "Nicht angebunden"], ["Historisch", "Gemessene Werte vergangener Fahrten", "Keine Daten"], ["Veraltet", "Daten älter als das festgelegte Intervall", "—"]] },
      { type: "cards", eyebrow: "Bereiche", title: "Was es zu Linien geben wird", items: [
        { icon: "file", title: "Linienprofile", text: "Betreiber, Verbund, Haltestellenfolge, Takt und Qualität.", href: "linien/profil/" },
        { icon: "pin", title: "Haltestellen", text: "Position, angefahrene Linien, Ausstattung und Barrierefreiheit.", href: "linien/haltestellen/" },
        { icon: "route", title: "Streckenkarten", text: "Linienverläufe auf der Karte, wenn Geodaten vorliegen.", href: "linien/karte/" },
      ] },
      { type: "states", tone: "gray", title: "Aktueller Stand", items: [["neutral", "Importiert", "3.052 Linien aus dem DELFI-Fahrplan", "Linien, Haltestellen und Verläufe sind importiert. Sie erscheinen öffentlich, sobald das zugehörige Unternehmen geprüft und freigegeben ist."]] },
      { type: "cta", title: "Du willst jetzt eine Verbindung finden?", text: "Die Verbindungssuche leitet dich zur offiziellen Fahrplanauskunft weiter.", actions: [{ label: "Verbindung suchen", href: "verbindungen/" }, { label: "Datenquellen", href: "score/datenquellen/" }] },
    ],
  },
  {
    path: "linien/profil/",
    script: "entity",
    entity: "route",
    description: "So ist ein Linienprofil bei MOVORA aufgebaut: Betreiber, Haltestellen, Fahrplan und Qualität.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Linienprofil", lead: "So zeigt MOVORA eine Linie, etwa eine S-Bahn-, Straßenbahn- oder Buslinie. Diese Vorlage enthält keine echten Daten.", image: img.regionalBus, bubbles: [{ icon: "route", title: "Linie", text: "Beispielansicht" }, { icon: "info", title: "Fahrplan", text: "Keine Daten" }], actions: [{ label: "Haltestellenprofil", href: "linien/haltestellen/" }, { label: "Streckenkarte", href: "linien/karte/" }] },
      { type: "facts", title: "Allgemeine Angaben", items: [["Liniennummer", "—"], ["Verkehrsmittel", "Keine Daten"], ["Betreiber", "Keine Daten"], ["Verkehrsverbund", "Keine Daten"], ["Region", "Keine Daten"], ["Linienstatus", "Keine Daten"], ["Start", "—"], ["Ziel", "—"]] },
      { type: "map", tone: "gray", title: "Streckenverlauf", text: "Der Verlauf wird nur aus geprüften Geodaten gezeichnet, nie geschätzt." },
      { type: "table", title: "Haltestellen in Reihenfolge", caption: "Haltestellenfolge, keine Daten", head: ["Nr.", "Haltestelle", "Umstieg", "Barrierefrei"], rows: [["—", "Keine Daten", "—", "—"]] },
      { type: "facts", tone: "blue", title: "Fahrplan", text: "Planmäßige Angaben aus dem Soll-Fahrplan, getrennt von Echtzeitdaten.", items: [["Betriebstage", "Keine Daten"], ["Betriebszeiten", "Keine Daten"], ["Takt", "Keine Daten"], ["Fahrzeit", "Keine Daten"]] },
      { type: "scoreTrio", title: "Linienbewertung", text: "Ein Linienscore wird getrennt vom Unternehmensscore berechnet." },
      { type: "related", title: "Weiter", links: [["linien/fahrt/", "Fahrt-Ansicht"], ["fahrzeuge/modelle/", "Fahrzeugmodelle"], ["score/kriterien/", "Kriterien"], ["verbindungen/", "Verbindung suchen"]] },
    ],
  },
  {
    path: "linien/haltestellen/",
    script: "entity",
    entity: "stop",
    description: "So ist ein Haltestellenprofil bei MOVORA aufgebaut: Position, Linien, Ausstattung und Abfahrten.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Haltestellenprofil", lead: "Jede Haltestelle kann ein eigenes Profil mit Position, angefahrenen Linien, Ausstattung und Barrierefreiheit erhalten. Diese Vorlage enthält keine echten Daten.", image: img.station, bubbles: [{ icon: "pin", title: "Position", text: "Aus Geodaten" }, { icon: "access", title: "Barrierefreiheit", text: "Keine Daten" }] },
      { type: "facts", title: "Stammdaten", items: [["Name", "—"], ["Haltestellen-ID", "Keine Daten"], ["Adresse", "Keine Daten"], ["Zuständige Organisation", "Keine Daten"]] },
      { type: "map", tone: "gray", title: "Lage der Haltestelle", text: "Die Karte zeigt die Position, sobald geprüfte Koordinaten vorliegen." },
      { type: "table", title: "Angefahrene Linien", caption: "Linien an dieser Haltestelle, keine Daten", head: ["Linie", "Verkehrsmittel", "Richtung", "Betreiber"], rows: [["—", "Keine Daten", "—", "—"]] },
      { type: "states", tone: "blue", title: "Abfahrten", text: "Live-Abfahrten erscheinen nur mit einer angebundenen Echtzeitquelle.", items: [["neutral", "Keine Echtzeitquelle", "Keine Live-Abfahrten", "Für diese Haltestelle ist keine Echtzeitquelle angebunden. Es werden keine geschätzten Zeiten angezeigt."], ["info", "Planmäßig", "Fahrplan folgt", "Planmäßige Abfahrten erscheinen nach dem Import des Soll-Fahrplans."]] },
      { type: "facts", title: "Ausstattung und Barrierefreiheit", items: [["Stufenloser Zugang", "Keine Daten"], ["Aufzug", "Keine Daten"], ["Blindenleitsystem", "Keine Daten"], ["Fahrgastinformation", "Keine Daten"]] },
      { type: "related", title: "Weiter", links: [["linien/profil/", "Linienprofil"], ["linien/karte/", "Streckenkarte"], ["verbindungen/", "Verbindung suchen"]] },
    ],
  },
  {
    path: "linien/karte/",
    description: "Streckenkarten bei MOVORA: Linienverläufe und Haltestellen auf der Karte, wenn Geodaten vorliegen.",
    sections: [
      { type: "hero", badge: "Streckenkarte", title: "Linien auf der Karte", lead: "Die Streckenkarte soll Linienverläufe, Haltestellen sowie Start und Ziel zeigen. Sie wird nur aus geprüften Geodaten gezeichnet." },
      { type: "map", title: "Karte", text: "Eine gemeinsame Streckenkarte ist noch nicht verfügbar. Den Verlauf einer einzelnen Linie zeigt ihr Linienprofil, sofern Geodaten aus dem DELFI-Fahrplan vorliegen." },
      { type: "cards", tone: "blue", eyebrow: "Funktionen", title: "Was die Karte zeigen soll", items: [
        { icon: "route", badge: "Geplant", title: "Linienverläufe", text: "Aus den Geometrien der Fahrplandaten, nicht aus Vermutungen." },
        { icon: "pin", badge: "Geplant", title: "Haltestellen", text: "Markiert, mit Start und Ziel hervorgehoben." },
        { icon: "scale", badge: "Geplant", title: "Linien vergleichen", text: "Mehrere Linien nebeneinander, auch auf dem Smartphone." },
      ] },
      { type: "notice", icon: "info", title: "Technische Grundlage", text: "Die Karte soll auf der bereits im Projekt genutzten Kartenbibliothek MapLibre aufbauen. Kartenkacheln und Geodaten werden vor der Anbindung auf Lizenz und Datenschutz geprüft." },
    ],
  },
  {
    path: "linien/fahrt/",
    description: "So zeigt MOVORA eine konkrete Fahrt: geplante Zeiten, Echtzeitstatus und Fahrzeug, immer gekennzeichnet.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Fahrt-Ansicht", lead: "Eine Fahrt ist eine konkrete Durchführung einer Linie zu einem bestimmten Zeitpunkt. Planmäßige, Echtzeit- und historische Angaben werden immer getrennt gekennzeichnet.", note: "Es werden keine Beispieldaten als Live-Daten angezeigt." },
      { type: "facts", title: "Fahrt", items: [["Fahrtkennung", "—"], ["Linie", "—"], ["Start", "—"], ["Ziel", "—"], ["Geplante Abfahrt", "Keine Daten"], ["Geplante Ankunft", "Keine Daten"], ["Fahrzeug", "Nicht zugeordnet"], ["Letzte Aktualisierung", "—"]] },
      { type: "table", tone: "blue", title: "Halte dieser Fahrt", caption: "Halte mit planmäßigen und tatsächlichen Zeiten, keine Daten", head: ["Haltestelle", "Planmäßig", "Echtzeit", "Status"], rows: [["Keine Daten", "—", "Nicht angebunden", "—"]] },
      { type: "states", title: "Mögliche Zustände", items: [["neutral", "Planmäßig", "Nur Fahrplan", "Es liegt keine Echtzeitinformation vor. Angezeigt werden nur Planzeiten."], ["info", "Echtzeit", "Live-Status", "Nur mit angebundener Echtzeitquelle, mit Zeitpunkt der letzten Aktualisierung."], ["error", "Ausfall", "Fahrt fällt aus", "Nur wenn eine Quelle den Ausfall meldet."]] },
      { type: "related", title: "Weiter", links: [["linien/profil/", "Linienprofil"], ["fahrzeuge/profil/", "Fahrzeugprofil"], ["score/datenquellen/", "Datenquellen"]] },
    ],
  },

  // Fahrzeuge
  {
    path: "fahrzeuge/",
    description: "Fahrzeuge bei MOVORA: Fahrzeugmodelle und konkrete Fahrzeuge mit belegten Daten.",
    sections: [
      { type: "hero", badge: "Fahrzeuge", title: "Fahrzeuge im Detail", lead: "Welcher Bus, welcher Zug? MOVORA unterscheidet Fahrzeugmodelle, konkrete Fahrzeuge und einzelne Fahrten. Beziehungen werden nur gezeigt, wenn Daten sie belegen.", image: img.coach, bubbles: [{ icon: "bus", title: "Fahrzeugmodell", text: "Technik und Ausstattung" }, { icon: "verified", title: "Belegt", text: "Keine vorgetäuschten Zuordnungen" }], actions: [{ label: "Fahrzeugmodelle", href: "fahrzeuge/modelle/" }, { label: "Fahrzeugprofil", href: "fahrzeuge/profil/" }] },
      { type: "steps", eyebrow: "Drei Ebenen", title: "Modell, Fahrzeug und Fahrt", items: [["Fahrzeugmodell", "Zum Beispiel ein Bustyp oder eine Zugbaureihe mit technischen Daten."], ["Konkretes Fahrzeug", "Ein einzelnes Fahrzeug mit eindeutiger Nummer und Betreiber."], ["Fahrt", "Eine Fahrt, der ein Fahrzeug zugeordnet ist, wenn die Quelle das belegt."]] },
      { type: "cards", tone: "blue", cols: 4, eyebrow: "Beispiele", title: "Fahrzeugmodelle, die Profile erhalten sollen", text: "Die Nennung ist keine Bewertung. Technische Daten werden erst mit Quelle veröffentlicht.", items: [
        { icon: "bus", badge: "Profil geplant", title: "Mercedes-Benz Citaro", text: "Stadt- und Überlandbus." },
        { icon: "bus", badge: "Profil geplant", title: "MAN Lion's City", text: "Stadtbus." },
        { icon: "bus", badge: "Profil geplant", title: "Solaris Urbino", text: "Stadtbus, auch mit Elektroantrieb." },
        { icon: "train", badge: "Profil geplant", title: "Stadler FLIRT", text: "Triebzug im Regionalverkehr." },
        { icon: "train", badge: "Profil geplant", title: "Alstom Coradia", text: "Triebzugfamilie im Regionalverkehr." },
        { icon: "train", badge: "Profil geplant", title: "ICE 3", text: "Hochgeschwindigkeitszug." },
        { icon: "train", badge: "Profil geplant", title: "ICE 4", text: "Hochgeschwindigkeitszug." },
        { icon: "info", badge: "Erweiterbar", title: "Weitere Modelle", text: "Weitere Modelle kommen mit geprüften Quellen hinzu." },
      ] },
      { type: "split", eyebrow: "Regeln", title: "Nur belegte Zuordnungen", text: "Ein Modell kann von vielen Unternehmen genutzt werden, eine Linie kann verschiedene Modelle einsetzen. MOVORA zeigt solche Beziehungen nur mit Quelle.", points: [["Kein vorgetäuschtes Fahrzeug", "Ist nur das Modell bekannt, wird kein einzelnes Fahrzeug angelegt."], ["Bilder nur mit Rechten", "Fahrzeugfotos erscheinen nur, wenn ihre Nutzung erlaubt ist."], ["Getrennte Bewertung", "Eine Linienbewertung gilt nicht automatisch für jedes Fahrzeug."]], image: img.kitBus, bubbles: [{ icon: "link", title: "Zuordnung", text: "Mit Quelle" }, { icon: "shield", title: "Geprüft", text: "Vor Veröffentlichung" }] },
      { type: "related", title: "Weiter", links: [["fahrzeuge/modelle/", "Fahrzeugmodelle"], ["fahrzeuge/profil/", "Fahrzeugprofil"], ["linien/", "Linien & Strecken"]] },
    ],
  },
  {
    path: "fahrzeuge/modelle/",
    script: "entity",
    entity: "vehicle_model",
    description: "So ist ein Fahrzeugmodell-Profil bei MOVORA aufgebaut: technische Daten, Ausstattung und Bewertungen.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Fahrzeugmodell", lead: "Ein Modellprofil beschreibt Hersteller, Technik, Ausstattung und Komfort eines Fahrzeugtyps. Diese Vorlage enthält keine echten Daten.", image: img.coach, bubbles: [{ icon: "file", title: "Technische Daten", text: "Mit Quelle" }, { icon: "star", title: "Komfort", text: "Aus Bewertungen" }] },
      { type: "table", title: "Technische Daten", caption: "Technische Daten eines Modells, keine Daten", head: ["Merkmal", "Wert", "Quelle"], rows: [["Hersteller", "Keine Daten", "—"], ["Modell und Baureihe", "Keine Daten", "—"], ["Antrieb und Energie", "Keine Daten", "—"], ["Produktionszeitraum", "Keine Daten", "—"], ["Länge, Breite, Höhe", "Keine Daten", "—"], ["Höchstgeschwindigkeit", "Keine Daten", "—"], ["Sitzplätze und Gesamtkapazität", "Keine Daten", "—"]] },
      { type: "table", tone: "blue", title: "Ausstattung", caption: "Ausstattung eines Modells, keine Daten", head: ["Ausstattung", "Vorhanden", "Quelle"], rows: [["Klimaanlage", "Keine Daten", "—"], ["WLAN", "Keine Daten", "—"], ["USB und Steckdosen", "Keine Daten", "—"], ["Niederflureinstieg", "Keine Daten", "—"], ["Rollstuhlplätze und Rampe", "Keine Daten", "—"], ["Fahrradstellplätze", "Keine Daten", "—"], ["Toilette", "Keine Daten", "—"], ["Informationsanzeigen", "Keine Daten", "—"]] },
      { type: "cards", eyebrow: "Komfort", title: "Was Fahrgäste bewerten können", items: [
        { icon: "star", title: "Sitzkomfort", text: "Aus Bewertungen, getrennt nach Modell." },
        { icon: "info", title: "Geräusch und Klima", text: "Aus Bewertungen, getrennt nach Modell." },
        { icon: "access", title: "Barrierefreiheit", text: "Aus Ausstattungsdaten und Bewertungen." },
      ] },
      { type: "scoreTrio", tone: "gray", title: "Bewertung des Modells" },
    ],
  },
  {
    path: "fahrzeuge/profil/",
    description: "So ist ein Profil für ein konkretes Fahrzeug bei MOVORA aufgebaut.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echten Daten", badgeTone: "neutral", title: "Fahrzeugprofil", lead: "Ein Fahrzeugprofil gibt es nur, wenn eine eindeutige Fahrzeugnummer belegt ist. Diese Vorlage enthält keine echten Daten.", note: "Ist nur das Modell bekannt, wird kein konkretes Fahrzeug angelegt." },
      { type: "facts", title: "Fahrzeug", items: [["Fahrzeugnummer", "—"], ["Modell", "Keine Daten"], ["Baujahr", "Keine Daten"], ["Betreiber", "Keine Daten"], ["Einsatzregion", "Keine Daten"], ["Status", "Keine Daten"], ["Zugeordnete Linien", "Keine Daten"], ["Datenstand", "—"]] },
      { type: "table", tone: "blue", title: "Bekannte Einsätze", caption: "Belegte Einsätze, keine Daten", head: ["Datum", "Linie", "Fahrt", "Quelle"], rows: [["Keine Daten", "—", "—", "—"]] },
      { type: "related", title: "Weiter", links: [["fahrzeuge/modelle/", "Fahrzeugmodell"], ["linien/fahrt/", "Fahrt-Ansicht"], ["fahrzeuge/", "Alle Fahrzeuge"]] },
    ],
  },

  // Verbindungen
  {
    path: "verbindungen/",
    script: "connections",
    nav: "connections",
    description: "Verbindung suchen: MOVORA leitet dich zur offiziellen Fahrplanauskunft geeigneter Anbieter weiter.",
    sections: [
      { type: "hero", badge: "Verbindungssuche", title: "Verbindung suchen", lead: "Gib deine Reise ein. MOVORA zeigt dir passende offizielle Fahrplanauskünfte. Die Verbindung berechnet der jeweilige Anbieter, nicht MOVORA.", note: "MOVORA berechnet keine eigenen Verbindungen und zeigt keine Live-Ergebnisse." },
      { type: "connection", title: "Deine Reise", text: "Pflichtfelder sind Start und Ziel. Datum und Uhrzeit helfen dir bei der Suche beim Anbieter." },
      { type: "steps", tone: "blue", title: "So funktioniert es", items: [["Reise eingeben", "Start, Ziel, Datum und Uhrzeit."], ["Auskunft wählen", "MOVORA zeigt passende offizielle Fahrplanauskünfte."], ["Beim Anbieter suchen", "Die Suche öffnet sich in einem neuen Tab. Dort berechnet der Anbieter die Verbindung."]] },
      { type: "notice", icon: "info", noticeTone: "sand", title: "Warum deine Eingaben nicht automatisch übernommen werden", text: "Eingaben werden nur übergeben, wenn ein Anbieter das offiziell unterstützt. Für die aufgeführten Auskünfte ist das bisher nicht bestätigt. Du kannst deine Reise deshalb kopieren und beim Anbieter einfügen." },
      { type: "cards", eyebrow: "Später", title: "Was in einer zweiten Phase geplant ist", text: "Diese Funktionen sind technisch vorbereitet, aber nicht aktiv.", items: [
        { icon: "database", badge: "Vorbereitet", title: "Fahrplandaten", text: "Verbindungen aus lizenzierten Fahrplandaten wie GTFS oder DELFI." },
        { icon: "clock", badge: "Vorbereitet", title: "Echtzeit", text: "Verspätungen und Ausfälle aus offiziellen Echtzeitquellen." },
        { icon: "filter", badge: "Vorbereitet", title: "Vergleichen", text: "Ergebnisse mehrerer Anbieter nach Kriterien filtern." },
      ] },
      { type: "faq", title: "Häufige Fragen", items: [
        ["Berechnet MOVORA die beste Verbindung?", "Nein. Die Verbindung berechnet der Anbieter, zu dem du weitergeleitet wirst."],
        ["Speichert MOVORA meine Suche?", "Nein. Deine Eingaben bleiben in deinem Browser und werden nicht übertragen."],
        ["Warum fehlt mein Verkehrsverbund?", "Weitere Auskünfte werden nach Prüfung der Verlinkungsmöglichkeiten ergänzt."],
      ] },
    ],
  },

  // Bewertungen
  {
    path: "bewertungen/",
    description: "Bewertungen bei MOVORA: Wie Fahrgasterfahrungen gesammelt, geprüft und eingeordnet werden.",
    sections: [
      { type: "hero", badge: "Community", title: "Erfahrungen sichtbar machen", lead: "Fahrgäste sollen ihre Erfahrungen strukturiert teilen können. MOVORA trennt diese Erfahrungen klar von Betriebsdaten und prüft sie vor der Veröffentlichung.", image: img.review, bubbles: [{ icon: "star", title: "Vier Kriterien", text: "Strukturiert bewerten" }, { icon: "shield", title: "Moderiert", text: "Vor Veröffentlichung geprüft" }], actions: [{ label: "Bewertung schreiben", href: "bewertungen/schreiben/" }, { label: "Bewertungsdetails", href: "bewertungen/details/" }] },
      { type: "cards", eyebrow: "Kriterien", title: "Was du bewerten kannst", text: "Jede Bewertung umfasst aktuell vier Kriterien: Pünktlichkeit, Service, Sauberkeit und Preis-Leistung. Die folgende Liste zeigt das geplante, erweiterte Modell (Entwurf). So wird sichtbar, was gut lief und was nicht.", items: communityCriteria.map(([title, text]) => ({ icon: "star", title, text })) },
      { type: "split", tone: "mint", reverse: true, eyebrow: "Qualität", title: "Echte Erfahrungen, fair eingeordnet", text: "Wenige Bewertungen sind statistisch wenig aussagekräftig. Deshalb korrigiert MOVORA kleine Stichproben und zeigt unter einer Mindestanzahl keinen Score.", points: [["Mindestanzahl", "Unterhalb einer Schwelle erscheint kein Community Score."], ["Doppelte Bewertungen", "Mehrfachbewertungen derselben Fahrt werden erkannt."], ["Keine gekauften Bewertungen", "Unternehmen können Bewertungen weder kaufen noch löschen."]], image: img.regional, bubbles: [{ icon: "users", title: "Viele Stimmen", text: "Statt Einzelmeinung" }, { icon: "flag", title: "Melden", text: "Unpassende Inhalte" }] },
      { type: "states", title: "Aktueller Stand", text: "Bewertungen sind noch nicht freigeschaltet.", items: [["neutral", "Noch keine Bewertungen", "Noch nichts veröffentlicht", "Sobald Bewertungen freigeschaltet sind, erscheinen geprüfte Erfahrungen hier."]] },
      { type: "steps", eyebrow: "Ablauf", title: "Von der Fahrt zur veröffentlichten Bewertung", items: [
        ["Fahrt bewerten", "Anbieter, Kategorie und Datum wählen, Kriterien bewerten."],
        ["Prüfung", "Automatische und manuelle Prüfung auf Regeln und Dubletten."],
        ["Veröffentlichung", "Die Bewertung erscheint im Profil des Anbieters."],
        ["Einordnung", "Sie fließt mit vielen anderen in den Community Score ein."],
      ] },
      { type: "faq", title: "Häufige Fragen zu Bewertungen", items: [
        ["Brauche ich ein Konto?", "Ja. Ein Konto hilft, Mehrfachbewertungen und Missbrauch zu verhindern."],
        ["Wird mein Name angezeigt?", "Bewertungen werden pseudonymisiert veröffentlicht."],
        ["Kann ein Unternehmen meine Bewertung löschen?", "Nein. Unternehmen können antworten oder eine Prüfung anregen, aber nicht löschen."],
      ] },
      reviewCta,
    ],
  },
  {
    path: "bewertungen/schreiben/",
    script: "review-form",
    description: "Eine Fahrt bei MOVORA bewerten: Ablauf, Kriterien und Regeln.",
    sections: [
      { type: "hero", badge: "Bewertung schreiben", title: "Wie war deine Fahrt?", lead: "Bewerte deine Fahrt anhand von vier Kriterien. Das dauert etwa zwei Minuten und hilft anderen Fahrgästen.", image: img.review, bubbles: [{ icon: "pencil", title: "Zwei Minuten", text: "Vier kurze Fragen" }, { icon: "lock", title: "Pseudonym", text: "Kein Klarname sichtbar" }] },
      { type: "reviewForm", title: "Deine Bewertung", text: "1 bedeutet sehr schlecht, 5 sehr gut." },
      { type: "cards", tone: "sand", eyebrow: "Regeln", title: "Was eine gute Bewertung ausmacht", items: [
        { icon: "check", title: "Eigene Erfahrung", text: "Bewerte nur Fahrten, die du selbst gemacht hast." },
        { icon: "user", title: "Keine Personen", text: "Nenne keine Namen von Mitarbeitenden oder anderen Fahrgästen." },
        { icon: "message", title: "Sachlich bleiben", text: "Beschreibe, was passiert ist. Beleidigungen werden nicht veröffentlicht." },
      ] },
      { type: "steps", title: "Was nach dem Absenden passiert", items: [["Eingang", "Du erhältst eine Bestätigung in deinem Konto."], ["Prüfung", "Regeln und Dubletten werden geprüft."], ["Veröffentlichung", "Die Bewertung erscheint im Profil."]] },
      { type: "related", title: "Weiter", links: [["bewertungen/", "Über Bewertungen"], ["meine-bewertungen/", "Meine Bewertungen"], ["score/kriterien/", "Einzelkriterien"]] },
    ],
  },
  {
    path: "bewertungen/details/",
    description: "So ist eine einzelne Bewertung bei MOVORA aufgebaut.",
    sections: [
      { type: "hero", badge: "Vorlage · keine echte Bewertung", badgeTone: "neutral", title: "Bewertungsdetails", lead: "So wird eine einzelne Bewertung angezeigt: Kriterien, Text, Prüfstatus und eine mögliche Antwort des Unternehmens. Diese Seite enthält keine echte Bewertung.", image: img.station, bubbles: [{ icon: "verified", title: "Geprüft", text: "Beispielstatus" }, { icon: "message", title: "Antwort möglich", text: "Vom Unternehmen" }] },
      { type: "facts", title: "Kopfdaten einer Bewertung", items: [["Anbieter", "—"], ["Kategorie", "—"], ["Fahrtdatum", "—"], ["Prüfstatus", "Vorlage"]] },
      { type: "table", tone: "blue", title: "Kriterien im Detail", caption: "Vorlage ohne Bewertungswerte", head: ["Kriterium", "Bewertung"], rows: communityCriteria.map(([criterion]) => [criterion, "Keine Daten"]) },
      { type: "cards", eyebrow: "Funktionen", title: "Was du mit einer Bewertung tun kannst", items: [
        { icon: "heart", title: "Hilfreich markieren", text: "Zeigt anderen, welche Bewertungen nützlich sind." },
        { icon: "flag", title: "Melden", text: "Unpassende Inhalte werden erneut geprüft." },
        { icon: "message", title: "Antwort lesen", text: "Unternehmen können sachlich antworten." },
      ] },
      { type: "related", title: "Weiter", links: [["bewertungen/", "Alle Bewertungen"], ["bewertungen/schreiben/", "Bewertung schreiben"], ["anbieter/profil/", "Anbieterprofil"]] },
    ],
  },

  // MOVORA Score
  {
    path: "score/",
    description: "Der MOVORA Score: Community Score, Operational Score und Overall Score mit Konfidenz und Datenabdeckung.",
    sections: [
      { type: "hero", badge: "Bewertungsprinzip", title: "Der MOVORA Score", lead: "Drei Werte, eine klare Regel: Erst die Daten, dann die Bewertung. Jeder Score nennt Quellen, Datenstand und Konfidenz.", image: img.team, bubbles: [{ icon: "chart", title: "Drei Scores", text: "Getrennt nachvollziehbar" }, { icon: "info", title: "Konfidenz", text: "Wie belastbar die Daten sind" }], actions: [{ label: "Methodik ansehen", href: "score/methodik/" }, { label: "Einzelkriterien", href: "score/kriterien/" }] },
      { type: "cards", eyebrow: "Aufbau", title: "Drei Perspektiven", items: [
        { icon: "users", title: "Community Score", text: "Erfahrungen von Fahrgästen nach Kriterien, für kleine Stichproben statistisch korrigiert." },
        { icon: "clock", title: "Operational Score", text: "Betriebsdaten wie Pünktlichkeit und Ausfälle aus dokumentierten, offiziellen Quellen." },
        { icon: "target", title: "Overall Score", text: "Gewichtete Zusammenfassung, nur wenn beide Teilscores ausreichend belegt sind." },
      ] },
      { type: "score", tone: "mint", value: 82, eyebrow: "Darstellung", title: "So könnte ein Score aussehen", heading: "Farbe und Zahl, immer mit Beschriftung", body: "Der Wert wird zusätzlich durch Farbe und Text eingeordnet. Dieses Beispiel ist synthetisch und zeigt keine echte Bewertung." },
      { type: "split", eyebrow: "Grundsatz", title: "Fehlende Daten sind keine schlechte Leistung", text: "Ist ein Kriterium nicht messbar, wird es mit Begründung aus der Berechnung ausgeschlossen. Die Datenabdeckung sinkt, die Konfidenz ebenfalls. Sind zu wenige Kriterien messbar, erscheint kein Score.", points: ["Fehlende Werte werden nie als 0 gezählt", "Grund des Ausschlusses wird dokumentiert", "Alte Berechnungen bleiben gespeichert"], image: img.kitBus, bubbles: [{ icon: "info", title: "Nicht genug Daten", text: "Statt einer Zahl" }, { icon: "refresh", title: "Versioniert", text: "Nachvollziehbar" }] },
      { type: "cards", cols: 4, tone: "blue", eyebrow: "Vertiefen", title: "Alles zum Score", items: [
        { icon: "file", title: "Methodik", text: "Berechnung, Gewichtung und Konfidenz.", href: "score/methodik/" },
        { icon: "filter", title: "Einzelkriterien", text: "Kriterien je Kategorie.", href: "score/kriterien/" },
        { icon: "database", title: "Datenquellen", text: "Herkunft, Lizenz und Aktualität.", href: "score/datenquellen/" },
        { icon: "trophy", title: "Rankings", text: "Bestenlisten je Kategorie.", href: "score/rankings/" },
      ] },
      { type: "faq", title: "Häufige Fragen zum Score", items: [
        ["Ist die Gewichtung endgültig?", "Nein. 75 % Operational und 25 % Community ist eine zu prüfende Ausgangshypothese und nicht freigegeben."],
        ["Kann ein Unternehmen seinen Score kaufen?", "Nein. Bezahlte Leistungen haben keinen Einfluss auf Scores oder Platzierungen."],
        ["Was bedeutet Konfidenz?", "Wie belastbar die Datenbasis ist. Konfidenz sagt nichts über die Qualität des Unternehmens aus."],
      ] },
    ],
  },
  {
    path: "score/methodik/",
    description: "Methodik des MOVORA Score: Normierung, Gewichtung, Bayes-Korrektur, Konfidenz und Versionierung.",
    sections: [
      { type: "hero", badge: "Methodik · Entwurf", title: "So wird gerechnet", lead: "Die Methodik ist ein Entwurf, der fachlich geprüft wird. Sie ist versioniert, damit jede Berechnung später nachvollziehbar bleibt.", note: "Gewichtungen und Schwellenwerte sind nicht freigegeben.", actions: [{ label: "Einzelkriterien", href: "score/kriterien/" }, { label: "Datenquellen", href: "score/datenquellen/" }] },
      { type: "steps", eyebrow: "Ablauf", title: "Von Rohdaten zum Score", items: [
        ["Daten erfassen", "Daten aus dokumentierten Quellen importieren und prüfen."],
        ["Normieren", "Jedes Kriterium auf eine Skala von 0 bis 100 bringen."],
        ["Korrigieren", "Kleine Stichproben mit Bayes-Korrektur stabilisieren."],
        ["Gewichten", "Kriterien je Kategorie konfigurierbar gewichten."],
        ["Freigeben", "Nur veröffentlichen, wenn Mindestanforderungen erfüllt sind."],
      ] },
      { type: "levelScale", tone: "gray", title: "Die fünf Stufen", text: "Der Overall Score wird in fünf Farbstufen eingeordnet. Grau bedeutet: nicht genug Daten, kein schlechter Wert." },
      { type: "table", tone: "blue", eyebrow: "Beispiel · synthetisch", title: "Kleine Stichproben fair behandeln", text: "Korrigierter Wert = (n · Mittelwert + m · Prior) ÷ (n + m). Die Werte für m und Prior sind hier frei gewählt und nicht freigegeben.", caption: "Synthetisches Rechenbeispiel mit m = 20 und Prior = 70", head: ["Fall", "Bewertungen (n)", "Mittelwert", "Korrigierter Wert"], rows: [["Wenige Bewertungen", "8", "90", "75,7"], ["Viele Bewertungen", "400", "90", "89,0"]] },
      { type: "table", eyebrow: "Beispiel · synthetisch", title: "Overall Score als Hypothese", text: "Ausgangshypothese: 75 % Operational, 25 % Community. Die Gewichtung ist konfigurierbar und nicht endgültig.", caption: "Synthetisches Beispiel zur Gewichtung", head: ["Teilscore", "Wert", "Gewicht", "Beitrag"], rows: [["Operational Score", "80", "75 %", "60,0"], ["Community Score", "70", "25 %", "17,5"], ["Overall Score", "—", "—", "77,5"]] },
      { type: "cards", tone: "sand", eyebrow: "Konfidenz", title: "Wie belastbar ist ein Wert?", text: "Die Konfidenz wird getrennt vom Score berechnet und immer mit angezeigt.", items: [
        { icon: "database", title: "Datenpunkte", text: "Anzahl der zugrunde liegenden Messungen und Bewertungen." },
        { icon: "link", title: "Unabhängige Quellen", text: "Mehrere unabhängige Quellen erhöhen die Belastbarkeit." },
        { icon: "refresh", title: "Aktualität", text: "Ältere Daten senken die Konfidenz." },
        { icon: "filter", title: "Abdeckung", text: "Anteil der messbaren Kriterien einer Kategorie." },
        { icon: "shield", title: "Datenqualität", text: "Ergebnisse automatischer Qualitätsprüfungen." },
        { icon: "calendar", title: "Erhebungszeitraum", text: "Zeitraum, aus dem die Daten stammen." },
      ] },
      { type: "split", reverse: true, eyebrow: "Nachvollziehbarkeit", title: "Jede Berechnung bleibt gespeichert", text: "Neue Berechnungen überschreiben keine alten. Jeder Snapshot speichert, womit gerechnet wurde.", points: ["Methodik-Version und Zeitpunkt", "Eingangsdaten und Einzelkriterien", "Gewichtungen, Ergebnis, Konfidenz und Datenabdeckung"], image: img.team, bubbles: [{ icon: "file", title: "Snapshot", text: "Unveränderlich gespeichert" }, { icon: "refresh", title: "Version", text: "Methodik-Entwurf" }] },
      { type: "related", title: "Weiter", links: [["score/kriterien/", "Einzelkriterien"], ["score/datenquellen/", "Datenquellen"], ["score/rankings/", "Rankings"], ["score/", "Zurück zum Score"]] },
    ],
  },
  {
    path: "score/kriterien/",
    description: "Einzelkriterien des MOVORA Score für Bahn, Bus, Taxi und Community-Bewertungen.",
    sections: [
      { type: "hero", badge: "Einzelkriterien", title: "Was genau bewertet wird", lead: "Jede Mobilitätsart hat ein eigenes Kriterienmodell. Gewichtungen sind konfigurierbar und noch nicht freigegeben.", actions: [{ label: "Methodik", href: "score/methodik/" }, { label: "Datenquellen", href: "score/datenquellen/" }] },
      { type: "table", eyebrow: "Operational Score", title: "Bahn Fernverkehr", text: "Fernzüge zwischen Metropolen.", caption: "Betriebskriterien Bahn Fernverkehr", head: ["Kriterium", "Mögliche Datenquelle", "Gewicht"], rows: operational.rail.map((criterion) => [criterion, railSource(criterion), "Nicht freigegeben"]) },
      { type: "table", tone: "blue", eyebrow: "Operational Score", title: "Regionalverkehr und S-Bahn", text: "Regionalexpress, Regionalbahn und S-Bahn.", caption: "Betriebskriterien Regionalverkehr und S-Bahn", head: ["Kriterium", "Mögliche Datenquelle", "Gewicht"], rows: operational.regional.map((criterion) => [criterion, railSource(criterion), "Nicht freigegeben"]) },
      { type: "table", eyebrow: "Operational Score", title: "Fernbus", text: "Buchbare Fernbusreisen.", caption: "Betriebskriterien Fernbus", head: ["Kriterium", "Mögliche Datenquelle", "Gewicht"], rows: operational.coach.map((criterion) => [criterion, busSource(criterion), "Nicht freigegeben"]) },
      { type: "table", tone: "blue", eyebrow: "Operational Score", title: "Regional- und Stadtbus", text: "Linienbusse in Stadt und Land.", caption: "Betriebskriterien Regional- und Stadtbus", head: ["Kriterium", "Mögliche Datenquelle", "Gewicht"], rows: operational.bus.map((criterion) => [criterion, busSource(criterion), "Nicht freigegeben"]) },
      { type: "table", tone: "gray", eyebrow: "Operational Score", title: "Taxi", text: "Taxi-Kriterien fließen nur ein, wenn ausreichend belastbare Daten vorliegen.", caption: "Betriebskriterien Taxi", head: ["Kriterium", "Mögliche Datenquelle", "Gewicht"], rows: operational.taxi.map((criterion) => [criterion, taxiSource(criterion), "Nicht freigegeben"]) },
      { type: "cards", tone: "mint", eyebrow: "Community Score", title: "Kriterien für alle Kategorien", items: communityCriteria.map(([title, text]) => ({ icon: "star", title, text })) },
      { type: "related", title: "Weiter", links: [["score/methodik/", "Methodik"], ["score/datenquellen/", "Datenquellen"], ["mobilitaet/", "Mobilitätsarten"]] },
    ],
  },
  {
    path: "score/datenquellen/",
    description: "Datenquellen des MOVORA Score mit Herkunft, Lizenzstatus und Anbindungsstatus.",
    sections: [
      { type: "hero", badge: "Datenquellen", title: "Woher die Daten kommen", lead: "Jede Quelle wird mit Herkunft, Adresse, Lizenzstatus, Erhebungszeitpunkt und Aktualisierungsintervall dokumentiert. Aktuell ist der DELFI-Soll-Fahrplan angebunden, weitere Quellen sind in Vorbereitung.", image: img.team, bubbles: [{ icon: "database", title: "Offizielle Quellen", text: "Bevorzugt" }, { icon: "lock", title: "Rechtmäßig", text: "Keine Scraper" }] },
      { type: "table", title: "Quellen und Status", text: "Lizenzen werden vor jeder Anbindung geprüft und dokumentiert.", caption: "Übersicht der Datenquellen und ihres Anbindungsstatus", head: ["Quelle", "Inhalt", "Adresse", "Lizenz", "Status"], rows: sourceRows },
      { type: "cards", tone: "sand", eyebrow: "Regeln", title: "Was MOVORA nicht tut", items: [
        { icon: "lock", title: "Kein unzulässiges Scraping", text: "Daten werden nur über erlaubte Schnittstellen und Downloads bezogen." },
        { icon: "shield", title: "Keine Umgehung", text: "Zugangsbeschränkungen, Captchas und Rate Limits werden respektiert." },
        { icon: "info", title: "Keine erfundenen Daten", text: "Fehlt eine Quelle, bleibt das Kriterium offen." },
      ] },
      { type: "facts", title: "Was zu jeder Quelle dokumentiert wird", cols: 3, items: [["Herkunft", "Betreiber der Quelle"], ["Adresse", "Offizielle Fundstelle"], ["Lizenz", "Status und Bedingungen"], ["Erhebung", "Zeitpunkt des Imports"], ["Intervall", "Aktualisierungsrhythmus"], ["Qualität", "Ergebnis der Prüfungen"]] },
      { type: "related", title: "Weiter", links: [["score/methodik/", "Methodik"], ["score/kriterien/", "Einzelkriterien"], ["admin/datenquellen/", "Admin-Vorschau Datenquellen"]] },
    ],
  },
  {
    path: "score/rankings/",
    script: "ranking",
    description: "Rankings bei MOVORA: Rangliste der Verkehrsunternehmen nach Overall Score, mit Stufen und ehrlichem Datenstand.",
    sections: [
      { type: "hero", badge: "Rankings", title: "Rankings mit klaren Regeln", lead: "Alle veröffentlichten Unternehmen auf einen Blick. Einen Platz bekommt nur, wer die Mindestanforderungen an Daten erfüllt.", image: img.longDistance, bubbles: [{ icon: "trophy", title: "Je Kategorie", text: "Kein Gesamtranking" }, { icon: "lock", title: "Unabhängig", text: "Nicht käuflich" }], actions: [{ label: "Methodik ansehen", href: "score/methodik/" }] },
      { type: "ranking", anchor: "rangliste", title: "Rangliste", text: "Filtere nach Mobilitätsart. Die Daten kommen live aus dem MOVORA-Katalog." },
      { type: "levelScale", tone: "gray", title: "Die fünf Stufen", text: "Farben zeigen sofort, wo ein Unternehmen steht. Grau bedeutet: nicht genug Daten." },
      { type: "steps", tone: "blue", title: "Wie ein Ranking entsteht", items: [["Kategorie festlegen", "Nur Anbieter derselben Kategorie."], ["Mindestdaten prüfen", "Anbieter ohne ausreichende Daten werden nicht gelistet."], ["Sortieren", "Nach Overall Score mit ausgewiesener Konfidenz."], ["Veröffentlichen", "Mit Methodik-Version und Zeitpunkt."]] },
      { type: "faq", title: "Häufige Fragen zu Rankings", items: [
        ["Warum fehlt ein bekannter Anbieter?", "Vermutlich erfüllt er die Mindestanforderungen an Daten noch nicht. Das ist keine Aussage über seine Qualität."],
        ["Können sich Platzierungen ändern?", "Ja, mit neuen Daten. Ältere Rankings bleiben als Snapshot nachvollziehbar."],
      ] },
      scoreCta,
    ],
  },

  // Unternehmen
  {
    path: "unternehmen/",
    description: "MOVORA für Unternehmen: Profil beanspruchen, Daten ergänzen und Rückmeldungen verstehen.",
    sections: [
      { type: "hero", badge: "Für Unternehmen", title: "MOVORA für Unternehmen", lead: "Verkehrsunternehmen sollen ihr Profil beanspruchen, Angaben ergänzen und Rückmeldungen ihrer Fahrgäste verstehen können. Scores bleiben dabei unabhängig.", image: img.team, bubbles: [{ icon: "verified", title: "Profil verifizieren", text: "Offiziell auftreten" }, { icon: "lock", title: "Unabhängig", text: "Scores nicht käuflich" }], actions: [{ label: "Profil beanspruchen", href: "unternehmen/profil-beanspruchen/" }, { label: "Preise", href: "unternehmen/preise/" }] },
      { type: "cards", eyebrow: "Vorteile", title: "Was Unternehmen erwartet", items: [
        { icon: "verified", title: "Verifiziertes Profil", text: "Stammdaten, Kontakt und Angebot aus erster Hand." },
        { icon: "message", title: "Auf Bewertungen antworten", text: "Sachlich reagieren und Lösungen zeigen." },
        { icon: "dashboard", title: "Business Dashboard", text: "Rückmeldungen und Datenlage im Überblick." },
      ] },
      { type: "split", tone: "blue", eyebrow: "Grundsatz", title: "Unabhängigkeit ist nicht verhandelbar", text: "Bezahlte Leistungen verbessern weder Scores noch Platzierungen. Unternehmen können Bewertungen nicht löschen, nur beantworten oder eine Prüfung anregen.", points: ["Gleiche Methodik für alle", "Keine bezahlten Platzierungen", "Transparente Prüfung gemeldeter Inhalte"], image: img.regional, bubbles: [{ icon: "scale", title: "Fair", text: "Gleiche Regeln" }, { icon: "shield", title: "Geprüft", text: "Statt gelöscht" }] },
      { type: "steps", title: "In drei Schritten zum eigenen Profil", items: [["Beanspruchen", "Unternehmen finden und Anspruch anmelden."], ["Verifizieren", "Berechtigung mit Nachweisen belegen."], ["Ergänzen", "Angaben pflegen und auf Bewertungen antworten."]] },
      { type: "faq", title: "Häufige Fragen von Unternehmen", items: [
        ["Kostet ein Profil etwas?", "Der Start ist kostenlos, Preise folgen. Bewertungen und Scores bleiben unabhängig von bezahlten Leistungen."],
        ["Können wir eigene Betriebsdaten liefern?", "Ja, das ist geplant. Gelieferte Daten werden als Quelle dokumentiert und geprüft."],
        ["Wie melden wir eine unzulässige Bewertung?", "Über das Business Dashboard. Die Bewertung wird dann erneut geprüft."],
      ] },
      { type: "cta", title: "Bereit, das eigene Profil zu übernehmen?", text: "Die Funktion ist in Vorbereitung. Der Ablauf ist bereits als Vorschau sichtbar.", actions: [{ label: "Profil beanspruchen", href: "unternehmen/profil-beanspruchen/" }, { label: "Kontakt", href: "ueber-uns/kontakt/" }] },
    ],
  },
  {
    path: "unternehmen/profil-beanspruchen/",
    description: "Ein Unternehmensprofil bei MOVORA beanspruchen und verifizieren.",
    sections: [
      { type: "hero", badge: "Profil beanspruchen", title: "Das eigene Profil übernehmen", lead: "Belege, dass du für ein Verkehrsunternehmen sprechen darfst. Nach der Prüfung kannst du Angaben ergänzen und auf Bewertungen antworten.", image: img.team, bubbles: [{ icon: "verified", title: "Verifizierung", text: "Mit Nachweis" }, { icon: "clock", title: "Prüfung", text: "Durch MOVORA" }] },
      { type: "steps", title: "So läuft es ab", items: [["Unternehmen wählen", "Eintrag im Verzeichnis suchen."], ["Angaben machen", "Kontakt und Funktion im Unternehmen angeben."], ["Nachweis", "Zum Beispiel E-Mail-Adresse der Unternehmensdomain."], ["Freischaltung", "Nach erfolgreicher Prüfung."]] },
      { type: "form", tone: "blue", title: "Anspruch anmelden", submit: "Anspruch prüfen lassen", fields: [
        { id: "claim-unternehmen", label: "Unternehmen", required: true, wide: true },
        { id: "claim-name", label: "Dein Name", required: true, autocomplete: "name" },
        { id: "claim-funktion", label: "Funktion im Unternehmen", required: true, autocomplete: "organization-title" },
        { id: "claim-email", label: "Geschäftliche E-Mail-Adresse", type: "email", required: true, autocomplete: "email", help: "Am besten eine Adresse mit der Domain des Unternehmens." },
        { id: "claim-telefon", label: "Telefon", type: "tel", autocomplete: "tel" },
        { id: "claim-nachricht", label: "Nachricht", type: "textarea", wide: true },
        { id: "claim-bestaetigung", label: "Ich bin berechtigt, für dieses Unternehmen zu handeln.", type: "checkbox", required: true },
      ] },
      { type: "faq", title: "Häufige Fragen", items: [["Wie lange dauert die Prüfung?", "Die Dauer wird festgelegt, sobald die Funktion verfügbar ist."], ["Ändert sich dadurch der Score?", "Nein. Ein beanspruchtes Profil hat keinen Einfluss auf die Bewertung."]] },
      { type: "related", title: "Weiter", links: [["unternehmen/preise/", "Preise"], ["unternehmen/dashboard/", "Business Dashboard"], ["anbieter/", "Verzeichnis"]] },
    ],
  },
  {
    path: "unternehmen/preise/",
    description: "Preise für Unternehmen bei MOVORA: Der Start ist kostenlos, Preise folgen.",
    sections: [
      { type: "hero", badge: "Preise", title: "Pakete für Unternehmen", lead: "Der Start ist kostenlos, Preise folgen. Die Pakete beschreiben den geplanten Leistungsumfang. Kein Paket beeinflusst Scores oder Platzierungen.", note: "Alle Angaben sind ein Entwurf." },
      { type: "pricing", title: "Geplante Pakete", plans: [
        { name: "Basis", price: "Start kostenlos", priceNote: "Preise folgen", text: "Das verifizierte Grundprofil für jedes Unternehmen.", features: ["Profil beanspruchen", "Stammdaten pflegen", "Auf Bewertungen antworten"], cta: { label: "Profil beanspruchen", href: "unternehmen/profil-beanspruchen/" } },
        { name: "Business", badge: "Empfohlen", featured: true, price: "Start kostenlos", priceNote: "Preise folgen", text: "Mehr Einblick in Rückmeldungen für aktive Unternehmen.", features: ["Alles aus Basis", "Business Dashboard", "Auswertungen nach Kriterien", "Eigene Daten als Quelle liefern"], cta: { label: "Interesse melden", href: "ueber-uns/kontakt/" } },
        { name: "Verbund", price: "Start kostenlos", priceNote: "Preise folgen", text: "Mehrere Profile für Verbünde und Gruppen gemeinsam verwalten.", features: ["Alles aus Business", "Mehrere Profile", "Rollen und Zugänge"], cta: { label: "Kontakt aufnehmen", href: "ueber-uns/kontakt/" } },
      ] },
      { type: "lockedPreview", title: "Vorschau der Business-Analysen", items: ["Alle Beschwerdethemen", "Verlauf je Kriterium", "Vergleich mit Wettbewerbern", "Antwortquote auf Bewertungen"], cta: "So könnten vertiefte Analysen aussehen. Die Balken sind Platzhalter, keine Daten.", label: "Interesse melden", href: "ueber-uns/kontakt/" },
      { type: "notice", icon: "lock", title: "Scores sind nicht käuflich", text: "Bezahlte Pakete enthalten keine besseren Bewertungen, keine bevorzugten Platzierungen und keine Löschung von Bewertungen." },
      { type: "table", tone: "blue", title: "Leistungen im Vergleich", caption: "Geplanter Leistungsumfang", head: ["Leistung", "Basis", "Business", "Verbund"], rows: [["Verifiziertes Profil", "Ja", "Ja", "Ja"], ["Antworten auf Bewertungen", "Ja", "Ja", "Ja"], ["Business Dashboard", "—", "Ja", "Ja"], ["Mehrere Profile", "—", "—", "Ja"], ["Einfluss auf Scores", "Nein", "Nein", "Nein"]] },
      { type: "faq", title: "Häufige Fragen zu Preisen", items: [["Wann stehen die Preise fest?", "Das steht noch nicht fest. Der Start ist kostenlos."], ["Gibt es eine Abrechnung über diese Seite?", "Nein. Diese Seite enthält keine Zahlungsfunktion."]] },
    ],
  },
  {
    path: "unternehmen/dashboard/",
    noindex: true,
    description: "Vorschau des MOVORA Business Dashboards für Unternehmen.",
    sections: [
      { type: "hero", badge: "Vorschau", badgeTone: "neutral", title: "Business Dashboard", lead: "Hier sollen Unternehmen ihre Datenlage, Bewertungen und Antworten im Blick behalten. Diese Vorschau ist nicht angemeldet und zeigt keine Unternehmensdaten.", actions: [{ label: "Profil beanspruchen", href: "unternehmen/profil-beanspruchen/" }] },
      { type: "scoreTrio", title: "Scores des Unternehmens" },
      { type: "cards", tone: "gray", eyebrow: "Bereiche", title: "Was das Dashboard enthalten soll", items: [
        { icon: "message", badge: "Keine Daten", title: "Neue Bewertungen", text: "Bewertungen, auf die noch nicht geantwortet wurde." },
        { icon: "chart", badge: "Keine Daten", title: "Kriterien im Verlauf", text: "Wie sich einzelne Kriterien über Zeit entwickeln." },
        { icon: "database", badge: "Keine Daten", title: "Datenabdeckung", text: "Welche Kriterien messbar sind und welche fehlen." },
        { icon: "flag", badge: "Keine Daten", title: "Gemeldete Inhalte", text: "Status der angeregten Prüfungen." },
        { icon: "file", badge: "Keine Daten", title: "Profil", text: "Stammdaten und Kontaktangaben pflegen." },
        { icon: "users", badge: "Keine Daten", title: "Zugänge", text: "Wer im Unternehmen Zugriff hat." },
      ] },
      { type: "lockedPreview", title: "Vorschau der Dashboard-Analysen", items: ["Neue Bewertungen ohne Antwort", "Kriterien im Verlauf", "Vergleich mit Wettbewerbern"], cta: "Das Dashboard ist Teil des Business-Pakets. Die Balken sind Platzhalter, keine Daten." },
      { type: "states", title: "Zustände im Dashboard" },
    ],
  },

  // Über MOVORA
  {
    path: "ueber-uns/",
    description: "Über MOVORA: Mission, Funktionsweise, Kontakt und häufige Fragen.",
    sections: [
      { type: "hero", badge: "Über uns", title: "Über MOVORA", lead: "MOVORA soll Mobilitätsqualität in Deutschland verständlich machen: unabhängig, nachvollziehbar und ohne erfundene Zahlen.", image: img.station, bubbles: [{ icon: "target", title: "Mission", text: "Klarheit für jede Fahrt" }, { icon: "shield", title: "Unabhängig", text: "Nicht käuflich" }], actions: [{ label: "Mission", href: "ueber-uns/mission/" }, { label: "So funktioniert es", href: "ueber-uns/funktionsweise/" }] },
      { type: "cards", eyebrow: "Werte", title: "Wofür MOVORA steht", items: [
        { icon: "eye", title: "Transparenz", text: "Quellen, Methodik und Datenlage sind offen dokumentiert." },
        { icon: "scale", title: "Fairness", text: "Gleiche Regeln für alle Anbieter einer Kategorie." },
        { icon: "lock", title: "Datenschutz", text: "Bewertungen pseudonymisiert, keine Tracker." },
      ] },
      { type: "cards", cols: 4, tone: "blue", eyebrow: "Mehr erfahren", title: "Über MOVORA", items: [
        { icon: "target", title: "Mission", text: "Warum es MOVORA gibt.", href: "ueber-uns/mission/" },
        { icon: "route", title: "Funktionsweise", text: "Von Daten zum Score.", href: "ueber-uns/funktionsweise/" },
        { icon: "mail", title: "Kontakt", text: "Fragen und Hinweise.", href: "ueber-uns/kontakt/" },
        { icon: "help", title: "FAQ", text: "Häufige Fragen.", href: "ueber-uns/faq/" },
      ] },
      { type: "split", eyebrow: "Haltung", title: "Lieber ehrlich leer als scheinbar genau", text: "Viele Bewertungsportale zeigen Zahlen, auch wenn die Datenbasis dünn ist. MOVORA zeigt in solchen Fällen bewusst „Nicht genug Daten“ an.", points: ["Fehlende Daten bleiben sichtbar", "Konfidenz steht neben jedem Wert"], image: img.regionalBus, bubbles: [{ icon: "info", title: "Nicht genug Daten", text: "Ehrlicher Zustand" }, { icon: "check", title: "Nachvollziehbar", text: "Jede Zahl erklärt" }] },
      scoreCta,
    ],
  },
  {
    path: "ueber-uns/mission/",
    description: "Die Mission von MOVORA: Mobilitätsqualität transparent und vergleichbar machen.",
    sections: [
      { type: "hero", badge: "Mission", title: "Klarheit für jede Fahrt", lead: "Wer unterwegs ist, soll verstehen können, wie zuverlässig ein Angebot ist. Unternehmen sollen sehen, wo sie besser werden können.", image: img.longDistance, bubbles: [{ icon: "users", title: "Für Fahrgäste", text: "Bessere Entscheidungen" }, { icon: "building", title: "Für Unternehmen", text: "Klare Rückmeldungen" }] },
      { type: "cards", title: "Was wir erreichen wollen", items: [
        { icon: "eye", title: "Verständlich", text: "Komplexe Daten so zeigen, dass jede Person sie versteht." },
        { icon: "scale", title: "Vergleichbar", text: "Fair vergleichen, nur innerhalb passender Kategorien." },
        { icon: "refresh", title: "Verbessernd", text: "Rückmeldungen nutzbar machen, damit Mobilität besser wird." },
      ] },
      { type: "split", tone: "sand", reverse: true, title: "Was wir bewusst nicht tun", text: "Vertrauen entsteht durch klare Grenzen.", points: ["Keine erfundenen oder geschätzten Scores", "Keine bezahlten Platzierungen", "Keine Tracker und kein Verkauf personenbezogener Daten"], image: img.review, bubbles: [{ icon: "lock", title: "Privat", text: "Keine Tracker" }, { icon: "shield", title: "Unabhängig", text: "Nicht käuflich" }] },
      { type: "related", title: "Weiter", links: [["ueber-uns/funktionsweise/", "Funktionsweise"], ["score/methodik/", "Methodik"], ["ueber-uns/faq/", "FAQ"]] },
    ],
  },
  {
    path: "ueber-uns/funktionsweise/",
    description: "So funktioniert MOVORA: von offiziellen Daten und Bewertungen zum nachvollziehbaren Score.",
    sections: [
      { type: "hero", badge: "Funktionsweise", title: "So funktioniert MOVORA", lead: "Offizielle Daten und Erfahrungen von Fahrgästen werden getrennt geprüft, eingeordnet und erst dann zu einem Score zusammengeführt.", image: img.team, bubbles: [{ icon: "database", title: "Daten", text: "Aus offiziellen Quellen" }, { icon: "users", title: "Erfahrungen", text: "Von Fahrgästen" }] },
      { type: "steps", title: "In fünf Schritten", items: [["Daten sammeln", "Fahrpläne und Betriebsdaten aus dokumentierten Quellen."], ["Erfahrungen sammeln", "Strukturierte Bewertungen von Fahrgästen."], ["Prüfen", "Qualitätsprüfungen und Moderation."], ["Berechnen", "Versionierte Methodik mit Konfidenz."], ["Veröffentlichen", "Nur bei ausreichender Datenbasis."]] },
      { type: "cards", tone: "blue", eyebrow: "Für wen", title: "Wer was davon hat", items: [
        { icon: "user", title: "Fahrgäste", text: "Anbieter finden, vergleichen und eigene Erfahrungen teilen.", href: "anbieter/", linkLabel: "Anbieter finden" },
        { icon: "building", title: "Unternehmen", text: "Profil pflegen und Rückmeldungen verstehen.", href: "unternehmen/", linkLabel: "Für Unternehmen" },
        { icon: "chart", title: "Öffentlichkeit", text: "Nachvollziehbare Einblicke in Mobilitätsqualität.", href: "score/", linkLabel: "Zum Score" },
      ] },
      { type: "score", value: 82, title: "So wird ein Ergebnis gezeigt", heading: "Zahl, Farbe, Text und Konfidenz", body: "Ein Wert steht nie allein. Dieses Beispiel ist synthetisch." },
      { type: "related", title: "Weiter", links: [["score/methodik/", "Methodik im Detail"], ["score/datenquellen/", "Datenquellen"], ["bewertungen/", "Bewertungen"]] },
    ],
  },
  {
    path: "ueber-uns/kontakt/",
    description: "Kontakt zu MOVORA für Fragen, Hinweise und Unternehmen.",
    sections: [
      { type: "hero", badge: "Kontakt", title: "Schreib uns", lead: "Fragen, Hinweise auf fehlerhafte Daten oder Interesse als Unternehmen: Wähle ein Thema, damit deine Nachricht an die richtige Stelle kommt.", note: "Die Kontaktadresse wird vor der Veröffentlichung ergänzt." },
      { type: "cards", title: "Wobei können wir helfen?", items: [
        { icon: "help", title: "Allgemeine Fragen", text: "Viele Antworten findest du bereits in den FAQ.", href: "ueber-uns/faq/", linkLabel: "Zu den FAQ" },
        { icon: "flag", title: "Fehler in Daten", text: "Hinweise auf falsche Angaben helfen uns, besser zu werden." },
        { icon: "building", title: "Unternehmen", text: "Profil beanspruchen oder Daten liefern.", href: "unternehmen/", linkLabel: "Für Unternehmen" },
      ] },
      { type: "form", tone: "blue", title: "Nachricht senden", submit: "Nachricht senden", fields: [
        { id: "kontakt-thema", label: "Thema", type: "select", options: ["Allgemeine Frage", "Fehler in Daten", "Unternehmen", "Datenschutz", "Presse"], required: true, wide: true },
        { id: "kontakt-name", label: "Name", required: true, autocomplete: "name" },
        { id: "kontakt-email", label: "E-Mail-Adresse", type: "email", required: true, autocomplete: "email" },
        { id: "kontakt-nachricht", label: "Nachricht", type: "textarea", required: true, wide: true, minlength: 10 },
        { id: "kontakt-datenschutz", label: "Ich habe die Datenschutzhinweise gelesen.", type: "checkbox", required: true },
      ] },
      { type: "related", title: "Weiter", links: [["ueber-uns/faq/", "FAQ"], ["datenschutz/", "Datenschutz"], ["impressum/", "Impressum"]] },
    ],
  },
  {
    path: "ueber-uns/faq/",
    description: "Häufige Fragen zu MOVORA, zum Score, zu Bewertungen und zu Unternehmen.",
    sections: [
      { type: "hero", badge: "FAQ", title: "Häufige Fragen", lead: "Antworten zu MOVORA, zum Score, zu Bewertungen, zum Konto und für Unternehmen." },
      { type: "faq", eyebrow: "Allgemein", title: "Über MOVORA", items: [["Was ist MOVORA?", "Eine Plattform, die Mobilitätsanbieter in Deutschland nachvollziehbar bewerten und vergleichbar machen soll."], ["Ist MOVORA kostenlos?", "Für Fahrgäste ist die Nutzung kostenlos geplant."], ["Warum sehe ich kaum Scores?", "Scores erscheinen erst mit ausreichender Datenbasis. Bis dahin steht dort „Nicht genug Daten“."]] },
      { type: "faq", tone: "blue", eyebrow: "Score", title: "Score und Daten", items: [["Woher kommen die Daten?", "Aktuell aus dem DELFI-Soll-Fahrplan (CC BY 4.0). Weitere Quellen wie Mobilithek sind in Vorbereitung. Bewertungen erscheinen erst nach Prüfung."], ["Ist die Gewichtung fest?", "Nein. Sie ist konfigurierbar und noch nicht freigegeben."], ["Was bedeutet Konfidenz?", "Wie belastbar die Datenbasis ist. Sie sagt nichts über die Qualität eines Unternehmens."]] },
      { type: "faq", eyebrow: "Bewertungen", title: "Bewertungen und Konto", items: [["Wie bewerte ich eine Fahrt?", "Mit einem Konto über „Bewertung schreiben“, sobald die Funktion freigeschaltet ist."], ["Wird mein Name angezeigt?", "Nein. Bewertungen werden pseudonymisiert veröffentlicht."], ["Kann ich mein Konto löschen?", "Ja. Die Löschung wird in den Kontoeinstellungen möglich sein."]] },
      { type: "faq", tone: "sand", eyebrow: "Unternehmen", title: "Für Unternehmen", items: [["Können Unternehmen Bewertungen löschen?", "Nein. Sie können antworten oder eine erneute Prüfung anregen."], ["Kann man einen besseren Score kaufen?", "Nein. Bezahlte Leistungen haben keinen Einfluss auf Scores oder Platzierungen."]] },
      { type: "cta", title: "Keine Antwort gefunden?", text: "Schreib uns. Wir ergänzen die FAQ regelmäßig.", actions: [{ label: "Kontakt", href: "ueber-uns/kontakt/" }, { label: "Über MOVORA", href: "ueber-uns/" }] },
    ],
  },

  // Kundenkonto
  {
    path: "beitragen/",
    script: "contribute",
    description: "Neue Unternehmen, Linien oder Fahrzeuge vorschlagen und falsche Angaben melden.",
    sections: [
      { type: "hero", badge: "Mitmachen", title: "MOVORA mitgestalten", lead: "Fehlt ein Unternehmen, eine Linie oder ein Fahrzeug? Ist eine Angabe falsch? Schlag es vor. Jeder Beitrag wird geprüft, bevor er öffentlich wird.", image: img.review, bubbles: [{ icon: "pencil", title: "Vorschlagen", text: "Neue Einträge" }, { icon: "flag", title: "Melden", text: "Falsche Angaben" }] },
      { type: "contribution", title: "Dein Beitrag", text: "Für Beiträge brauchst du ein Konto. Unternehmen können ihr eigenes Profil zusätzlich beanspruchen." },
      { type: "steps", tone: "blue", title: "So wird geprüft", items: [["Einreichen", "Dein Beitrag geht mit Quelle in die Prüfung."], ["Automatische Prüfung", "Pflichtfelder, Missbrauchsschutz und Dubletten."], ["Moderation", "Das MOVORA-Team prüft den Beitrag."], ["Entscheidung", "Freigabe oder Ablehnung mit Begründung, protokolliert."]] },
      { type: "faq", title: "Häufige Fragen", items: [
        ["Wird mein Name veröffentlicht?", "Nein. Beiträge werden ohne deinen Namen geprüft und übernommen."],
        ["Wie viele Beiträge kann ich einreichen?", "Bis zu zehn Beiträge pro Tag. Das schützt vor Spam."],
        ["Kann ein Unternehmen so sein Profil übernehmen?", "Nein. Dafür gibt es den Weg „Profil beanspruchen“ mit Nachweis."],
      ] },
    ],
  },
  {
    path: "anmelden/",
    noindex: true,
    description: "Bei MOVORA anmelden: als Nutzerin, Nutzer oder als Unternehmen.",
    sections: [
      { type: "hero", badge: "Anmeldung", title: "Wie möchtest du MOVORA nutzen?", lead: "Nutzer und Unternehmen verwenden dieselbe sichere Anmeldung, erhalten aber unterschiedliche Rechte. Ein Unternehmensprofil wird erst nach einer Prüfung freigeschaltet." },
      { type: "cards", cols: 2, title: "Für Nutzer", text: "Mobilität bewerten und Informationen beitragen.", anchor: "registrieren", items: [
        { icon: "user", title: "Anmelden", text: "Bewertungen schreiben, Vorschläge einreichen und Favoriten verwalten.", href: "login.html", linkLabel: "Als Nutzer anmelden" },
        { icon: "pencil", title: "Registrieren", text: "Ein kostenloses Konto mit E-Mail-Adresse erstellen.", href: "login.html#registrieren", linkLabel: "Nutzerkonto erstellen" },
      ] },
      { type: "cards", cols: 3, tone: "blue", title: "Für Unternehmen", text: "Das eigene Unternehmensprofil verwalten.", items: [
        { icon: "building", title: "Unternehmen anmelden", text: "Mit einem Konto, das bereits einem Unternehmen zugeordnet ist.", href: "login.html?ziel=unternehmen", linkLabel: "Als Unternehmen anmelden" },
        { icon: "verified", title: "Profil beanspruchen", text: "Ein bestehendes Profil mit Nachweis übernehmen.", href: "unternehmen/profil-beanspruchen/", linkLabel: "Profil beanspruchen" },
        { icon: "dashboard", title: "Business Dashboard", text: "Flotte, Daten und Antworten auf Bewertungen verwalten.", href: "unternehmen/dashboard/", linkLabel: "Zum Dashboard" },
      ] },
      { type: "table", title: "Rollen und Rechte", caption: "Rechte je Kontoart", head: ["Konto", "Berechtigungen"], rows: [["Nutzer", "Bewerten, Vorschläge einreichen, Favoriten"], ["Unternehmensmitarbeiter", "Zugewiesenes Unternehmensprofil verwalten"], ["Unternehmensadministrator", "Mitarbeiter und Unternehmensdaten verwalten"], ["Moderator", "Vorschläge und Meldungen prüfen"], ["MOVORA-Administrator", "Plattform verwalten"]] },
      { type: "notice", icon: "shield", title: "Kein automatischer Zugriff", text: "Eine Registrierung allein gibt keinen Zugriff auf ein Unternehmensprofil. Dafür sind ein Nachweis und eine manuelle Freigabe nötig." },
    ],
  },
  {
    path: "registrieren/",
    noindex: true,
    description: "Ein MOVORA-Konto erstellen.",
    sections: [
      { type: "hero", badge: "Konto", title: "Bei MOVORA registrieren", lead: "Erstelle dein Konto mit deiner E-Mail-Adresse und bestätige anschließend deine Adresse. So kannst du später Fahrten bewerten und Anbieter merken.", image: img.review, bubbles: [{ icon: "mail", title: "E-Mail bestätigen", text: "Ein Klick genügt" }, { icon: "lock", title: "Sicher", text: "Passwort verschlüsselt" }], actions: [{ label: "Zur Registrierung", href: "login.html#registrieren" }, { label: "Anmelden", href: "login.html" }] },
      { type: "cards", title: "Was du mit einem Konto kannst", items: [
        { icon: "pencil", title: "Fahrten bewerten", text: "Eigene Erfahrungen teilen, sobald Bewertungen freigeschaltet sind." },
        { icon: "heart", title: "Favoriten merken", text: "Interessante Anbieter wiederfinden." },
        { icon: "user", title: "Profil verwalten", text: "Angaben ändern oder das Konto löschen." },
      ] },
      { type: "notice", icon: "lock", title: "Datensparsam", text: "Für ein Konto brauchst du nur eine E-Mail-Adresse und ein Passwort. Die Anmeldung läuft über Supabase Auth." },
      { type: "related", title: "Weiter", links: [["login.html", "Anmelden"], ["datenschutz/", "Datenschutz"], ["ueber-uns/faq/", "FAQ"]] },
    ],
  },
  {
    path: "dashboard/",
    noindex: true,
    description: "Übersicht über den persönlichen Bereich bei MOVORA.",
    sections: [
      { type: "hero", badge: "Mein Bereich", title: "Dein Bereich", lead: "Profil, Favoriten und eigene Bewertungen an einem Ort. Die persönlichen Funktionen sind in Vorbereitung.", actions: [{ label: "Zum Konto", href: "account.html" }] },
      { type: "cards", title: "Deine Bereiche", items: [
        { icon: "user", title: "Profil", text: "Deine Angaben verwalten.", href: "profil/", linkLabel: "Profil ansehen" },
        { icon: "heart", title: "Favoriten", text: "Interessante Anbieter später wiederfinden.", href: "favoriten/", linkLabel: "Favoriten ansehen" },
        { icon: "star", title: "Meine Bewertungen", text: "Eigene Erfahrungen im Blick behalten.", href: "meine-bewertungen/", linkLabel: "Bewertungen ansehen" },
      ] },
      { type: "states", tone: "gray", title: "So sehen Zustände aus" },
    ],
  },
  {
    path: "profil/",
    noindex: true,
    description: "Profil und Kontoeinstellungen bei MOVORA.",
    sections: [
      { type: "hero", badge: "Profil", title: "Dein Profil", lead: "Hier sollst du Anzeigename, E-Mail-Adresse und Passwort verwalten sowie dein Konto löschen können. Die Bearbeitung ist in Vorbereitung.", actions: [{ label: "Zum Konto", href: "account.html" }] },
      { type: "form", title: "Profilangaben", submit: "Änderungen speichern", fields: [
        { id: "profil-name", label: "Anzeigename", help: "Wird bei Bewertungen statt deines Namens gezeigt.", autocomplete: "nickname" },
        { id: "profil-email", label: "E-Mail-Adresse", type: "email", autocomplete: "email" },
      ] },
      { type: "cards", tone: "sand", eyebrow: "Datenschutz", title: "Deine Daten, deine Kontrolle", items: [
        { icon: "file", title: "Auskunft", text: "Welche Daten zu deinem Konto gespeichert sind." },
        { icon: "lock", title: "Passwort", text: "Passwort über den Link zum Zurücksetzen ändern.", href: "reset-password.html", linkLabel: "Passwort zurücksetzen" },
        { icon: "close", title: "Konto löschen", text: "Konto und Bewertungen endgültig entfernen." },
      ] },
    ],
  },
  {
    path: "favoriten/",
    noindex: true,
    description: "Gemerkte Anbieter bei MOVORA.",
    sections: [
      { type: "hero", badge: "Favoriten", title: "Deine Favoriten", lead: "Merke dir Anbieter, um sie später schnell wiederzufinden. Favoriten sind noch nicht verfügbar.", actions: [{ label: "Anbieter entdecken", href: "anbieter/" }] },
      { type: "states", title: "Deine Liste", items: [["neutral", "Leer", "Noch keine Favoriten", "Sobald Favoriten starten, erscheinen deine gemerkten Anbieter hier."]] },
      { type: "cards", tone: "blue", title: "Anbieter finden", items: [
        { icon: "search", title: "Verzeichnis", text: "Nach Name oder Stadt suchen.", href: "anbieter/", linkLabel: "Zum Verzeichnis" },
        { icon: "trophy", title: "Top-Anbieter", text: "Bestenlisten je Kategorie.", href: "anbieter/top/", linkLabel: "Zu den Top-Anbietern" },
        { icon: "route", title: "Mobilität", text: "Nach Mobilitätsart stöbern.", href: "mobilitaet/", linkLabel: "Zur Mobilität" },
      ] },
    ],
  },
  {
    path: "meine-bewertungen/",
    noindex: true,
    description: "Eigene Bewertungen bei MOVORA verwalten.",
    sections: [
      { type: "hero", badge: "Meine Bewertungen", title: "Deine Bewertungen", lead: "Hier siehst du deine Bewertungen und deren Prüfstatus. Bewertungen sind in Vorbereitung.", actions: [{ label: "Bewertung schreiben", href: "bewertungen/schreiben/" }] },
      { type: "states", title: "Deine Bewertungen", items: [["neutral", "Leer", "Noch keine Bewertungen", "Wenn du eine Fahrt bewertest, erscheint sie hier mit ihrem Prüfstatus."]] },
      { type: "table", tone: "gray", title: "Prüfstatus erklärt", caption: "Mögliche Zustände einer Bewertung", head: ["Status", "Bedeutung"], rows: [["Eingegangen", "Die Bewertung wartet auf Prüfung."], ["Veröffentlicht", "Die Bewertung ist im Profil sichtbar."], ["Rückfrage", "Wir brauchen eine Ergänzung von dir."], ["Abgelehnt", "Die Bewertung verstößt gegen die Regeln."]] },
    ],
  },

  // Administration
  {
    path: "admin/",
    noindex: true,
    description: "Öffentliche Vorschau der geplanten MOVORA-Administration, ohne Funktionen oder Daten.",
    documentTitle: "Admin · Vorschau",
    sections: [
      adminIntro("Administration", "Öffentlich zugängliche Informationsseiten zur geplanten Verwaltung. Es gibt hier keinen geschützten Admin-Bereich und keine Verwaltungsfunktionen."),
      { type: "cards", cols: 4, title: "Bereiche", items: [
        { icon: "building", title: "Anbieter", text: "Einträge prüfen und freigeben.", href: "admin/anbieter/", linkLabel: "Zur Anbieterprüfung" },
        { icon: "message", title: "Beiträge", text: "Vorschläge und Meldungen moderieren.", href: "admin/bewertungen/", linkLabel: "Zur Moderation" },
        { icon: "chart", title: "Scoring", text: "Methodik und Freigaben.", href: "admin/scoring/", linkLabel: "Zur Scoring-Vorschau" },
        { icon: "database", title: "Quellen", text: "Importe und Qualität.", href: "admin/datenquellen/", linkLabel: "Zur Quellen-Vorschau" },
      ] },
      { type: "notice", icon: "lock", noticeTone: "sand", title: "Sicherheit", text: "Freigaben und Moderation laufen über Datenbankfunktionen mit Rollenprüfung, Row Level Security und Audit-Protokoll. Ohne passende Rolle zeigen die Seiten keine Daten." },
      { type: "states", tone: "gray", title: "Zustände in der Verwaltung" },
    ],
  },
  {
    path: "admin/anbieter/",
    script: "admin",
    noindex: true,
    description: "Statische Vorschau zur Anbieterverwaltung, ohne Daten oder Funktionen.",
    sections: [
      { type: "hero", badge: "Moderation", badgeTone: "error", title: "Anbieter verwalten", lead: "Neue Unternehmenseinträge prüfen und freigeben. Jede Entscheidung braucht eine Begründung und wird im Audit-Protokoll gespeichert.", note: "Die Berechtigung prüft die Datenbank. Ohne Rolle Admin oder Datenoperator werden keine Daten angezeigt." },
      { type: "adminQueue", queue: "companies", title: "Warten auf Prüfung", text: "Prüfe Name, offizielle Website, Impressum, Kategorie und Quellen, bevor du freigibst." },
      { type: "steps", tone: "blue", title: "Ablauf der Prüfung", items: [["Eingang", "Vorschlag oder Import mit Quelle."], ["Prüfung", "Rechtlicher Name, Konzernzugehörigkeit, Kategorie, Gebiet."], ["Freigabe", "Veröffentlichung ohne Score."], ["Pflege", "Änderungen werden protokolliert."]] },
    ],
  },
  {
    path: "admin/bewertungen/",
    noindex: true,
    script: "admin",
    description: "Moderation von Vorschlägen und Meldungen. Daten nur mit Moderationsrolle.",
    sections: [
      { type: "hero", badge: "Moderation", badgeTone: "error", title: "Beiträge moderieren", lead: "Vorschläge für neue Einträge und Meldungen zu falschen Angaben prüfen. Jede Entscheidung wird begründet und protokolliert.", note: "Die Berechtigung prüft die Datenbank. Ohne Moderationsrolle werden keine Daten angezeigt." },
      { type: "adminQueue", queue: "contributions", title: "Warten auf Prüfung" },
      { type: "adminQueue", queue: "reviews", title: "Fahrgastbewertungen", text: "Neue Bewertungen prüfen. Veröffentlicht wird nur, was sachlich ist und keine Personen nennt." },
      { type: "cards", tone: "sand", title: "Prüfregeln", items: [
        { icon: "user", title: "Personenbezug", text: "Namen von Personen und Kennzeichen werden nicht übernommen." },
        { icon: "refresh", title: "Dubletten", text: "Vor der Annahme nach vorhandenen Einträgen suchen." },
        { icon: "link", title: "Quellen", text: "Neue Einträge nur mit überprüfbarer Quelle anlegen." },
      ] },
    ],
  },
  {
    path: "admin/scoring/",
    noindex: true,
    description: "Statische Vorschau zu Methodik und Qualitätsanforderungen des MOVORA Scoring, ohne Berechnung oder Konfiguration.",
    sections: [
      adminIntro("Scoring und Datenqualität", "Die Methodik ist ein fachlich zu prüfender Entwurf. Diese Seite aktiviert keine Berechnung und erteilt keine Freigabe."),
      { type: "facts", title: "Stand", items: [["Bewertungsdaten", "Nicht angebunden"], ["Datenstand", "Nicht verfügbar"], ["Konfidenz", "Nicht bestimmt"], ["Gewichtungen", "Nicht freigegeben"]] },
      { type: "cards", cols: 2, tone: "blue", title: "Grundsätze", items: [
        { icon: "users", title: "Getrennte Perspektiven", text: "Community und Betrieb werden getrennt eingeordnet." },
        { icon: "info", title: "Fehlende Daten sind keine schlechte Leistung", text: "Unterhalb der Mindeststichprobe erscheint „nicht genug Daten“." },
      ] },
      { type: "related", title: "Weiter", links: [["score/methodik/", "Öffentliche Methodik"], ["score/kriterien/", "Einzelkriterien"]] },
    ],
  },
  {
    path: "admin/datenquellen/",
    noindex: true,
    description: "Statische Vorschau zur Verwaltung von Datenquellen und Importen, ohne Daten oder Funktionen.",
    sections: [
      adminIntro("Datenquellen und Importe", "So sollen Quellen, Importläufe und Qualitätsprüfungen überwacht werden."),
      { type: "table", title: "Quellenübersicht", caption: "Geplante Quellen, keine produktive Anbindung", head: ["Quelle", "Inhalt", "Adresse", "Lizenz", "Status"], rows: sourceRows },
      { type: "table", tone: "gray", title: "Importläufe", caption: "Vorlage ohne Daten", head: ["Quelle", "Start", "Datensätze", "Qualitätsprüfung"], rows: [["Keine Importe", "—", "—", "—"]] },
    ],
  },

  // Rechtliches
  {
    path: "rechtliches/",
    description: "Rechtliche Hinweise zu MOVORA: Impressum, Datenschutz, AGB und Cookies.",
    sections: [
      { type: "hero", badge: "Rechtliches", title: "Rechtliches", lead: "Alle rechtlichen Informationen an einem Ort. Die Texte sind Entwürfe und werden vor der Veröffentlichung rechtlich geprüft." },
      { type: "cards", cols: 2, title: "Dokumente", items: [
        { icon: "building", title: "Impressum", text: "Anbieterkennzeichnung.", href: "impressum/", linkLabel: "Impressum ansehen" },
        { icon: "lock", title: "Datenschutz", text: "Welche Daten verarbeitet werden.", href: "datenschutz/", linkLabel: "Datenschutz ansehen" },
        { icon: "file", title: "AGB", text: "Regeln für die Nutzung.", href: "agb/", linkLabel: "AGB ansehen" },
        { icon: "info", title: "Cookies", text: "Speicher im Browser.", href: "cookies/", linkLabel: "Cookies ansehen" },
      ] },
    ],
  },
  {
    path: "impressum/",
    description: "Impressum von MOVORA: Diese Seite ist eine Vorschau. Die rechtlich geprüften Anbieterangaben werden vor der Veröffentlichung ergänzt.",
    sections: [
      { type: "hero", badge: "Entwurf", badgeTone: "neutral", title: "Impressum", lead: "Diese Seite ist eine Vorschau. Die rechtlich geprüften Anbieterangaben werden vor einer Veröffentlichung ergänzt." },
      { type: "prose", title: "Angaben", html: '<h2>Anbieter</h2><p><span class="mv-placeholder">Name, Rechtsform und ladungsfähige Anschrift werden ergänzt.</span></p><h2>Kontakt</h2><p><span class="mv-placeholder">E-Mail-Adresse und weitere Kontaktangaben werden ergänzt.</span></p><h2>Register und Steuer</h2><p><span class="mv-placeholder">Handelsregister, Registernummer und Umsatzsteuer-ID, falls vorhanden.</span></p><h2>Verantwortlich für den Inhalt</h2><p><span class="mv-placeholder">Name und Anschrift werden ergänzt.</span></p>' },
      { type: "related", title: "Weiter", links: [["rechtliches/", "Rechtliches"], ["datenschutz/", "Datenschutz"]] },
    ],
  },
  {
    path: "datenschutz/",
    description: "Datenschutzhinweise von MOVORA: Überblick, welche Daten die Website technisch verarbeitet. Der rechtlich geprüfte Volltext folgt vor der Veröffentlichung.",
    sections: [
      { type: "hero", badge: "Entwurf", badgeTone: "neutral", title: "Datenschutz", lead: "Ein Überblick, welche Daten die Website technisch verarbeitet. Der vollständige, rechtlich geprüfte Text folgt vor der Veröffentlichung." },
      { type: "cards", title: "Auf einen Blick", items: [
        { icon: "shield", title: "Keine Tracker", text: "Die Website lädt keine Analyse- oder Werbedienste." },
        { icon: "file", title: "Lokale Schriften", text: "Schriften und Bilder werden von MOVORA selbst ausgeliefert." },
        { icon: "lock", title: "Anmeldung", text: "Konten werden über Supabase Auth verwaltet." },
      ] },
      { type: "prose", tone: "gray", title: "Verarbeitung im Detail", html: '<h2>Konto und Anmeldung</h2><p>Für ein Konto werden E-Mail-Adresse und Passwort über Supabase Auth verarbeitet. Die Sitzung wird im Speicher deines Browsers abgelegt.</p><h2>Anbieterverzeichnis</h2><p>Das Verzeichnis lädt öffentliche Unternehmensdaten aus der MOVORA-Datenbank. Dabei werden keine personenbezogenen Daten von dir übertragen.</p><h2>Hosting</h2><p>Die Website wird bei Vercel gehostet. Beim Aufruf verarbeitet der Hoster technisch notwendige Verbindungsdaten wie die IP-Adresse in Server-Logs. <span class="mv-placeholder">Auftragsverarbeitung, Serverstandort und Drittlandübermittlung sind rechtlich zu prüfen.</span></p><h2>Bewertungen</h2><p>Wenn du eine Bewertung abgibst, wird sie mit deinem Konto verknüpft und vor der Veröffentlichung geprüft. Öffentlich sichtbar ist sie ohne Angabe deiner Konto-Kennung. <span class="mv-placeholder">Speicherdauer und Löschkonzept werden ergänzt.</span></p><h2>Verantwortliche Stelle</h2><p><span class="mv-placeholder">Name, Anschrift und Kontakt der verantwortlichen Stelle werden ergänzt.</span></p><h2>Deine Rechte</h2><p><span class="mv-placeholder">Auskunft, Berichtigung, Löschung, Widerspruch und Beschwerde bei der Aufsichtsbehörde: Text wird rechtlich geprüft ergänzt.</span></p>' },
      { type: "related", title: "Weiter", links: [["cookies/", "Cookies"], ["impressum/", "Impressum"], ["ueber-uns/kontakt/", "Kontakt"]] },
    ],
  },
  {
    path: "agb/",
    description: "Allgemeine Geschäftsbedingungen von MOVORA: Die geplanten Grundsätze der Nutzung. Die rechtlich geprüfte Fassung folgt vor der Veröffentlichung.",
    sections: [
      { type: "hero", badge: "Entwurf", badgeTone: "neutral", title: "Allgemeine Geschäftsbedingungen", lead: "Die Nutzungsbedingungen werden vor einer Veröffentlichung rechtlich geprüft und ergänzt. Die folgenden Punkte beschreiben die geplanten Grundsätze." },
      { type: "prose", title: "Geplante Grundsätze", html: "<h2>Bewertungen</h2><p>Bewertungen müssen auf eigenen Erfahrungen beruhen, sachlich sein und dürfen keine Personen namentlich nennen.</p><h2>Unternehmen</h2><p>Bezahlte Leistungen haben keinen Einfluss auf Scores, Platzierungen oder die Veröffentlichung von Bewertungen.</p><h2>Verfügbarkeit</h2><p>Funktionen, die als Vorschau gekennzeichnet sind, stehen noch nicht zur Verfügung.</p>" },
      { type: "related", title: "Weiter", links: [["rechtliches/", "Rechtliches"], ["datenschutz/", "Datenschutz"]] },
    ],
  },
  {
    path: "cookies/",
    description: "Hinweise zu Cookies und Browser-Speicher bei MOVORA.",
    sections: [
      { type: "hero", badge: "Entwurf", badgeTone: "neutral", title: "Cookies", lead: "MOVORA setzt keine Werbe- oder Analyse-Cookies. Für die Anmeldung wird nur technisch notwendiger Speicher im Browser genutzt." },
      { type: "table", title: "Genutzter Speicher", caption: "Technisch notwendiger Browser-Speicher", head: ["Zweck", "Art", "Anbieter", "Notwendig"], rows: [["Anmeldesitzung", "Lokaler Browser-Speicher", "Supabase Auth", "Ja, nur bei Anmeldung"], ["Analyse", "—", "Nicht genutzt", "—"], ["Werbung", "—", "Nicht genutzt", "—"]] },
      { type: "related", title: "Weiter", links: [["datenschutz/", "Datenschutz"], ["rechtliches/", "Rechtliches"]] },
    ],
  },
];
