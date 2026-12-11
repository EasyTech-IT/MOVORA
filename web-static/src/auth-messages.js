export function signupErrorMessage(error) {
  const code = error?.code;
  if (code === "user_already_exists" || code === "email_exists") {
    return "Zu dieser E-Mail-Adresse gibt es schon ein Konto. Melde dich an oder setze dein Passwort zurück.";
  }
  if (code === "weak_password") return "Das Passwort ist zu schwach. Wähle mindestens 8 Zeichen und vermeide häufige Passwörter.";
  if (code === "email_address_invalid" || code === "validation_failed") return "Die E-Mail-Adresse scheint nicht zu stimmen. Bitte prüfe sie auf Tippfehler.";
  if (code === "signup_disabled") return "Neue Konten können gerade nicht angelegt werden. Bitte versuche es später erneut.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || error?.status === 429) {
    return "Zu viele Versuche in kurzer Zeit. Bitte warte einige Minuten und versuche es dann erneut.";
  }
  return "Das Konto konnte nicht erstellt werden. Bitte versuche es erneut.";
}
