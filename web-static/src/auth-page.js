import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { safeReturnPath, rememberReturnPath } from "./return-path.js";
import { signupErrorMessage } from "./auth-messages.js";

// SECTION 3 START: Login - Anmeldung und Registrierung
const { client, issue } = getSupabase();

function setStatus(selector, message) {
  const target = document.querySelector(selector);
  if (target) target.textContent = message;
}

function showConfigurationIssue() {
  const message = supabaseIssueMessage(issue);
  setStatus("[data-login-status]", message);
  setStatus("[data-signup-status]", message);
}

if (!client) {
  showConfigurationIssue();
  // Ohne Handler würde der native GET-Versand E-Mail und Passwort in die URL schreiben.
  document.querySelectorAll('[data-auth-form]').forEach((form) => form.addEventListener('submit', (event) => event.preventDefault()));
} else {
  document.querySelector('[data-auth-form="login"]')?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const { error } = await client.auth.signInWithPassword({
        email: String(formData.get("email") || "").trim(),
        password: String(formData.get("password") || ""),
      });
      if (error) {
        console.error("MOVORA sign-in failed", { code: error.code });
        setStatus(
          "[data-login-status]",
          error.code === "invalid_credentials"
            ? "E-Mail-Adresse oder Passwort ist nicht korrekt."
            : "Die Anmeldung ist gerade nicht möglich. Bitte versuche es erneut.",
        );
        return;
      }
      const params = new URLSearchParams(window.location.search);
      rememberReturnPath(null);
      window.location.assign(safeReturnPath(params.get("weiter")) ?? (params.get("ziel") === "unternehmen" ? "./unternehmen/dashboard/" : "./account.html"));
    } catch (error) {
      console.error("MOVORA sign-in could not be completed", error);
      setStatus("[data-login-status]", "Die Anmeldung ist gerade nicht erreichbar. Bitte versuche es erneut.");
    }
  });

  document.querySelector('[data-auth-form="signup"]')?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      const { data, error } = await client.auth.signUp({
        email: String(formData.get("email") || "").trim(),
        password: String(formData.get("password") || ""),
        options: { emailRedirectTo: new URL("./account.html", window.location.href).href },
      });
      if (error) {
        console.error("MOVORA sign-up failed", { code: error.code });
        setStatus("[data-signup-status]", signupErrorMessage(error));
        return;
      }
      const back = safeReturnPath(new URLSearchParams(window.location.search).get("weiter"));
      if (data.session && back) {
        window.location.assign(back);
        return;
      }
      rememberReturnPath(back);
      setStatus(
        "[data-signup-status]",
        data.session
          ? "Dein Konto wurde erstellt. Du bist angemeldet."
          : `Bitte bestätige deine E-Mail-Adresse über den zugesandten Link.${back ? " Danach geht es dort weiter, wo du gestartet bist." : ""}`,
      );
    } catch (error) {
      console.error("MOVORA sign-up could not be completed", error);
      setStatus("[data-signup-status]", "Die Kontoerstellung ist gerade nicht erreichbar. Bitte versuche es erneut.");
    }
  });
}
// SECTION 3 END: Login - Anmeldung und Registrierung
