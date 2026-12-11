import { expect, test } from "@playwright/test";
import { sitePages } from "../src/site-map.js";

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:59999/rest/v1/companies**", (route) =>
    route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, json: [] }),
  );
});

const contentPages = sitePages.filter((entry) => entry.path.endsWith("/"));

test("every page in the site map loads with one heading, shared shell and no horizontal overflow", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 375, height: 844 });
  for (const entry of contentPages) {
    await page.goto(`/${entry.path}`);
    await expect(page.locator("h1"), entry.path).toHaveCount(1);
    await expect(page.locator(".mv-island-brand"), entry.path).toBeVisible();
    await expect(page.locator(".mv-footer"), entry.path).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), entry.path).toBeLessThanOrEqual(375);
  }
});

for (const width of [1200, 1280, 1440]) test(`header islands stay on one row at ${width}px and do not overlap`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/score/methodik/");
  await page.evaluate(() => document.fonts.ready);
  const boxes = await Promise.all(
    [".mv-island-brand", ".mv-island-links", ".mv-island-account"].map((selector) => page.locator(selector).boundingBox()),
  );
  for (const box of boxes) expect(Math.abs(box.y + box.height / 2 - (boxes[0].y + boxes[0].height / 2))).toBeLessThan(2);
  expect(boxes[0].x + boxes[0].width).toBeLessThan(boxes[1].x);
  expect(boxes[1].x + boxes[1].width).toBeLessThan(boxes[2].x);
  await expect(page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "MOVORA Score" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("navigation", { name: "Bereich MOVORA Score" }).getByRole("link", { name: "Methodik" })).toHaveAttribute("aria-current", "page");
});

test("top bar search finds nested pages and supports keyboard", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("searchbox", { name: "MOVORA durchsuchen" });
  await input.fill("fernbus");
  const results = page.locator("[data-site-search-results]");
  await expect(results.getByRole("link", { name: /Fernbus/ })).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-site-search-panel]")).toBeHidden();
  await input.fill("gibt es nicht");
  await expect(page.locator("[data-site-search-status]")).toContainText("Keine passende Seite");
  await expect(results.locator("[data-provider-search]")).toHaveAttribute("href", "./anbieter/?q=gibt%20es%20nicht");
  await input.fill("methodik");
  await input.press("Enter");
  await expect(results.getByRole("link", { name: /Methodik/ }).first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/score\/methodik\/$/);
  await expect(page.getByRole("heading", { name: "So wird gerechnet", level: 1 })).toBeVisible();
});

test("preview forms validate input and never claim to send data", async ({ page }) => {
  await page.goto("/ueber-uns/kontakt/");
  const status = page.locator("[data-preview-status]");
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(status).toHaveText("");
  await page.getByLabel("Thema").selectOption("Allgemeine Frage");
  await page.getByLabel("Name").fill("Test Person");
  await page.getByLabel("E-Mail-Adresse").fill("test@example.com");
  await page.getByLabel("Nachricht", { exact: true }).fill("Eine Testnachricht.");
  await page.getByLabel("Ich habe die Datenschutzhinweise gelesen.").check();
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(status).toContainText("keine Daten gesendet");
  await expect(page).toHaveURL(/\/ueber-uns\/kontakt\/$/);
});

test("pages show missing data instead of invented scores", async ({ page }) => {
  await page.goto("/anbieter/profil/");
  await expect(page.locator(".mv-score-empty")).toHaveCount(3);
  await expect(page.locator(".mv-score-empty").first()).toHaveText("Nicht genug Daten");
  await page.goto("/score/");
  await expect(page.getByRole("img", { name: /Synthetisches Darstellungsbeispiel/ })).toBeVisible();
  await expect(page.getByText("Synthetisch · keine echte Bewertung")).toBeVisible();
});

test("connection search lists official planners and never computes routes", async ({ page, context }) => {
  const externalRequests = [];
  page.on("request", (request) => { if (!request.url().startsWith("http://127.0.0.1")) externalRequests.push(request.url()); });
  await page.goto("/verbindungen/");
  await expect(page.locator("#verbindung-datum")).not.toHaveValue("");
  await page.getByLabel("Start", { exact: true }).fill("München Hbf");
  await page.getByLabel("Ziel", { exact: true }).fill("münchen hbf");
  await page.getByRole("button", { name: "Fahrplanauskünfte anzeigen" }).click();
  await expect(page.locator("[data-connection-results]")).toBeHidden();
  expect(await page.getByLabel("Ziel", { exact: true }).evaluate((input) => input.validationMessage)).toContain("unterscheiden");

  await page.getByLabel("Ziel", { exact: true }).fill("Flughafen München");
  await page.getByLabel("Verkehrsmittel (optional)").selectOption("bahn");
  await page.getByLabel("Region (optional)").selectOption("muenchen");
  await page.getByText("Ankunft", { exact: true }).click();
  await page.getByRole("button", { name: "Fahrplanauskünfte anzeigen" }).click();
  const results = page.locator("[data-connection-results]");
  await expect(results).toBeFocused();
  await expect(page.locator("[data-connection-summary]")).toContainText("München Hbf → Flughafen München");
  await expect(page.locator("[data-connection-summary]")).toContainText("Ankunft");
  await expect(results.locator(".mv-provider h4")).toHaveText(["MVV", "Deutsche Bahn"]);
  const link = results.getByRole("link", { name: "Zur Fahrplanauskunft von MVV (öffnet in neuem Tab)" });
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(await link.getAttribute("href")).toMatch(/^https:\/\/www\.mvv-muenchen\.de\//);
  await expect(results.getByText(/MOVORA überträgt deine Eingaben nicht/)).toBeVisible();

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Reise kopieren" }).click();
  await expect(page.locator("[data-connection-status]")).toContainText("Reise kopiert");
  expect(externalRequests).toEqual([]);
});

test("line, stop, vehicle and trip templates show missing data instead of invented values", async ({ page }) => {
  for (const path of ["/linien/profil/", "/linien/haltestellen/", "/fahrzeuge/modelle/", "/fahrzeuge/profil/", "/linien/fahrt/"]) {
    await page.goto(path);
    await expect(page.locator(".mv-hero .kit-badge"), path).toHaveText("Vorlage · keine echten Daten");
    await expect(page.getByText("Keine Daten").first(), path).toBeVisible();
  }
  await page.goto("/linien/karte/");
  await expect(page.getByRole("img", { name: "Karte ohne Daten: Keine Geodaten verfügbar" })).toBeVisible();
});

test("AI-generated photos are labelled and load", async ({ page }) => {
  await page.goto("/mobilitaet/taxi/");
  const hero = page.locator(".mv-hero img");
  await expect.poll(() => hero.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(page.locator(".mv-hero .mv-ai-tag")).toHaveText("KI-Bild");
});
