import "./app.js";
import { getSupabase, supabaseIssueMessage } from "./supabase.js";
import { takeReturnPath } from "./return-path.js";

const status = document.querySelector("[data-account-status]");
const email = document.querySelector("[data-account-email]");
const signOut = document.querySelector("[data-sign-out]");
const { client, issue } = getSupabase();

if (!client) {
  status.textContent = supabaseIssueMessage(issue);
  email.textContent = "Nicht verfügbar";
  signOut.disabled = true;
} else {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) {
    console.error("MOVORA account session lookup failed", { code: sessionError.code });
    status.textContent = "Die Sitzung konnte gerade nicht geprüft werden.";
    email.textContent = "Nicht verfügbar";
    signOut.disabled = true;
  } else if (!sessionData.session) {
    window.location.replace("./login.html");
  } else {
    try {
      const { data, error } = await client.auth.getUser();
      if (error || !data.user) {
        console.error("MOVORA account identity verification failed", { code: error?.code });
        status.textContent = "Deine Sitzung konnte nicht bestätigt werden. Melde dich bitte erneut an.";
        email.textContent = "Nicht verfügbar";
        signOut.disabled = true;
      } else {
        email.textContent = data.user.email || "Keine E-Mail-Adresse verfügbar";
        status.textContent = "Du bist angemeldet.";
        const next = takeReturnPath();
        if (next) window.location.replace(next);
      }
    } catch (error) {
      console.error("MOVORA account identity verification could not be completed", error);
      status.textContent = "Deine Sitzung konnte gerade nicht bestätigt werden.";
      email.textContent = "Nicht verfügbar";
      signOut.disabled = true;
    }
  }

  signOut.addEventListener("click", async () => {
    if (signOut.disabled) return;
    signOut.disabled = true;
    const { error: signOutError } = await client.auth.signOut();
    if (signOutError) {
      console.error("MOVORA sign-out failed", { code: signOutError.code });
      status.textContent = "Abmelden war nicht möglich. Bitte versuche es erneut.";
      signOut.disabled = false;
      return;
    }
    window.location.assign("./index.html");
  });
}
