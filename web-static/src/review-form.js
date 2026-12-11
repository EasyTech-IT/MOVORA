import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { pointGateToLogin } from "./return-path.js";
import { existingReviewNotice, nextSteps, planSubmit, reviewPayload, submitErrorMessage } from "./review-logic.js";

// SECTION 5 START: Bewertung schreiben - Formular
const form = document.querySelector("[data-review-form]");
const status = document.querySelector("[data-review-status]");
const gate = document.querySelector("[data-review-gate]");
const existingNotice = document.querySelector("[data-review-existing]");
const done = document.querySelector("[data-review-done]");
pointGateToLogin(gate);
const submit = form?.querySelector('button[type="submit"]');
const submitLabel = submit?.textContent;
const slugs = new Map();

function setStatus(message) {
  if (status) status.textContent = message;
}

async function loadCompanies(client) {
  const select = form.elements.company_id;
  const { data, error } = await client.from("companies").select("id,name,slug").order("name").limit(500);
  select.replaceChildren(new Option(error || !data?.length ? "Keine Anbieter verfügbar" : "Bitte wählen", ""));
  for (const company of data ?? []) {
    slugs.set(company.id, company.slug);
    select.append(new Option(company.name, company.id));
  }
}

async function loadOwnReview(client, companyId) {
  if (!companyId) return null;
  const { data, error } = await client.rpc("my_review_for_company", { p_company_id: companyId });
  if (error) return null;
  return data?.[0] ?? null;
}

function fillForm(review) {
  form.elements.title.value = review?.title ?? "";
  form.elements.comment.value = review?.comment ?? "";
  form.elements.travel_date.value = review?.travel_date ?? "";
  for (const name of ["rating_punctuality", "rating_service", "rating_cleanliness", "rating_value"]) {
    for (const radio of form.querySelectorAll(`input[name="${name}"]`)) radio.checked = review ? Number(radio.value) === review[name] : false;
  }
}

async function start() {
  if (!form || !status || !gate || !submit || !existingNotice || !done) {
    console.error("MOVORA review page is missing required elements");
    return;
  }
  const today = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  form.elements.travel_date.max = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const { client, issue } = getSupabase();
  if (!client) {
    gate.hidden = false;
    gate.textContent = supabaseIssueMessage(issue);
    return;
  }
  const { data } = await client.auth.getSession();
  const user = data.session?.user;
  await loadCompanies(client);
  const select = form.elements.company_id;
  const preset = new URLSearchParams(window.location.search).get("anbieter");
  if (preset && [...select.options].some((option) => option.value === preset)) select.value = preset;
  if (!user) {
    gate.hidden = false;
    return;
  }

  // Ohne die Migration existiert my_review_for_company nicht, dann bleibt es beim Neuanlegen.
  let existing = null;
  async function syncExisting() {
    submit.disabled = true;
    existing = await loadOwnReview(client, select.value);
    const plan = planSubmit(existing);
    existingNotice.textContent = existingReviewNotice(existing);
    existingNotice.hidden = !existing;
    submit.textContent = plan === "update" ? "Änderung prüfen lassen" : submitLabel;
    if (existing && plan !== "blocked") fillForm(existing);
    else if (!existing) fillForm(null);
    submit.disabled = plan === "blocked";
  }
  submit.disabled = false;
  select.addEventListener("change", () => void syncExisting());
  if (select.value) await syncExisting();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const plan = planSubmit(existing);
    if (plan === "blocked" || !form.reportValidity()) return;
    const v = Object.fromEntries(new FormData(form));
    submit.disabled = true;
    setStatus("Wird gesendet …");
    const payload = reviewPayload(v);
    const { error, data: rows } = plan === "update"
      ? await client.from("reviews").update(payload).eq("id", existing.id).select("id")
      : await client.from("reviews").insert({ user_id: user.id, company_id: v.company_id, ...payload });
    submit.disabled = false;
    if (!error && plan === "update" && !rows?.length) {
      setStatus("Deine Bewertung kann nicht mehr bearbeitet werden.");
      return;
    }
    if (error) {
      console.error("MOVORA review failed", { code: error.code });
      setStatus(submitErrorMessage(error));
      return;
    }
    const steps = nextSteps(slugs.get(v.company_id), plan === "update");
    form.hidden = true;
    done.replaceChildren();
    const message = document.createElement("p");
    message.textContent = steps.message;
    const list = document.createElement("p");
    list.className = "mv-actions";
    for (const [label, href] of steps.links) {
      const a = document.createElement("a");
      a.className = "btn btn-outline-primary";
      a.href = href;
      a.textContent = label;
      list.append(a);
    }
    done.append(message, list);
    done.hidden = false;
    done.focus();
  });
}

void start();
// SECTION 5 END: Bewertung schreiben - Formular
