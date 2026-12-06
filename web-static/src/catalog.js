const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseProviderRows(value) {
  if (!Array.isArray(value)) return null;

  const providers = [];
  for (const row of value) {
    if (!isRecord(row)) return null;
    const { id, slug, name, headquarters_city: city, description, transport_mode: mode } = row;
    if (
      typeof id !== "string" ||
      typeof slug !== "string" ||
      !slugPattern.test(slug) ||
      typeof name !== "string" ||
      (city !== null && typeof city !== "string") ||
      (description !== null && typeof description !== "string")
    ) {
      return null;
    }

    const modeRecord = Array.isArray(mode) ? mode[0] : mode;
    providers.push({
      id,
      slug,
      name,
      city: typeof city === "string" ? city : null,
      description: typeof description === "string" ? description : null,
      transport:
        isRecord(modeRecord) && typeof modeRecord.label_de === "string" ? modeRecord.label_de : null,
    });
  }
  return providers;
}

export function catalogIssueFromCode(code) {
  if (["PGRST200", "PGRST204", "PGRST205", "42703"].includes(code)) return "schema-missing";
  return "request-failed";
}

export function catalogIssueMessage(issue) {
  if (issue === "not-configured" || issue === "invalid-config") {
    return "Das Verzeichnis ist derzeit nicht mit Supabase verbunden.";
  }
  if (issue === "schema-missing") {
    return "Das MOVORA-Verzeichnisschema ist in Supabase noch nicht verfügbar.";
  }
  return "Die Anbieterdaten konnten nicht geladen werden. Bitte versuche es später erneut.";
}
