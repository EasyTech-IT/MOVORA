// Nur interne, absolute Pfade der eigenen Origin sind als Rueckweg erlaubt.
export function safeReturnPath(value, origin = window.location.origin) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  try {
    const url = new URL(value, origin);
    return url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

export function loginUrlWithReturn(loginPath = "/login.html") {
  const here = `${window.location.pathname}${window.location.search}`;
  return `${loginPath}?weiter=${encodeURIComponent(here)}`;
}

export function pointGateToLogin(gate) {
  const link = gate?.querySelector("a");
  if (link) link.href = loginUrlWithReturn();
}
// Der Rückweg überlebt die E-Mail-Bestätigung, weil der Bestätigungslink in einem neuen Tab öffnen kann.
const PENDING_KEY = "movora-after-confirm";
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;

export function rememberReturnPath(path, storage = window.localStorage, now = Date.now()) {
  try {
    if (path) storage.setItem(PENDING_KEY, JSON.stringify({ path, at: now }));
    else storage.removeItem(PENDING_KEY);
  } catch {
    // Speicher nicht verfügbar: Der Rückweg geht verloren, die Registrierung bleibt nutzbar.
  }
}

export function takeReturnPath(storage = window.localStorage, now = Date.now(), origin = window.location.origin) {
  try {
    const raw = storage.getItem(PENDING_KEY);
    storage.removeItem(PENDING_KEY);
    const { path, at } = JSON.parse(raw ?? "null") ?? {};
    return now - at <= PENDING_TTL_MS ? safeReturnPath(path, origin) : null;
  } catch {
    return null;
  }
}
