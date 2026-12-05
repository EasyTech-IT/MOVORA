import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:59999/rest/v1/companies**", (route) =>
    route.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*" },
      json: [],
    }),
  );
});

test("shared navigation connects the new pages and returns to the homepage", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
  for (const [label, heading, path] of [
    ["Mobilität", "Mobilität in Deutschland", "/mobilitaet/"],
    ["Anbieter", "Anbieter finden", "/anbieter/"],
    ["Linien", "Linien und Strecken verstehen", "/linien/"],
    ["Bewertungen", "Erfahrungen sichtbar machen", "/bewertungen/"],
    ["MOVORA Score", "Der MOVORA Score", "/score/"],
    ["Unternehmen", "MOVORA für Unternehmen", "/unternehmen/"],
  ]) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
  }
  const quick = page.getByRole("navigation", { name: "Schnellzugriff" });
  await quick.getByRole("link", { name: "Über uns" }).click();
  await expect(page.getByRole("heading", { name: "Über MOVORA", level: 1 })).toBeVisible();
  await expect(quick.getByRole("link", { name: "Über uns" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("navigation", { name: "Footernavigation" }).getByRole("link", { name: "Rechtliches" }).click();
  await expect(page.getByRole("heading", { name: "Rechtliches", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "MOVORA Startseite" }).click();
  await expect(page).toHaveURL(/\/index\.html$/);
});

test("mobile menu connects nested pages and account links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/score/");
  await page.getByRole("button", { name: "Menü öffnen" }).click();
  await expect(page.getByRole("button", { name: "Menü schließen" })).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/anmelden\/$/);
  await page.getByRole("link", { name: "Als Nutzer anmelden" }).click();
  await expect(page).toHaveURL(/\/login\.html$/);
  await expect(page.getByRole("heading", { name: "Anmelden", level: 2 })).toBeVisible();
});

test("legal, account and public admin previews are connected", async ({ page }) => {
  await page.goto("/login/");
  await expect(page).toHaveURL(/\/login\.html$/);
  await expect(page.getByRole("heading", { name: "Anmelden", level: 2 })).toBeVisible();
  await page.goto("/rechtliches/");
  await page.getByRole("link", { name: "Datenschutz ansehen" }).click();
  await expect(page.getByRole("heading", { name: "Datenschutz", level: 1 })).toBeVisible();
  await page.goto("/dashboard/");
  await page.getByRole("link", { name: "Favoriten ansehen" }).click();
  await expect(page.getByRole("heading", { name: "Deine Favoriten", level: 1 })).toBeVisible();
  await expect(page.getByText("noch nicht verfügbar")).toBeVisible();
  await page.getByRole("link", { name: "Admin-Vorschau", exact: true }).click();
  await expect(page.getByText("Öffentlich zugängliche Informationsseiten", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Datenquellen", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/datenquellen\/$/);
  await expect(page.getByRole("link", { name: "MOVORA Startseite" })).toHaveAttribute("href", "../../index.html");
});

test("locally served mobility photos load on desktop and mobile", async ({ page }) => {
  for (const [path, width] of [["/", 1280], ["/mobilitaet/", 375]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const image = page.locator("main img").first();
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("long legal headings fit on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/agb/");
  await expect(page.getByRole("heading", { name: "Allgemeine Geschäftsbedingungen", level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("keyboard focus remains visible on shared navigation", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Zum Inhalt" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("searchbox", { name: "MOVORA durchsuchen" })).toBeFocused();
  const brand = page.getByRole("link", { name: "MOVORA Startseite" });
  await brand.focus();
  await expect(brand).toHaveCSS("outline-style", "solid");
  await expect(brand).toHaveCSS("outline-width", "3px");
  const link = page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "Mobilität", exact: true });
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  const contentLink = page.getByRole("link", { name: "Mobilitätsarten ansehen" });
  await contentLink.focus();
  const headerBottom = await page.locator(".site-header").evaluate((element) => element.getBoundingClientRect().bottom);
  expect(await contentLink.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(headerBottom - 1);
});