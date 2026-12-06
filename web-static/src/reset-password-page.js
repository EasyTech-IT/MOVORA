import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";

const requestForm = document.querySelector('[data-auth-form="reset-request"]');
const updateForm = document.querySelector('[data-auth-form="reset-update"]');
const { client, issue } = getSupabase();

function setStatus(selector, message) {
  const target = document.querySelector(selector);
  if (target) target.textContent = message;
}

function showPasswordUpdate() {
  requestForm.hidden = true;
  updateForm.hidden = false;
}

if (!client) {
  setStatus("[data-reset-status]", supabaseIssueMessage(issue));
  for (const form of [requestForm, updateForm]) form?.addEventListener("submit", (event) => event.preventDefault());
} else {
  const recoveryHash = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
  if (recoveryHash) showPasswordUpdate();

  const { data: authListener } = client.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") showPasswordUpdate();
  });

  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(requestForm);
    try {
      const { error } = await client.auth.resetPasswordForEmail(
        String(formData.get("email") || "").trim(),
        { redirectTo: new URL("./reset-password.html", window.location.href).href },
      );
      if (error) {
        console.error("MOVORA password reset request failed", { code: error.code });
        setStatus("[data-reset-status]", "Der Link konnte nicht angefordert werden. Bitte versuche es später erneut.");
        return;
      }
      setStatus(
        "[data-reset-status]",
        "Wenn ein Konto zu dieser Adresse gehört, erhältst du eine E-Mail mit den nächsten Schritten.",
      );
    } catch (error) {
      console.error("MOVORA password reset request could not be completed", error);
      setStatus("[data-reset-status]", "Die Anfrage ist gerade nicht erreichbar. Bitte versuche es erneut.");
    }
  });

  updateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(updateForm);
    try {
      const { error } = await client.auth.updateUser({
        password: String(formData.get("password") || ""),
      });
      if (error) {
        console.error("MOVORA password update failed", { code: error.code });
        setStatus("[data-update-status]", "Das Passwort konnte nicht gespeichert werden. Öffne den Link aus der E-Mail erneut.");
        return;
      }
      setStatus("[data-update-status]", "Das Passwort wurde aktualisiert. Du kannst dich jetzt anmelden.");
      updateForm.reset();
    } catch (error) {
      console.error("MOVORA password update could not be completed", error);
      setStatus("[data-update-status]", "Die Passwortänderung ist gerade nicht erreichbar. Bitte versuche es erneut.");
    }
  });

  window.addEventListener("pagehide", () => authListener.subscription.unsubscribe(), { once: true });
}
