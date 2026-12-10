import { icon } from "./icons.js";

// SECTION 7 START: Startseite - gemeinsamer Footer
const columns = [
  ["Mobilität", [["mobilitaet/", "Alle Mobilitätsarten"], ["mobilitaet/bahn/", "Bahn"], ["mobilitaet/fernverkehr/", "Fernverkehr"], ["mobilitaet/regionalverkehr/", "Regionalverkehr"], ["mobilitaet/bus/", "Bus"], ["mobilitaet/fernbus/", "Fernbus"], ["mobilitaet/regionalbus/", "Regionalbus"], ["mobilitaet/taxi/", "Taxi"], ["linien/", "Linien & Strecken"], ["fahrzeuge/", "Fahrzeuge"], ["verbindungen/", "Verbindung suchen"]]],
  ["Anbieter & Bewertungen", [["anbieter/", "Alle Anbieter"], ["anbieter/top/", "Top-Anbieter"], ["anbieter/vergleichen/", "Anbieter vergleichen"], ["bewertungen/", "Bewertungen"], ["bewertungen/schreiben/", "Bewertung schreiben"]]],
  ["MOVORA", [["score/", "MOVORA Score"], ["score/methodik/", "Methodik"], ["score/datenquellen/", "Herkunft der Daten"], ["unternehmen/", "Für Unternehmen"], ["unternehmen/preise/", "Preise"], ["ueber-uns/", "Über MOVORA"], ["ueber-uns/faq/", "FAQ"], ["ueber-uns/kontakt/", "Kontakt"], ["beitragen/", "Eintrag vorschlagen"]]],
  ["Konto & Recht", [["anmelden/", "Anmelden"], ["registrieren/", "Registrieren"], ["rechtliches/", "Rechtliches"], ["impressum/", "Impressum"], ["datenschutz/", "Datenschutz"], ["agb/", "AGB"], ["cookies/", "Cookies"], ["admin/", "Admin-Vorschau"]]],
];

export const footerMarkup = (root) => `
  <footer class="site-footer mv-footer">
    <div class="container">
      <div class="mv-footer-card">
        <div class="mv-footer-intro">
          <img src="${root}/brand/movora-primary-480.webp" width="480" height="120" loading="lazy" decoding="async" alt="MOVORA – Mobilitätsqualität bewerten und vergleichen" />
          <p>Mobilitätsqualität in Deutschland verständlich, nachvollziehbar und unabhängig eingeordnet.</p>
          <ul class="mv-footer-principles">
            <li>${icon("check")}Keine erfundenen Scores</li>
            <li>${icon("check")}Quellen offen benannt</li>
            <li>${icon("check")}Rankings nicht käuflich</li>
          </ul>
        </div>
        <nav class="mv-footer-columns" aria-label="Footernavigation">
          ${columns.map(([title, links]) => `<div><h2>${title}</h2><ul>${links.map(([path, label]) => `<li><a href="${root}/${path}">${label}</a></li>`).join("")}</ul></div>`).join("")}
        </nav>
      </div>
      <div class="mv-footer-bottom">
        <span>&copy; <span data-current-year></span> MOVORA</span>
        <span>Fotos: <a href="https://unsplash.com/photos/a-train-station-with-people-cPGqbk2WPvE">Paul Steiner</a> und <a href="https://unsplash.com/photos/buses-on-road-during-daytime-6Cc7izF3muU">Artem Sapegin</a> / Unsplash. Mit „KI-Bild“ gekennzeichnete Fotos sind KI-generiert. Fahrplan- und Haltestellendaten: <a href="https://www.opendata-oepnv.de">DELFI e.V.</a>, CC BY 4.0.</span>
        <a href="#main">Nach oben</a>
      </div>
    </div>
  </footer>`;
// SECTION 7 END: Startseite - gemeinsamer Footer
