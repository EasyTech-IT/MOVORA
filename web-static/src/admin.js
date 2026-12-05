import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";

// Bedienoberfläche für Moderation. Die Berechtigung prüft ausschließlich die Datenbank
// (RLS und Rollenprüfung in den RPC-Funktionen); diese Seite blendet nur Werkzeuge ein.
let status;
let list;
const MODERATION_ROLES = { companies: ["admin", "super_admin", "data_operator"], reviews: ["moderator", "admin", "super_admin", "data_operator"], contributions: ["moderator", "admin", "super_admin", "data_operator"] };
const TYPE_LABELS = { company: "Unternehmen", route: "Linie", stop: "Haltestelle", vehicle_model: "Fahrzeugmodell", vehicle: "Fahrzeug" };

function setStatus(message) {
  status.textContent = message;
}

function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function decisionControls(id, actions, onDecide) {
  const wrapper = el("div", "mv-admin-actions");
  const label = el("label", "form-label", "Begründung");
  const input = el("input", "form-control");
  input.id = `begruendung-${id}`;
  input.required = true;
  input.minLength = 3;
  label.htmlFor = input.id;
  wrapper.append(label, input);
  const buttons = el("div", "mv-actions");
  for (const [value, text, style] of actions) {
    const button = el("button", `btn ${style}`, text);
    button.type = "button";
    button.addEventListener("click", async () => {
      if (!input.reportValidity()) return;
      buttons.querySelectorAll("button").forEach((candidate) => { candidate.disabled = true; });
      const ok = await onDecide(value, input.value.trim());
      if (!ok) buttons.querySelectorAll("button").forEach((candidate) => { candidate.disabled = false; });
    });
    buttons.append(button);
  }
  wrapper.append(buttons);
  return wrapper;
}

async function loadCompanies(client) {
  const { data, error } = await client
    .from("companies")
    .select("id,slug,name,organization_kind,website_url,headquarters_city,created_at")
    .eq("publication_status", "pending_verification")
    .order("name")
    .limit(200);
  if (error) throw error;
  list.replaceChildren();
  setStatus(data.length ? `${data.length} Unternehmen warten auf Prüfung.` : "Keine Unternehmen warten auf Prüfung.");
  for (const company of data) {
    const item = el("li", "mv-provider");
    const text = el("div");
    text.append(el("span", "kit-badge kit-badge--neutral", "Prüfung ausstehend"), el("h4", "", company.name));
    const meta = el("p", "", [company.headquarters_city, company.website_url].filter(Boolean).join(" · ") || "Keine weiteren Angaben");
    text.append(meta);
    item.append(text, decisionControls(company.id, [["published", "Freigeben", "btn-primary"], ["rejected", "Ablehnen", "btn-outline-primary"]], async (decision, reason) => {
      const { error: rpcError } = await client.rpc("set_company_publication", { p_company_id: company.id, p_status: decision, p_reason: reason });
      if (rpcError) {
        setStatus(`Aktion fehlgeschlagen: ${rpcError.message}`);
        return false;
      }
      item.remove();
      setStatus(`${company.name}: ${decision === "published" ? "freigegeben" : "abgelehnt"}.`);
      return true;
    }));
    list.append(item);
  }
}

// SECTION 5 START: Admin Bewertungen - Beiträge moderieren
async function loadContributions(client) {
  const { data, error } = await client
    .from("contributions")
    .select("id,kind,entity_type,target_ref,reason,title,details,source_url,created_at")
    .eq("status", "pending")
    .order("created_at")
    .limit(200);
  if (error) throw error;
  list.replaceChildren();
  setStatus(data.length ? `${data.length} Beiträge warten auf Prüfung.` : "Keine Beiträge warten auf Prüfung.");
  for (const entry of data) {
    const item = el("li", "mv-provider");
    const text = el("div");
    text.append(
      el("span", "kit-badge kit-badge--neutral", `${entry.kind === "report" ? "Meldung" : "Vorschlag"} · ${TYPE_LABELS[entry.entity_type] ?? entry.entity_type}`),
      el("h4", "", entry.title),
      el("p", "", [entry.target_ref ? `Betrifft: ${entry.target_ref}` : null, entry.details, entry.source_url].filter(Boolean).join(" · ") || "Ohne Details"),
    );
    item.append(text, decisionControls(entry.id, [["accepted", "Annehmen", "btn-primary"], ["duplicate", "Dublette", "btn-outline-primary"], ["rejected", "Ablehnen", "btn-outline-primary"]], async (decision, note) => {
      const { error: rpcError } = await client.rpc("review_contribution", { p_id: entry.id, p_status: decision, p_note: note });
      if (rpcError) {
        setStatus(`Aktion fehlgeschlagen: ${rpcError.message}`);
        return false;
      }
      item.remove();
      setStatus(`Beitrag „${entry.title}“ wurde geprüft.`);
      return true;
    }));
    list.append(item);
  }
}
// SECTION 5 END: Admin Bewertungen - Beiträge moderieren

// SECTION 6 START: Admin Bewertungen - Fahrgastbewertungen moderieren
async function loadReviews(client) {
  const { data, error } = await client.rpc("list_pending_reviews");
  if (error) throw error;
  list.replaceChildren();
  setStatus(data.length ? `${data.length} Bewertungen warten auf Prüfung.` : "Keine Bewertungen warten auf Prüfung.");
  for (const review of data) {
    const item = el("li", "mv-provider");
    const text = el("div");
    text.append(
      el("span", "kit-badge kit-badge--neutral", "Prüfung ausstehend"),
      el("h4", "", `${review.company_name}: ${review.title}`),
      el("p", "", review.comment),
      el("p", "", `Pünktlichkeit ${review.rating_punctuality} · Service ${review.rating_service} · Sauberkeit ${review.rating_cleanliness} · Preis-Leistung ${review.rating_value} · Fahrt am ${new Date(review.travel_date).toLocaleDateString("de-DE")}`),
    );
    item.append(text, decisionControls(review.id, [["published", "Veröffentlichen", "btn-primary"], ["flagged", "Markieren", "btn-outline-primary"], ["rejected", "Ablehnen", "btn-outline-primary"]], async (decision, note) => {
      const { error: rpcError } = await client.rpc("moderate_review", { p_id: review.id, p_status: decision, p_note: note });
      if (rpcError) {
        setStatus(`Aktion fehlgeschlagen: ${rpcError.message}`);
        return false;
      }
      item.remove();
      setStatus("Bewertung wurde geprüft.");
      return true;
    }));
    list.append(item);
  }
}
// SECTION 6 END: Admin Bewertungen - Fahrgastbewertungen moderieren

const LOADERS = { companies: loadCompanies, contributions: loadContributions, reviews: loadReviews };

async function start() {
  const queues = [...document.querySelectorAll("[data-admin-queue]")];
  if (!queues.length) return;
  const { client, issue } = getSupabase();
  const { data } = client ? await client.auth.getSession() : { data: null };
  const user = data?.session?.user;
  const { data: role } = user ? await client.from("user_roles").select("role").eq("user_id", user.id).maybeSingle() : { data: null };
  for (const queue of queues) {
    status = queue.querySelector("[data-admin-status]");
    list = queue.querySelector("[data-admin-list]");
    const kind = queue.dataset.adminQueue;
    if (!status || !list) continue;
    if (!client) { setStatus(supabaseIssueMessage(issue)); continue; }
    if (!user) { setStatus("Bitte melde dich mit einem Konto mit Moderationsrechten an."); continue; }
    if (!role || !MODERATION_ROLES[kind].includes(role.role)) { setStatus("Dein Konto hat keine Berechtigung für diesen Bereich."); continue; }
    try {
      await LOADERS[kind](client);
    } catch (error) {
      console.error("MOVORA moderation queue failed", { code: error.code });
      setStatus(["PGRST205", "PGRST202", "42703", "PGRST204"].includes(error.code)
        ? "Die Datenbank für die Moderation ist noch nicht eingerichtet."
        : "Die Warteschlange konnte nicht geladen werden.");
    }
  }
}

void start();
