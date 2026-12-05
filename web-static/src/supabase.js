import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
let client;

export function getSupabase() {
  if (!supabaseUrl || !publishableKey) return { client: null, issue: "not-configured" };

  try {
    const url = new URL(supabaseUrl);
    const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
    if (
      (url.protocol !== "https:" && !(url.protocol === "http:" && localHosts.has(url.hostname))) ||
      url.username ||
      url.password
    ) {
      return { client: null, issue: "invalid-config" };
    }
  } catch {
    return { client: null, issue: "invalid-config" };
  }

  client ??= createClient(supabaseUrl, publishableKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  });
  return { client, issue: null };
}

export function supabaseIssueMessage(issue) {
  if (issue === "not-configured") {
    return "Die Supabase-Verbindung ist noch nicht konfiguriert. Hinterlege die öffentlichen Zugangsdaten lokal.";
  }
  if (issue === "invalid-config") {
    return "Die Supabase-Konfiguration ist ungültig. Prüfe die URL und den öffentlichen Publishable Key.";
  }
  return "Die Verbindung zu Supabase ist nicht verfügbar.";
}
