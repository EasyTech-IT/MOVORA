import "./app.js";
import { catalogIssueFromCode, catalogIssueMessage, parseProviderRows } from "./catalog.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";

// SECTION 4 START: Startseite - Anbieterverzeichnis
const searchForm = document.querySelector("[data-provider-search]");
const searchInput = document.querySelector("#provider-query");
const status = document.querySelector("[data-catalog-status]");
const list = document.querySelector("[data-provider-list]");
const providersState = { items: [], issue: null };

function setCatalogStatus(message) {
  status.textContent = message;
  status.setAttribute("aria-busy", "false");
  list.setAttribute("aria-busy", "false");
}

function renderSkeletons() {
  list.replaceChildren();
  for (let index = 0; index < 3; index += 1) {
    const column = document.createElement("div");
    column.className = "col-md-6 col-xl-4";
    column.setAttribute("aria-hidden", "true");
    const card = document.createElement("div");
    card.className = "provider-skeleton";
    for (const className of [
      "skeleton-line skeleton-line--short",
      "skeleton-line",
      "skeleton-line skeleton-line--medium",
      "skeleton-line skeleton-line--footer",
    ]) {
      const line = document.createElement("span");
      line.className = className;
      card.append(line);
    }
    column.append(card);
    list.append(column);
  }
}

function renderProvider(provider) {
  const column = document.createElement("div");
  column.className = "col-md-6 col-xl-4";
  const card = document.createElement("article");
  card.className = "provider-card h-100";

  const image = document.createElement("div");
  image.className = "provider-image-placeholder";
  image.setAttribute("aria-hidden", "true");
  card.append(image);

  if (provider.transport) {
    const category = document.createElement("p");
    category.className = "provider-category";
    category.textContent = provider.transport;
    card.append(category);
  }

  const heading = document.createElement("h3");
  heading.className = "provider-name";
  const profileLink = document.createElement("a");
  profileLink.href = `${document.body.dataset.root || "."}/anbieter/profil/?slug=${encodeURIComponent(provider.slug)}`;
  profileLink.textContent = provider.name;
  heading.append(profileLink);
  card.append(heading);

  if (provider.city) {
    const city = document.createElement("p");
    city.className = "provider-city";
    city.textContent = provider.city;
    card.append(city);
  }
  if (provider.description) {
    const description = document.createElement("p");
    description.className = "provider-description";
    description.textContent = provider.description;
    card.append(description);
  }

  const scoreStatus = document.createElement("p");
  scoreStatus.className = "provider-score-status";
  scoreStatus.textContent = "Eine Bewertung erscheint erst mit nachvollziehbarer Datenbasis.";
  card.append(scoreStatus);
  column.append(card);
  return column;
}

function renderProviders() {
  list.replaceChildren();
  if (providersState.issue) {
    setCatalogStatus(catalogIssueMessage(providersState.issue));
    return;
  }

  const query = searchInput.value.trim().toLocaleLowerCase("de");
  const results = providersState.items.filter((provider) =>
    [provider.name, provider.city, provider.transport, provider.description]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("de")
      .includes(query),
  );

  if (!results.length) {
    setCatalogStatus(
      providersState.items.length
        ? "Keine veröffentlichten Einträge passen zu deiner Suche."
        : "Im MOVORA-Verzeichnis sind derzeit keine Anbieter veröffentlicht.",
    );
    return;
  }

  setCatalogStatus(
    `${results.length} ${results.length === 1 ? "veröffentlichter Eintrag" : "veröffentlichte Einträge"} im MOVORA-Verzeichnis.`,
  );
  const limit = Number(list.dataset.previewLimit) || 0;
  const preview = limit && !query && results.length > limit;
  if (preview) setCatalogStatus(`${limit} von ${results.length} Eintr\u00E4gen. Suche nach Namen oder \u00F6ffne das ganze Verzeichnis.`);
  for (const provider of preview ? results.slice(0, limit) : results) list.append(renderProvider(provider));
}

async function loadProviders() {
  renderSkeletons();
  const { client, issue } = getSupabase();
  if (!client) {
    providersState.issue = issue;
    list.replaceChildren();
    setCatalogStatus(supabaseIssueMessage(issue));
    return;
  }

  try {
    const { data, error } = await client
      .from("companies")
      .select("id,slug,name,headquarters_city,description,transport_mode:transport_modes!companies_mode_id_fkey(label_de)")
      .order("name", { ascending: true })
      .limit(100);

    if (error) {
      console.error("MOVORA provider catalog request failed", { code: error.code });
      providersState.issue = catalogIssueFromCode(error.code);
      list.replaceChildren();
      setCatalogStatus(catalogIssueMessage(providersState.issue));
      return;
    }

    const providers = parseProviderRows(data);
    if (!providers) {
      console.error("MOVORA provider catalog returned invalid data");
      providersState.issue = "request-failed";
      list.replaceChildren();
      setCatalogStatus(catalogIssueMessage(providersState.issue));
      return;
    }

    providersState.items = providers;
    providersState.issue = null;
    renderProviders();
  } catch (error) {
    console.error("MOVORA provider catalog request could not be completed", error);
    providersState.issue = "request-failed";
    list.replaceChildren();
    setCatalogStatus(catalogIssueMessage(providersState.issue));
  }
}

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  renderProviders();
});
const presetQuery = new URLSearchParams(window.location.search).get("q");
if (presetQuery && searchInput) searchInput.value = presetQuery.slice(0, 100);
searchInput?.addEventListener("input", renderProviders);
void loadProviders();
// SECTION 4 END: Startseite - Anbieterverzeichnis
