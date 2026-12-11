import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { pointGateToLogin } from "./return-path.js";

// SECTION 5 START: Bewertung schreiben - Formular
const form = document.querySelector("[data-review-form]");
const status = document.querySelector("[data-review-status]");
const gate = document.querySelector("[data-review-gate]");
pointGateToLogin(gate);
const submit = form?.querySelector('button[type="submit"]');

function setStatus(message) {
  if (status) status.textContent = message;
}

async function loadCompanies(client) {
  const select = form.elements.company_id;
  const { data, error } = await client.from("companies").select("id,name").order("name").limit(500);
  select.replaceChildren(new Option(error || !data?.length ? "Keine Anbieter verfügbar" : "Bitte wählen", ""));
  for (const company of data ?? []) select.append(new Option(company.name, company.id));
}

async function start() {
  if (!form || !status || !gate || !submit) {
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
  const preset = new URLSearchParams(window.location.search).get("anbieter");
  if (preset && [...form.elements.company_id.options].some((option) => option.value === preset)) form.elements.company_id.value = preset;
  if (!user) {
    gate.hidden = false;
    return;
  }
  submit.disabled = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const v = Object.fromEntries(new FormData(form));
    submit.disabled = true;
    setStatus("Wird gesendet …");
    const { error } = await client.from("reviews").insert({
      user_id: user.id,
      company_id: v.company_id,
      title: String(v.title).trim(),
      comment: String(v.comment).trim(),
      rating_punctuality: Number(v.rating_punctuality),
      rating_service: Number(v.rating_service),
      rating_cleanliness: Number(v.rating_cleanliness),
      rating_value: Number(v.rating_value),
      travel_date: v.travel_date,
    });
    submit.disabled = false;
    if (error) {
      console.error("MOVORA review failed", { code: error.code });
      setStatus(["PGRST205", "42P01"].includes(error.code)
        ? "Bewertungen sind noch nicht freigeschaltet."
        : "Deine Bewertung konnte nicht gesendet werden. Bitte prüfe die Angaben und versuche es erneut.");
      return;
    }
    form.reset();
    setStatus("Danke! Deine Bewertung wird geprüft und danach veröffentlicht.");
  });
}

void start();
// SECTION 5 END: Bewertung schreiben - Formular
