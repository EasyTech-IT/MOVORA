import { getSupabase } from "./supabase.js";
import { headerMarkup } from "./header.js";
import { footerMarkup } from "./footer.js";
import { groupLabels, sitePages } from "./site-map.js";

const normalize = (value) => value.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// SECTION 1 START: Startseite - Navigation, Konto und Seitensuche
function markCurrentPage() {
  const page = document.body.dataset.page;
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (page === link.dataset.nav) link.setAttribute("aria-current", "page");
  }
}

async function updateAccountLinks() {
  const { client } = getSupabase();
  if (!client) return;

  const { data, error } = await client.auth.getSession();
  if (error) {
    console.error("MOVORA session lookup failed", { code: error.code });
    return;
  }
  if (!data.session) return;

  const accountLink = document.querySelector("[data-account-link]");
  const accountCta = document.querySelector("[data-account-cta]");
  if (accountLink) {
    accountLink.href = `${document.body.dataset.root || "."}/account.html`;
    accountLink.textContent = "Konto";
  }
  if (accountCta) {
    accountCta.href = `${document.body.dataset.root || "."}/account.html`;
    accountCta.textContent = "Zum Konto";
  }
}

function setupSiteSearch(header, root) {
  const form = header.querySelector("[data-site-search]");
  const input = header.querySelector("#site-search-query");
  const panel = header.querySelector("[data-site-search-panel]");
  const list = header.querySelector("[data-site-search-results]");
  const status = header.querySelector("[data-site-search-status]");
  if (!form || !input || !panel || !list || !status) {
    console.error("MOVORA site search is missing required elements");
    return;
  }

  const entries = sitePages.map((page) => ({
    ...page,
    haystack: normalize(`${page.title} ${groupLabels[page.group]} ${page.terms}`),
  }));

  const close = () => {
    panel.hidden = true;
    input.setAttribute("aria-expanded", "false");
  };

  const render = () => {
    const query = normalize(input.value.trim());
    list.replaceChildren();
    if (!query) {
      status.textContent = "";
      close();
      return [];
    }
    const words = query.split(/\s+/);
    const results = entries.filter((entry) => words.every((word) => entry.haystack.includes(word))).slice(0, 8);
    for (const result of results) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `${root}/${result.path}`;
      const title = document.createElement("span");
      title.textContent = result.title;
      const group = document.createElement("small");
      group.textContent = groupLabels[result.group];
      link.append(title, group);
      item.append(link);
      list.append(item);
    }
    const providerItem = document.createElement("li");
    const providerLink = document.createElement("a");
    providerLink.href = `${root}/anbieter/?q=${encodeURIComponent(input.value.trim())}`;
    providerLink.dataset.providerSearch = "";
    const providerTitle = document.createElement("span");
    providerTitle.textContent = `Im Anbieterverzeichnis nach \u201E${input.value.trim()}\u201C suchen`;
    const providerGroup = document.createElement("small");
    providerGroup.textContent = "Anbieter";
    providerLink.append(providerTitle, providerGroup);
    providerItem.append(providerLink);
    list.append(providerItem);
    status.textContent = results.length
      ? `${results.length} ${results.length === 1 ? "Seite gefunden" : "Seiten gefunden"}.`
      : "Keine passende Seite gefunden. Du kannst im Anbieterverzeichnis suchen.";
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    return results;
  };

  input.addEventListener("input", render);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input.value.trim()) {
      status.textContent = "Gib einen Suchbegriff ein.";
      panel.hidden = false;
      input.setAttribute("aria-expanded", "true");
      return;
    }
    if (render().length) list.querySelector("a")?.focus();
  });
  form.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    close();
    input.focus();
  });
  document.addEventListener("click", (event) => {
    if (!form.contains(event.target)) close();
  });
}
// SECTION 1 END: Startseite - Navigation, Konto und Seitensuche

function setupPreviewForms() {
  for (const form of document.querySelectorAll("[data-preview-form]")) {
    const status = form.querySelector("[data-preview-status]");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (status) {
        status.textContent = "Vorschau: Es wurden keine Daten gesendet oder gespeichert. Diese Funktion ist noch nicht verfügbar.";
      }
    });
  }
}

function setupScoreDemos() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  for (const demo of document.querySelectorAll("[data-score-demo]")) {
    const fill = demo.querySelector("[data-score-fill]");
    const replay = demo.querySelector("[data-score-replay]");
    const status = demo.querySelector("[data-score-status]");
    if (!fill || !replay || !status) continue;
    let animation;
    replay.addEventListener("click", () => {
      animation?.cancel();
      if (reducedMotion.matches) {
        status.textContent = "Reduzierte Bewegung ist aktiviert. Der Beispielwert bleibt sichtbar.";
        return;
      }
      status.textContent = "";
      animation = fill.animate(
        [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: 1000, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    });
  }
}

// SECTION 1 START: Startseite - gemeinsame Seitenhülle und Footer
export function mountSiteShell() {
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");
  if (!header || !footer) {
    console.error("MOVORA page is missing its shared header or footer mount point");
    return;
  }
  const root = document.body.dataset.root || ".";
  header.innerHTML = headerMarkup(root);
  footer.innerHTML = footerMarkup(root);
  const year = footer.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());
  const toggler = header.querySelector(".mv-menu-button");
  const navigation = header.querySelector("#movora-navigation");
  navigation?.addEventListener("show.bs.collapse", () => toggler?.setAttribute("aria-label", "Menü schließen"));
  navigation?.addEventListener("hide.bs.collapse", () => toggler?.setAttribute("aria-label", "Menü öffnen"));
  markCurrentPage();
  setupSiteSearch(header, root);
  setupPreviewForms();
  setupScoreDemos();
  void updateAccountLinks();
}
// SECTION 1 END: Startseite - gemeinsame Seitenhülle und Footer
