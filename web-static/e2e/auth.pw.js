import { expect, test } from "@playwright/test";

const testEmail = "test@example.invalid";
const testPassword = "test-password-123";
const testUser = {
  id: "00000000-0000-4000-8000-000000000001",
  email: testEmail,
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
};

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:59999/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "x-supabase-api-version",
      "x-supabase-api-version": "2024-01-01",
    };

    if (request.method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: {
          ...headers,
          "access-control-allow-methods": "GET, POST, PUT, OPTIONS",
          "access-control-allow-headers": "*",
        },
      });
    } else if (url.pathname === "/auth/v1/token") {
      await route.fulfill({
        status: 400,
        headers,
        json: { code: "invalid_credentials", msg: "Invalid login credentials" },
      });
    } else if (url.pathname === "/auth/v1/signup") {
      await route.fulfill({
        status: 200,
        headers,
        json: testUser,
      });
    } else if (url.pathname === "/auth/v1/recover") {
      await route.fulfill({ status: 200, headers, json: {} });
    } else if (url.pathname === "/auth/v1/user") {
      await route.fulfill({ status: 200, headers, json: testUser });
    } else if (url.pathname === "/auth/v1/logout") {
      await route.fulfill({ status: 204, headers });
    } else if (url.pathname === "/rest/v1/companies") {
      await route.fulfill({ status: 200, headers, json: [] });
    } else {
      await route.fulfill({ status: 500, headers, json: { error: "Unexpected test request" } });
    }
  });
});

test("unauthenticated visitors are redirected from the account page", async ({ page }) => {
  await page.goto("/account.html");
  await expect(page).toHaveURL(/\/login\.html$/);
});

test("invalid credentials show an error without opening the account", async ({ page }) => {
  await page.goto("/login.html");
  await page.locator("#login-email").fill(testEmail);
  await page.locator("#login-password").fill(testPassword);
  await page.locator('[data-auth-form="login"] button').click();

  await expect(page.locator("[data-login-status]")).toHaveText("E-Mail-Adresse oder Passwort ist nicht korrekt.");
  await expect(page).toHaveURL(/\/login\.html$/);
});

test("successful login opens the account and sign-out returns to the homepage", async ({ page }) => {
  await page.route("http://127.0.0.1:59999/auth/v1/token**", async (route) => {
    await route.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*" },
      json: {
        access_token: "e30.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.signature",
        token_type: "bearer",
        expires_in: 3600,
        refresh_token: "test-refresh-token",
        user: testUser,
      },
    });
  });
  await page.goto("/login.html");
  await page.locator("#login-email").fill(testEmail);
  await page.locator("#login-password").fill(testPassword);
  await page.locator('[data-auth-form="login"] button').click();

  await expect(page).toHaveURL(/\/account\.html$/);
  await expect(page.locator("[data-account-email]")).toHaveText(testEmail);
  await page.locator("[data-sign-out]").click();
  await expect(page).toHaveURL(/\/index\.html$/);
});

test("registration requests email confirmation", async ({ page }) => {
  await page.goto("/login.html");
  await page.locator("#signup-email").fill(testEmail);
  await page.locator("#signup-password").fill(testPassword);
  const signupRequest = page.waitForRequest((request) =>
    new URL(request.url()).pathname === "/auth/v1/signup",
  );
  await page.locator('[data-auth-form="signup"] button').click();

  expect(new URL((await signupRequest).url()).searchParams.get("redirect_to")).toBe(
    "http://127.0.0.1:5175/account.html",
  );
  await expect(page.locator("[data-signup-status]")).toHaveText(
    "Bitte bestätige deine E-Mail-Adresse über den zugesandten Link.",
  );
});

test("password reset uses a neutral confirmation", async ({ page }) => {
  await page.goto("/reset-password.html");
  await page.locator("#reset-email").fill(testEmail);
  const resetRequest = page.waitForRequest((request) =>
    new URL(request.url()).pathname === "/auth/v1/recover",
  );
  await page.getByRole("button", { name: "Link anfordern" }).click();

  expect(new URL((await resetRequest).url()).searchParams.get("redirect_to")).toBe(
    "http://127.0.0.1:5175/reset-password.html",
  );
  await expect(page.locator("[data-reset-status]")).toHaveText(
    "Wenn ein Konto zu dieser Adresse gehört, erhältst du eine E-Mail mit den nächsten Schritten.",
  );
});

test("the review login gate returns the visitor to the review form", async ({ page }) => {
  await page.goto("/bewertungen/schreiben/?anbieter=abc-123");
  const link = page.locator("[data-review-gate] a");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/login.html?weiter=" + encodeURIComponent("/bewertungen/schreiben/?anbieter=abc-123"));
});

test("registration shows a specific message when the account already exists", async ({ page }) => {
  await page.route("http://127.0.0.1:59999/auth/v1/signup**", (route) =>
    route.fulfill({ status: 422, headers: { "access-control-allow-origin": "*" }, json: { code: 422, error_code: "user_already_exists", msg: "User already registered" } }),
  );
  await page.goto("/login.html");
  await page.locator("#signup-email").fill(testEmail);
  await page.locator("#signup-password").fill(testPassword);
  await page.locator('[data-auth-form="signup"] button').click();

  await expect(page.locator("[data-signup-status]")).toContainText("schon ein Konto");
});

test("the return path survives registration and email confirmation", async ({ page }) => {
  await page.goto(`/login.html?weiter=${encodeURIComponent("/bewertungen/schreiben/?anbieter=abc")}`);
  await page.locator("#signup-email").fill(testEmail);
  await page.locator("#signup-password").fill(testPassword);
  await page.locator('[data-auth-form="signup"] button').click();
  await expect(page.locator("[data-signup-status]")).toContainText("Danach geht es dort weiter");

  await page.evaluate((session) => localStorage.setItem("sb-127-auth-token", JSON.stringify(session)), {
    access_token: "e30.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.signature",
    token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "r", user: testUser,
  });
  await page.goto("/account.html");
  await expect(page).toHaveURL(/\/bewertungen\/schreiben\/\?anbieter=abc$/);
});
