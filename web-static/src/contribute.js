import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { pointGateToLogin } from "./return-path.js";

// SECTION 5 START: Beitragen - Formular und Verlauf
const form = document.querySelector("[data-contribution-form]");
const status = document.querySelector("[data-contribution-status]");
const gate = document.querySelector("[data-contribution-gate]");
pointGateToLogin(gate);
const history = document.querySelector("[data-contribution-history]");
const submit = form?.querySelector('button[type="submit"]');

const STATUS_LABELS = { pending: "In Prüfung", accepted: "Angenommen", rejected: "Abgelehnt", duplicate: "Bereits vorhanden" };
const TYPE_LABELS = { company: "Unternehmen", route: "Linie", stop: "Haltestelle", vehicle_model: "Fahrzeugmodell", vehicle: "Fahrzeug" };
const refPattern = /^[A-Za-z0-9:._-]{1,200}$/;

function setStatus(message) {
  if (status) status.textContent = message;
}

function prefill() {
  const params = new URLSearchParams(window.location.search);
  const kind = params.get("art") === "meldung" ? "report" : "proposal";
  form.elements.kind.value = kind;
  const type = params.get("typ");
  if (type && TYPE_LABELS[type]) form.elements.entity_type.value = type;
  const ref = params.get("ref");
  if (ref && refPattern.test(ref)) form.elements.target_ref.value = ref;
  syncKind();
}

function syncKind() {
  const isReport = form.elements.kind.value === "report";
  const refField = form.querySelector("[data-field-ref]");
  const reasonField = form.querySelector("[data-field-reason]");
  refField.hidden = !isReport;
  reasonField.hidden = !isReport;
  form.elements.target_ref.required = isReport;
  form.elements.reason.required = isReport;
}

async function renderHistory(client, userId) {
  if (!history) return;
  const { data, error } = await client
    .from("contributions")
    .select("kind,entity_type,title,status,created_at,review_note")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  history.replaceChildren();
  if (error || !data?.length) {
    const empty = document.createElement("p");
    empty.className = "mv-connection-note";
    empty.textContent = error ? "Deine bisherigen Beiträge konnten nicht geladen werden." : "Du hast noch keine Beiträge eingereicht.";
    history.append(empty);
    return;
  }
  const list = document.createElement("ul");
  list.className = "mv-provider-list";
  for (const entry of data) {
    const item = document.createElement("li");
    item.className = "mv-provider";
    const text = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = `kit-badge kit-badge--${entry.status === "accepted" ? "info" : entry.status === "rejected" ? "error" : "neutral"}`;
    badge.textContent = STATUS_LABELS[entry.status] ?? entry.status;
    const title = document.createElement("h4");
    title.textContent = entry.title;
    const meta = document.createElement("p");
    meta.textContent = `${entry.kind === "report" ? "Meldung" : "Vorschlag"} · ${TYPE_LABELS[entry.entity_type] ?? entry.entity_type} · ${new Date(entry.created_at).toLocaleDateString("de-DE")}${entry.review_note ? ` · ${entry.review_note}` : ""}`;
    text.append(badge, title, meta);
    item.append(text);
    list.append(item);
  }
  history.append(list);
}

async function start() {
  if (!form || !status || !gate || !submit) {
    console.error("MOVORA contribution page is missing required elements");
    return;
  }
  prefill();
  form.addEventListener("change", (event) => {
    if (event.target.name === "kind") syncKind();
  });

  const { client, issue } = getSupabase();
  if (!client) {
    gate.textContent = supabaseIssueMessage(issue);
    submit.disabled = true;
    return;
  }
  const { data } = await client.auth.getSession();
  const user = data.session?.user;
  if (!user) {
    gate.hidden = false;
    submit.disabled = true;
    return;
  }
  gate.hidden = true;
  submit.disabled = false;
  void renderHistory(client, user.id);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const kind = values.kind === "report" ? "report" : "proposal";
    const sourceUrl = String(values.source_url || "").trim();
    if (sourceUrl && !sourceUrl.startsWith("https://")) {
      form.elements.source_url.setCustomValidity("Bitte eine Adresse mit https:// angeben.");
      form.reportValidity();
      form.elements.source_url.addEventListener("input", () => form.elements.source_url.setCustomValidity(""), { once: true });
      return;
    }
    submit.disabled = true;
    setStatus("Wird gesendet …");
    const { error } = await client.from("contributions").insert({
      user_id: user.id,
      kind,
      entity_type: values.entity_type,
      target_ref: kind === "report" ? String(values.target_ref).trim() : null,
      reason: kind === "report" ? values.reason : "new_entry",
      title: String(values.title).trim(),
      details: String(values.details || "").trim() || null,
      source_url: sourceUrl || null,
    });
    submit.disabled = false;
    if (error) {
      console.error("MOVORA contribution failed", { code: error.code });
      setStatus(error.code === "P0001"
        ? "Du hast heute schon viele Beiträge eingereicht. Bitte versuche es morgen erneut."
        : ["PGRST205", "42P01"].includes(error.code)
          ? "Beiträge sind noch nicht freigeschaltet. Die Datenbank ist noch nicht eingerichtet."
          : "Dein Beitrag konnte nicht gesendet werden. Bitte versuche es erneut.");
      return;
    }
    form.reset();
    prefill();
    setStatus("Danke! Dein Beitrag wurde eingereicht und wird vor der Veröffentlichung geprüft.");
    void renderHistory(client, user.id);
  });
}

void start();
// SECTION 5 END: Beitragen - Formular und Verlauf
