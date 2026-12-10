import { icon } from "./icons.js";
import { quickLinks, sections } from "./site-map.js";

// SECTION 1 START: Startseite - gemeinsamer Header und Menü
export const headerMarkup = (root) => `
  <div class="mv-topbar">
    <div class="container mv-topbar-inner">
      <p class="mv-topbar-note">${icon("shield")}<span>Unabhängig bewertet. Fehlende Daten bleiben sichtbar.</span></p>
      <form class="mv-search" role="search" aria-label="Seitensuche" data-site-search>
        <label class="visually-hidden" for="site-search-query">MOVORA durchsuchen</label>
        <div class="mv-search-field">
          ${icon("search")}
          <input id="site-search-query" type="search" autocomplete="off" placeholder="Seiten suchen, z. B. Fernbus oder Methodik" aria-controls="site-search-panel" aria-expanded="false" />
          <button type="submit">Suchen</button>
        </div>
        <div class="mv-search-panel" id="site-search-panel" data-site-search-panel hidden>
          <p class="mv-search-status" data-site-search-status role="status" aria-live="polite"></p>
          <ul data-site-search-results></ul>
        </div>
      </form>
      <nav class="mv-topbar-links" aria-label="Schnellzugriff">
        ${quickLinks.map((link) => `<a${link.key ? ` data-nav="${link.key}"` : ""} href="${root}/${link.path}">${link.key === "connections" ? icon("route") : ""}${link.label}</a>`).join("")}
      </nav>
    </div>
  </div>
  <header class="site-header">
    <nav class="container mv-nav" aria-label="Hauptnavigation">
      <a class="mv-island mv-island-brand" href="${root}/index.html" aria-label="MOVORA Startseite">
        <img src="${root}/brand/movora-wordmark-320.webp" width="320" height="49" alt="" />
      </a>
      <button class="mv-island mv-menu-button" type="button" data-bs-toggle="collapse" data-bs-target="#movora-navigation" aria-controls="movora-navigation" aria-expanded="false" aria-label="Menü öffnen">
        ${icon("menu")}<span aria-hidden="true">Menü</span>
      </button>
      <div class="collapse mv-collapse" id="movora-navigation">
        <ul class="mv-island mv-island-links">
          ${sections.map((section) => `<li><a class="mv-link" data-nav="${section.key}" href="${root}/${section.path}">${section.label}</a></li>`).join("")}
        </ul>
        <ul class="mv-island mv-island-more" aria-label="Weitere Bereiche">
          ${quickLinks.map((link) => `<li><a class="mv-link" href="${root}/${link.path}">${link.label}</a></li>`).join("")}
        </ul>
        <div class="mv-island mv-island-account">
          <a class="mv-link" data-account-link href="${root}/anmelden/">Anmelden</a>
          <a class="mv-link mv-link--primary" data-account-cta href="${root}/anmelden/#registrieren">Konto öffnen</a>
        </div>
      </div>
    </nav>
  </header>`;
// SECTION 1 END: Startseite - gemeinsamer Header und Menü
