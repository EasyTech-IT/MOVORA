import { expect, test, type APIRequestContext } from "@playwright/test";

// RLS- und Rechteprüfung direkt gegen die REST-API des dedizierten Testprojekts.
const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;
const baseUrl = process.env.E2E_SUPABASE_URL;
const key = process.env.E2E_SUPABASE_PUBLISHABLE_KEY;
const configured = Boolean(email && password && baseUrl && key);

test.describe("RLS und Rollenrechte (Testprojekt)", () => {
  test.skip(!configured, "E2E_SUPABASE_* und Testkonto fehlen.");

  const anonHeaders = () => ({ apikey: key!, "content-type": "application/json" });

  async function userHeaders(request: APIRequestContext) {
    const res = await request.post(`${baseUrl}/auth/v1/token?grant_type=password`, {
      headers: anonHeaders(),
      data: { email, password },
    });
    expect(res.status()).toBe(200);
    const { access_token } = await res.json();
    return { ...anonHeaders(), authorization: `Bearer ${access_token}` };
  }

  test("Nutzer ohne Rolle sieht keine Rollen- und Audit-Daten", async ({ request }) => {
    const headers = await userHeaders(request);
    for (const table of ["user_roles", "audit_log"]) {
      const res = await request.get(`${baseUrl}/rest/v1/${table}?select=*`, { headers });
      if (res.status() === 200) expect(await res.json()).toEqual([]);
      else expect([401, 403]).toContain(res.status());
    }
  });

  test("Nutzer kann sich keine Rolle zuweisen", async ({ request }) => {
    const headers = await userHeaders(request);
    const me = await (await request.get(`${baseUrl}/auth/v1/user`, { headers })).json();
    const res = await request.post(`${baseUrl}/rest/v1/user_roles`, { headers, data: { user_id: me.id, role: "super_admin" } });
    expect(res.ok()).toBe(false);
  });

  test("Moderationsfunktionen verweigern Nutzer ohne Moderationsrolle", async ({ request }) => {
    const headers = await userHeaders(request);
    const list = await request.post(`${baseUrl}/rest/v1/rpc/list_pending_reviews`, { headers, data: {} });
    expect(list.ok()).toBe(false);
    const moderate = await request.post(`${baseUrl}/rest/v1/rpc/moderate_review`, {
      headers,
      data: { p_id: "00000000-0000-0000-0000-000000000000", p_status: "approved", p_note: "" },
    });
    expect(moderate.ok()).toBe(false);
  });

  test("Anonyme Besucher dürfen Moderationsfunktionen nicht aufrufen", async ({ request }) => {
    for (const fn of ["list_pending_reviews", "moderate_review"]) {
      const res = await request.post(`${baseUrl}/rest/v1/rpc/${fn}`, { headers: anonHeaders(), data: {} });
      expect(res.ok()).toBe(false);
    }
  });
});
