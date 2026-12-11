import { expect, test } from "@playwright/test";

const user = { id: "00000000-0000-4000-8000-000000000001", email: "test@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const companies = [{ id: "c1", name: "Testverkehr A", slug: "testverkehr-a" }, { id: "c2", name: "Testverkehr B", slug: "testverkehr-b" }];
const own = { id: "r1", status: "published", title: "Bisheriger Titel", comment: "Bisheriger Kommentar hier.", rating_punctuality: 4, rating_service: 3, rating_cleanliness: 5, rating_value: 2, travel_date: "2026-01-10" };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, PATCH, OPTIONS" };

async function setup(page, { existing = { c1: own }, writes = [] } = {}) {
  await page.addInitScript((session) => localStorage.setItem("sb-127-auth-token", JSON.stringify(session)), {
    access_token: "e30.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.signature",
    token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "r", user,
  });
  await page.route("http://127.0.0.1:59999/**", async (route) => {
    const request = route.request();
    const { pathname, searchParams } = new URL(request.url());
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const json = (body, status = 200) => route.fulfill({ status, headers: cors, json: body });
    if (pathname.endsWith("/rest/v1/companies")) return json(companies);
    if (pathname.endsWith("/rpc/my_review_for_company")) return json(existing[request.postDataJSON().p_company_id] ? [existing[request.postDataJSON().p_company_id]] : []);
    if (pathname.endsWith("/rest/v1/reviews")) {
      writes.push({ method: request.method(), id: searchParams.get("id"), body: request.postDataJSON() });
      return json(request.method() === "PATCH" ? [{ id: "r1" }] : {}, request.method() === "POST" ? 201 : 200);
    }
    return json({}, 404);
  });
  return writes;
}

test("editing an existing review prefills the form, updates instead of inserting and offers next steps", async ({ page }) => {
  const writes = await setup(page);
  await page.goto("/bewertungen/schreiben/?anbieter=c1");
  await expect(page.locator("[data-review-existing]")).toContainText("erneut geprüft");
  await expect(page.locator("#bewertung-titel")).toHaveValue("Bisheriger Titel");
  const submit = page.getByRole("button", { name: "Änderung prüfen lassen" });
  await expect(submit).toBeEnabled();
  await page.locator("#bewertung-titel").fill("Neuer Titel");
  await page.locator("#bewertung-bestaetigung").check();
  await submit.click();

  const done = page.locator("[data-review-done]");
  await expect(done).toContainText("geänderte Bewertung wird erneut geprüft");
  await expect(done.getByRole("link", { name: "Anbieter ansehen" })).toHaveAttribute("href", "../../anbieter/profil/?slug=testverkehr-a");
  await expect(done.getByRole("link", { name: "Weiteren Anbieter bewerten" })).toBeVisible();
  await expect(done.getByRole("link", { name: "Mein Konto" })).toBeVisible();
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({ method: "PATCH", id: "eq.r1", body: { title: "Neuer Titel" } });
  expect(writes[0].body).not.toHaveProperty("status");
});

test("a first review for another provider is inserted and confirmed", async ({ page }) => {
  const writes = await setup(page);
  await page.goto("/bewertungen/schreiben/?anbieter=c2");
  await expect(page.locator("[data-review-existing]")).toBeHidden();
  await page.locator("#bewertung-datum").fill("2026-01-05");
  await page.locator("#bewertung-titel").fill("Erste Bewertung");
  for (const name of ["rating_punctuality", "rating_service", "rating_cleanliness", "rating_value"]) await page.locator(`input[name="${name}"][value="4"]`).check({ force: true });
  await page.locator("#bewertung-text").fill("Ein ausreichend langer Testtext.");
  await page.locator("#bewertung-bestaetigung").check();
  await page.getByRole("button", { name: "Bewertung prüfen lassen" }).click();

  await expect(page.locator("[data-review-done]")).toContainText("Deine Bewertung wird geprüft");
  expect(writes[0]).toMatchObject({ method: "POST", body: { company_id: "c2", title: "Erste Bewertung" } });
});

test("a rejected review cannot be resubmitted", async ({ page }) => {
  await setup(page, { existing: { c1: { ...own, status: "rejected" } } });
  await page.goto("/bewertungen/schreiben/?anbieter=c1");
  await expect(page.locator("[data-review-existing]")).toContainText("nicht mehr bearbeitet");
  await expect(page.getByRole("button", { name: "Bewertung prüfen lassen" })).toBeDisabled();
});
