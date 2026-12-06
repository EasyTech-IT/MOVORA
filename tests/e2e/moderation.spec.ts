import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";

// Moderationsflüsse gegen das dedizierte Testprojekt. Alle Konten und Bewertungen
// sind flüchtig (Präfix "e2e-"), werden mit dem Service-Role-Schlüssel des
// Testprojekts angelegt und am Ende wieder gelöscht. audit_log ist unveränderlich;
// seine Einträge bleiben bewusst bestehen.
const baseUrl = process.env.E2E_SUPABASE_URL;
const publishableKey = process.env.E2E_SUPABASE_PUBLISHABLE_KEY;
const serviceKey = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY;
const PRODUCTION_REF = "zbsefcdaqnpqjdciafym";
const TEST_REF = "fokctzhbhxhvlsgpompc";
const configured = Boolean(baseUrl && publishableKey && serviceKey) && !baseUrl?.includes(PRODUCTION_REF);

type Role = "normal" | "data_operator" | "moderator" | "admin";
type Account = { id: string; email: string; password: string; token: string };

const accounts = {} as Record<Role, Account>;
const reviewIds: string[] = [];
let companyId = "";

const serviceHeaders = () => ({ apikey: serviceKey!, authorization: `Bearer ${serviceKey}`, "content-type": "application/json" });
const anonHeaders = () => ({ apikey: publishableKey!, "content-type": "application/json" });
const userHeaders = (role: Role) => ({ apikey: publishableKey!, authorization: `Bearer ${accounts[role].token}`, "content-type": "application/json" });

const rest = (path: string, init: RequestInit) => fetch(`${baseUrl}/rest/v1/${path}`, init);
const rpc = (fn: string, role: Role, body: object) => rest(`rpc/${fn}`, { method: "POST", headers: userHeaders(role), body: JSON.stringify(body) });
const moderate = (role: Role, id: string, status: string, note = "E2E-Moderation") =>
  rpc("moderate_review", role, { p_id: id, p_status: status, p_note: note });

async function createAccount(role: Role): Promise<Account> {
  const email = `e2e-${role.replace("_", "-")}-${randomBytes(4).toString("hex")}@example.com`;
  const password = `Mv-${randomBytes(12).toString("hex")}!A`;
  const created = await fetch(`${baseUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers: serviceHeaders(),
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  expect(created.status).toBe(200);
  const { id } = await created.json();
  const login = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: anonHeaders(),
    body: JSON.stringify({ email, password }),
  });
  expect(login.status).toBe(200);
  const { access_token } = await login.json();
  return { id, email, password, token: access_token };
}

// service_role darf user_roles absichtlich nicht schreiben; Rollen werden wie in der Produktion per SQL vergeben.
function sql<T = Record<string, unknown>>(query: string): T[] {
  const linked = JSON.parse(readFileSync("supabase/.temp/linked-project.json", "utf8")).ref as string;
  expect(linked, "Supabase-CLI muss mit dem Testprojekt verknüpft sein").toBe(TEST_REF);
  const out = execSync(`npx supabase db query --linked --yes "${query}"`, { stdio: ["ignore", "pipe", "ignore"] }).toString();
  return JSON.parse(out.slice(out.indexOf("{"))).rows ?? [];
}

function assignRoles() {
  const values = (["data_operator", "moderator", "admin"] as const).map((role) => `('${accounts[role].id}', '${role}')`).join(", ");
  sql(`insert into public.user_roles (user_id, role) values ${values}`);
}

async function createReview(label: string): Promise<string> {
  const res = await rest("reviews", {
    method: "POST",
    headers: { ...userHeaders("normal"), prefer: "return=representation" },
    body: JSON.stringify({
      user_id: accounts.normal.id,
      company_id: companyId,
      title: `E2E-DATEN ${label}`,
      comment: "E2E-Testdaten, werden nach dem Lauf gelöscht.",
      rating_punctuality: 3,
      rating_service: 3,
      rating_cleanliness: 3,
      rating_value: 3,
    }),
  });
  expect(res.status).toBe(201);
  const [row] = await res.json();
  reviewIds.push(row.id);
  return row.id;
}

const reviewStatus = async (id: string) => sql<{ status: string }>(`select status from public.reviews where id = '${id}'`)[0]?.status;

test.describe.configure({ mode: "serial" });

test.describe("Review-Moderation und Rollenrechte (Testprojekt)", () => {
  test.skip(!configured, "E2E_SUPABASE_* inklusive Service-Role-Schlüssel des Testprojekts fehlen.");

  let approveId = "";
  let rejectId = "";
  let raceId = "";
  let hiddenId = "";

  test.beforeAll(async () => {
    for (const role of ["normal", "data_operator", "moderator", "admin"] as Role[]) accounts[role] = await createAccount(role);

    assignRoles();

    companyId = sql<{ id: string }>("select id from public.companies limit 1")[0]?.id;
    expect(companyId, "Testprojekt braucht mindestens ein Unternehmen").toBeTruthy();

    approveId = await createReview("freigeben");
    rejectId = await createReview("ablehnen");
    raceId = await createReview("parallel");
    hiddenId = await createReview("unveröffentlicht");
  });

  test.afterAll(async () => {
    if (reviewIds.length) sql(`delete from public.reviews where id in ('${reviewIds.join("','")}')`);
    for (const account of Object.values(accounts)) {
      if (account?.id) await fetch(`${baseUrl}/auth/v1/admin/users/${account.id}`, { method: "DELETE", headers: serviceHeaders() });
    }
  });

  test("Rollen gehören ausschließlich den Testkonten", async () => {
    const rows = sql<{ user_id: string; role: string }>("select user_id, role from public.user_roles where user_id in (select id from auth.users where email like 'e2e-%')");
    const mine = new Set([accounts.data_operator.id, accounts.moderator.id, accounts.admin.id]);
    expect(rows.every((row) => mine.has(row.user_id))).toBe(true);
    expect(rows.find((row) => row.user_id === accounts.normal.id)).toBeUndefined();
  });

  test("Normale Nutzer können ihre Rolle nicht ändern", async () => {
    const insert = await rest("user_roles", {
      method: "POST",
      headers: userHeaders("normal"),
      body: JSON.stringify({ user_id: accounts.normal.id, role: "super_admin" }),
    });
    expect(insert.ok).toBe(false);
    const update = await rest(`user_roles?user_id=eq.${accounts.moderator.id}`, {
      method: "PATCH",
      headers: { ...userHeaders("moderator"), prefer: "return=representation" },
      body: JSON.stringify({ role: "super_admin" }),
    });
    if (update.ok) expect(await update.json()).toEqual([]);
    const roles = sql(`select role from public.user_roles where user_id = '${accounts.moderator.id}'`);
    expect(roles).toEqual([{ role: "moderator" }]);
  });

  test("Moderator und Admin listen ausstehende Bewertungen", async () => {
    for (const role of ["moderator", "admin"] as const) {
      const res = await rpc("list_pending_reviews", role, {});
      expect(res.status).toBe(200);
      const ids = (await res.json()).map((row: { id: string }) => row.id);
      expect(ids).toEqual(expect.arrayContaining([approveId, rejectId, raceId, hiddenId]));
    }
  });

  test("Normaler Nutzer und data_operator sind nicht berechtigt", async () => {
    for (const role of ["normal", "data_operator"] as const) {
      expect((await rpc("list_pending_reviews", role, {})).ok, `${role} listet`).toBe(false);
      expect((await moderate(role, raceId, "published")).ok, `${role} moderiert`).toBe(false);
    }
    expect(await reviewStatus(raceId)).toBe("pending");
  });

  test("Unveröffentlichte Bewertungen sind für Unberechtigte nicht sichtbar", async () => {
    const query = `reviews?id=eq.${hiddenId}&select=id,status`;
    for (const headers of [anonHeaders(), userHeaders("data_operator"), userHeaders("moderator"), userHeaders("admin")]) {
      const res = await rest(query, { headers });
      expect(await res.json()).toEqual([]);
    }
    const owner = await rest(query, { headers: userHeaders("normal") });
    expect(await owner.json()).toHaveLength(1);

    const direct = await rest(`reviews?id=eq.${hiddenId}`, {
      method: "PATCH",
      headers: { ...userHeaders("moderator"), prefer: "return=representation" },
      body: JSON.stringify({ status: "published" }),
    });
    if (direct.ok) expect(await direct.json()).toEqual([]);
    expect(await reviewStatus(hiddenId)).toBe("pending");
  });

  test("Moderator gibt frei, die Bewertung wird öffentlich", async () => {
    expect((await moderate("moderator", approveId, "published", "E2E Freigabe")).status).toBe(204);
    expect(await reviewStatus(approveId)).toBe("published");
    const pub = await rest(`reviews?id=eq.${approveId}&select=id`, { headers: anonHeaders() });
    expect(await pub.json()).toHaveLength(1);
    expect((await moderate("moderator", approveId, "rejected", "E2E Zweitentscheidung")).ok).toBe(false);
  });

  test("Admin lehnt ab, Bewertung bleibt unveröffentlicht", async () => {
    expect((await moderate("admin", rejectId, "rejected", "E2E Ablehnung")).status).toBe(204);
    expect(await reviewStatus(rejectId)).toBe("rejected");
    const pub = await rest(`reviews?id=eq.${rejectId}&select=id`, { headers: anonHeaders() });
    expect(await pub.json()).toEqual([]);
  });

  test("Audit-Einträge enthalten Akteur sowie vorherigen und neuen Status", async () => {
    const read = async (id: string, role: Role) =>
      rest(`audit_log?target_type=eq.review&target_id=eq.${id}&select=actor_id,actor_role,action,reason,before,after`, { headers: userHeaders(role) });

    const approved = await (await read(approveId, "admin")).json();
    expect(approved).toEqual([
      {
        actor_id: accounts.moderator.id,
        actor_role: "moderator",
        action: "moderate_review",
        reason: "E2E Freigabe",
        before: { status: "pending" },
        after: { status: "published" },
      },
    ]);
    const rejected = await (await read(rejectId, "admin")).json();
    expect(rejected).toEqual([
      {
        actor_id: accounts.admin.id,
        actor_role: "admin",
        action: "moderate_review",
        reason: "E2E Ablehnung",
        before: { status: "pending" },
        after: { status: "rejected" },
      },
    ]);

    for (const role of ["normal", "data_operator", "moderator"] as const) {
      const res = await read(approveId, role);
      if (res.ok) expect(await res.json()).toEqual([]);
    }
  });

  test("Parallele Entscheidungen überschreiben die erste nicht", async () => {
    const results = await Promise.all([moderate("moderator", raceId, "published", "E2E parallel A"), moderate("admin", raceId, "rejected", "E2E parallel B")]);
    expect(results.filter((res) => res.ok)).toHaveLength(1);

    const winner = results[0].ok ? "published" : "rejected";
    expect(await reviewStatus(raceId)).toBe(winner);

    const audit = await (await rest(`audit_log?target_id=eq.${raceId}&select=after`, { headers: userHeaders("admin") })).json();
    expect(audit).toEqual([{ after: { status: winner } }]);
  });
});
