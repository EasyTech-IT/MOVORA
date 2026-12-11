export const EDITABLE_STATUSES = ["pending", "published"];

export function reviewPayload(values) {
  return {
    title: String(values.title).trim(),
    comment: String(values.comment).trim(),
    rating_punctuality: Number(values.rating_punctuality),
    rating_service: Number(values.rating_service),
    rating_cleanliness: Number(values.rating_cleanliness),
    rating_value: Number(values.rating_value),
    travel_date: values.travel_date,
  };
}

export function planSubmit(existing) {
  if (!existing) return "insert";
  return EDITABLE_STATUSES.includes(existing.status) ? "update" : "blocked";
}

export function existingReviewNotice(existing) {
  if (!existing) return "";
  if (existing.status === "published") return "Du hast diesen Anbieter bereits bewertet. Wenn du die Bewertung änderst, wird sie erneut geprüft.";
  if (existing.status === "pending") return "Deine Bewertung für diesen Anbieter wird noch geprüft. Du kannst sie hier noch ändern.";
  return "Deine Bewertung für diesen Anbieter kann nicht mehr bearbeitet werden. Bei Fragen melde dich über die Kontaktseite.";
}

export function submitErrorMessage(error) {
  if (["PGRST205", "42P01"].includes(error?.code)) return "Bewertungen sind noch nicht freigeschaltet.";
  if (error?.code === "23505") return "Du hast diesen Anbieter bereits bewertet. Lade die Seite neu, um deine Bewertung zu bearbeiten.";
  return "Deine Bewertung konnte nicht gesendet werden. Bitte prüfe die Angaben und versuche es erneut.";
}

export function nextSteps(slug, updated) {
  return {
    message: updated
      ? "Danke! Deine geänderte Bewertung wird erneut geprüft und danach veröffentlicht."
      : "Danke! Deine Bewertung wird geprüft und danach veröffentlicht.",
    links: [
      ...(slug ? [["Anbieter ansehen", `../../anbieter/profil/?slug=${encodeURIComponent(slug)}`]] : []),
      ["Weiteren Anbieter bewerten", "./"],
      ["Mein Konto", "../../account.html"],
    ],
  };
}
