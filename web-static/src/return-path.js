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