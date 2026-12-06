import "./app.js";
import { icon } from "./icons.js";
import { connectionProviders, describeTrip, rankProviders } from "./connection-providers.js";

// SECTION 4 START: Verbindungssuche - Reise und Auskünfte
const form = document.querySelector("[data-connection-form]");
const results = document.querySelector("[data-connection-results]");
const summary = document.querySelector("[data-connection-summary]");
const list = document.querySelector("[data-connection-providers]");
const status = document.querySelector("[data-connection-status]");
const copyButton = document.querySelector("[data-connection-copy]");

function pad(value) {
  return String(value).padStart(2, "0");
}

function renderProvider(provider) {
  const item = document.createElement("li");
  item.className = "mv-provider";
  const text = document.createElement("div");
  const name = document.createElement("h4");
  name.textContent = provider.name;
  const scope = document.createElement("span");
  scope.className = "kit-badge kit-badge--info";
  scope.textContent = provider.scope;
  const description = document.createElement("p");
  description.textContent = provider.description;
  text.append(scope, name, description);

  const link = document.createElement("a");
  link.className = "btn btn-primary";
  link.href = provider.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.innerHTML = `Zur Fahrplanauskunft${icon("arrow", "kit-line-icon mv-btn-icon")}`;
  link.setAttribute("aria-label", `Zur Fahrplanauskunft von ${provider.name} (öffnet in neuem Tab)`);
  item.append(text, link);
  return item;
}

if (form && results && summary && list && status && copyButton) {
  const now = new Date();
  form.elements.datum.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  form.elements.zeit.value = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  let currentTrip = "";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const start = data.start.trim();
    const ziel = data.ziel.trim();
    if (start.toLocaleLowerCase("de") === ziel.toLocaleLowerCase("de")) {
      form.elements.ziel.setCustomValidity("Start und Ziel müssen sich unterscheiden.");
      form.reportValidity();
      const clearZiel = () => form.elements.ziel.setCustomValidity("");
      form.elements.ziel.addEventListener("input", clearZiel, { once: true });
      form.elements.start.addEventListener("input", clearZiel, { once: true });
      return;
    }

    currentTrip = describeTrip({ ...data, start, ziel });
    summary.textContent = currentTrip;
    status.textContent = "";
    list.replaceChildren(...rankProviders(connectionProviders, { mode: data.verkehrsmittel, region: data.region }).map(renderProvider));
    results.hidden = false;
    results.focus();
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentTrip);
      status.textContent = "Reise kopiert. Du kannst sie beim Anbieter einfügen.";
    } catch {
      status.textContent = `Kopieren war nicht möglich. Deine Reise: ${currentTrip}`;
    }
  });
} else {
  console.error("MOVORA connection search is missing required elements");
}
// SECTION 4 END: Verbindungssuche - Reise und Auskünfte
