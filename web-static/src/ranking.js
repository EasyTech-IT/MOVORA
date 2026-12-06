import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { catalogIssueFromCode, catalogIssueMessage } from "./catalog.js";
import { el, monogram, scoreBar, scoreChip, scoreLevel } from "./score-ui.js";

const root = document.body.dataset.root || ".";
const mount = document.querySelector("[data-ranking]");
const status = document.querySelector("[data-ranking-status]");
const filters = document.querySelector("[data-ranking-filters]");
const state = { rows: [], mode: "all" };

function setStatus(message) {
  status.textContent = message;
  mount.setAttribute("aria-busy", "false");
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function row(company, rank, top) {
  const value = company.overall;
  const level = scoreLevel(value);
  const gap = typeof value === "number" && typeof top === "number" ? (value === top ? "Spitze" : String(Math.round(value - top))) : "–";
  return el("tr", {}, [
    el("td", { className: "mv-rank", text: typeof value === "number" ? String(rank) : "–" }),
    el("th", { scope: "row" }, el("a", { className: "mv-company-cell", href: `${root}/anbieter/profil/?slug=${encodeURIComponent(company.slug)}` }, [
      monogram(company.name),
      el("span", {}, [el("strong", { text: company.name }), el("small", { text: company.modes.join(", ") || company.city || "" })]),
    ])),
    el("td", { className: "mv-score-cell" }, [el("span", { className: "mv-score-num", style: typeof value === "number" ? `color:${level.color}` : null, text: typeof value === "number" ? String(Math.round(value)) : "–" }), scoreBar(value)]),
    el("td", {}, el("span", { className: "mv-level", style: `--level:${level.color}`, text: level.label })),
    el("td", {}, scoreChip(company.operational)),
    el("td", {}, scoreChip(company.community)),
    el("td", { className: "mv-gap", text: gap }),
  ]);
}

function claimRow() {
  return el("tr", { className: "mv-claim-row" }, el("td", { colspan: 7 }, el("div", {}, [
    el("strong", { text: "Ihr Unternehmen fehlt oder Angaben stimmen nicht?" }),
    el("span", { text: " Profil beanspruchen und Daten ergänzen." }),
    el("a", { className: "btn btn-primary btn-sm", href: `${root}/unternehmen/profil-beanspruchen/`, text: "Profil beanspruchen" }),
  ])));
}

function render() {
  const rows = state.rows.filter((company) => state.mode === "all" || company.modes.includes(state.mode));
  const scored = rows.filter((company) => typeof company.overall === "number").sort((a, b) => b.overall - a.overall || a.name.localeCompare(b.name, "de"));
  const unscored = rows.filter((company) => typeof company.overall !== "number").sort((a, b) => a.name.localeCompare(b.name, "de"));
  const top = scored[0]?.overall;
  const med = median(scored.map((company) => company.overall));

  mount.replaceChildren();
  if (!rows.length) return setStatus("Keine Unternehmen in dieser Kategorie.");

  const summary = scored.length
    ? `${scored.length} von ${rows.length} Unternehmen mit Score. Median ${Math.round(med)}.`
    : `${rows.length} Unternehmen veröffentlicht. Noch keines erfüllt die Mindestanforderungen für einen Score.`;
  setStatus(summary);

  const body = el("tbody", {}, [
    ...scored.map((company, index) => row(company, index + 1, top)),
    ...(scored.length ? [claimRow()] : []),
    ...unscored.map((company) => row(company, 0, top)),
    ...(scored.length ? [] : [claimRow()]),
  ]);
  mount.append(el("div", { className: "mv-table-wrap mv-ranking-table" }, el("table", { className: "mv-table" }, [
    el("caption", { text: "Rangliste der Unternehmen nach Overall Score" }),
    el("thead", {}, el("tr", {}, ["#", "Unternehmen", "Overall Score", "Stufe", "Betrieb", "Fahrgäste", "Zur Spitze"].map((cell) => el("th", { scope: "col", text: cell })))),
    body,
  ])));
}

function renderFilters() {
  const modes = [...new Set(state.rows.flatMap((company) => company.modes))].sort((a, b) => a.localeCompare(b, "de"));
  filters.replaceChildren(...["all", ...modes].map((mode) => {
    const button = el("button", { type: "button", className: `mv-filter${mode === state.mode ? " is-active" : ""}`, "aria-pressed": mode === state.mode ? "true" : "false", text: mode === "all" ? "Alle" : mode });
    button.addEventListener("click", () => {
      state.mode = mode;
      renderFilters();
      render();
    });
    return button;
  }));
}

async function load() {
  const { client, issue } = getSupabase();
  if (!client) return setStatus(supabaseIssueMessage(issue));
  try {
    const [companies, snapshots] = await Promise.all([
      client.from("companies").select("id,slug,name,headquarters_city,company_transport_modes(transport_modes(label_de))").order("name").limit(500),
      client.from("score_snapshots").select("target_id,overall_score,operational_score,community_score,computed_at").eq("target_type", "company").order("computed_at", { ascending: false }).limit(2000),
    ]);
    const failed = companies.error ?? snapshots.error;
    if (failed) {
      console.error("MOVORA ranking request failed", { code: failed.code });
      return setStatus(catalogIssueMessage(catalogIssueFromCode(failed.code)));
    }
    const latest = new Map();
    for (const snapshot of snapshots.data ?? []) if (!latest.has(snapshot.target_id)) latest.set(snapshot.target_id, snapshot);
    state.rows = (companies.data ?? []).map((company) => {
      const snapshot = latest.get(company.id);
      return {
        slug: company.slug,
        name: company.name,
        city: company.headquarters_city,
        modes: (company.company_transport_modes ?? []).map((entry) => entry.transport_modes?.label_de).filter(Boolean),
        overall: snapshot?.overall_score ?? null,
        operational: snapshot?.operational_score ?? null,
        community: snapshot?.community_score ?? null,
      };
    });
    renderFilters();
    render();
  } catch (error) {
    console.error("MOVORA ranking could not be rendered", error);
    setStatus("Die Rangliste konnte nicht geladen werden. Bitte versuche es später erneut.");
  }
}

void load();
