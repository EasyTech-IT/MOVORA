import { expect, test } from "@playwright/test";

// Nur mit einem dedizierten Supabase-Testprojekt. Zugangsdaten kommen aus
// Umgebungsvariablen und werden nie im Code gespeichert. Ohne Variablen wird
// der Test übersprungen.
const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;
const supabaseUrl = process.env.E2E_SUPABASE_URL;
const supabasePublishableKey = process.env.E2E_SUPABASE_PUBLISHABLE_KEY;

test.describe("Gültige Session", () => {
  test.skip(
    !email || !password || !supabaseUrl || !supabasePublishableKey,
    "Dediziertes E2E-Supabase-Projekt und Testkonto nicht vollständig konfiguriert",
  );

  test("angemeldeter Benutzer erreicht /protected", async ({ page }) => {
    await page.goto("/auth/login");
    await page.getByLabel("E-Mail").fill(email!);
    await page.getByLabel("Passwort").fill(password!);
    await page.getByRole("button", { name: "Anmelden" }).click();

    await page.waitForURL((url) => !url.pathname.startsWith("/auth/login"));
    await page.goto("/protected");

    await expect(page).toHaveURL(/\/protected$/);
    await expect(page.getByText("Your user details")).toBeVisible();
  });
});
