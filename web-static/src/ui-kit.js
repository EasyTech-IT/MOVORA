import "./app.js";
import "@fontsource-variable/montserrat/wght.css";
import "./ui-kit.css";

const dialog = document.querySelector(".kit-dialog");
const openDialog = document.querySelector("[data-open-kit-dialog]");

if (dialog instanceof HTMLDialogElement && openDialog) {
  openDialog.addEventListener("click", () => dialog.showModal());
} else {
  console.error("MOVORA UI-Kit dialog or its trigger is missing");
}

const searchForm = document.querySelector("[data-kit-search]");
const searchInput = document.querySelector("#kit-page-query");
const searchResults = document.querySelector("[data-kit-search-results]");
const searchStatus = document.querySelector("[data-kit-search-status]");

if (searchForm && searchInput && searchResults && searchStatus) {
  const searchItems = [...searchResults.querySelectorAll("[data-search-terms]")];
  const normalize = (value) => value.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const updateSearch = () => {
    const query = normalize(searchInput.value.trim());
    if (!query) {
      searchResults.hidden = true;
      searchStatus.textContent = "";
      return;
    }

    let count = 0;
    for (const item of searchItems) {
      const matches = normalize(item.dataset.searchTerms).includes(query);
      item.hidden = !matches;
      if (matches) count += 1;
    }
    searchResults.hidden = count === 0;
    searchStatus.textContent = count
      ? `${count} ${count === 1 ? "Seite gefunden" : "Seiten gefunden"}.`
      : "Keine passende Seite gefunden. Versuche einen anderen Suchbegriff.";
  };

  searchInput.addEventListener("input", updateSearch);
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (searchInput.value.trim()) updateSearch();
    else searchStatus.textContent = "Gib einen Suchbegriff ein.";
  });
} else {
  console.error("MOVORA UI-Kit page search is missing required elements");
}

const scoreFill = document.querySelector("[data-score-fill]");
const scoreReplay = document.querySelector("[data-score-replay]");
const scoreStatus = document.querySelector("[data-score-status]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let scoreAnimation;

if (scoreFill && scoreReplay && scoreStatus) {
  scoreReplay.addEventListener("click", () => {
    scoreAnimation?.cancel();
    if (reducedMotion.matches) {
      scoreStatus.textContent = "Reduzierte Bewegung ist aktiviert. Der Beispielwert bleibt sichtbar.";
      return;
    }

    scoreStatus.textContent = "";
    scoreAnimation = scoreFill.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { duration: 1000, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
  });
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) scoreAnimation?.cancel();
  });
} else {
  console.error("MOVORA UI-Kit score preview or its controls are missing");
}
