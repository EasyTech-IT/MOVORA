import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Lokale Testzugangsdaten (git-ignoriert); bereits gesetzte Variablen haben Vorrang.
if (existsSync(".env.e2e.local")) {
  process.loadEnvFile(".env.e2e.local");
}

// Produktionsprojekt darf nie als E2E-Ziel dienen.
const PRODUCTION_PROJECT_REF = "zbsefcdaqnpqjdciafym";
if (process.env.E2E_SUPABASE_URL?.includes(PRODUCTION_PROJECT_REF)) {
  throw new Error("E2E_SUPABASE_URL zeigt auf das Produktionsprojekt.");
}

// Externe Ziele müssen explizit freigegeben werden; lokale Playwright-Server
// verwenden ausschließlich die dedizierten E2E-Supabase-Variablen.
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalBaseURL ?? "http://localhost:3000";
const noEnvBaseURL = "http://localhost:3001";
// Ohne Testprojekt zeigt ein lokaler Platzhalter ohne Dienst die Auth-Oberfläche;
// Sitzungsprüfungen schlagen dann kontrolliert fehl und leiten zum Login um.
const e2eSupabaseUrl = process.env.E2E_SUPABASE_URL || "http://127.0.0.1:54399";
const e2eSupabasePublishableKey =
  process.env.E2E_SUPABASE_PUBLISHABLE_KEY || "e2e-placeholder-key";

if (
  externalBaseURL &&
  process.env.PLAYWRIGHT_ALLOW_EXTERNAL_TARGET !== "true"
) {
  throw new Error(
    "External Playwright targets require PLAYWRIGHT_ALLOW_EXTERNAL_TARGET=true.",
  );
}

// Zweiter Dev-Server ohne Supabase-Variablen. Leere Werte überschreiben die
// Einträge aus .env.local, damit der Fail-Closed-Pfad geprüft wird. Eigenes
// distDir, damit er nicht um das Dev-Lock des ersten Servers konkurriert.
const noEnvServer = {
  command: "npm run dev -- --port 3001",
  url: noEnvBaseURL,
  reuseExistingServer: false,
  timeout: 120_000,
  env: {
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    STRIPE_SECRET_KEY: "",
    STRIPE_WEBHOOK_SECRET: "",
    E2E_USER_EMAIL: "",
    E2E_USER_PASSWORD: "",
    E2E_SUPABASE_SERVICE_ROLE_KEY: "",
    NEXT_DIST_DIR: ".next-noenv",
  },
};

// Dritter Server mit ungültiger Supabase-URL. Der Fail-Closed-Pfad muss auch
// dann greifen und darf nicht mit einem Serverfehler abstürzen.
const invalidEnvBaseURL = "http://localhost:3002";
const invalidEnvServer = {
  command: "npm run dev -- --port 3002",
  url: invalidEnvBaseURL,
  reuseExistingServer: false,
  timeout: 120_000,
  env: {
    NEXT_PUBLIC_SUPABASE_URL: "not-a-valid-url",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-invalid-key",
    SUPABASE_SERVICE_ROLE_KEY: "",
    STRIPE_SECRET_KEY: "",
    STRIPE_WEBHOOK_SECRET: "",
    E2E_USER_EMAIL: "",
    E2E_USER_PASSWORD: "",
    E2E_SUPABASE_SERVICE_ROLE_KEY: "",
    NEXT_DIST_DIR: ".next-invalid",
  },
};

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], baseURL },
      testIgnore: /(missing-env|invalid-env)\.spec\.ts/,
    },
    ...(externalBaseURL
      ? []
      : [
          {
            name: "missing-env",
            testMatch: /missing-env\.spec\.ts/,
            use: { ...devices["Desktop Chrome"], baseURL: noEnvBaseURL },
          },
          {
            name: "invalid-env",
            testMatch: /invalid-env\.spec\.ts/,
            use: { ...devices["Desktop Chrome"], baseURL: invalidEnvBaseURL },
          },
        ]),
  ],
  webServer: externalBaseURL
    ? undefined
    : [
        {
          command: "npm run dev",
          url: baseURL,
          reuseExistingServer: false,
          timeout: 120_000,
          env: {
            NEXT_PUBLIC_SUPABASE_URL: e2eSupabaseUrl,
            NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: e2eSupabasePublishableKey,
            SUPABASE_SERVICE_ROLE_KEY: "",
            STRIPE_SECRET_KEY: "",
            STRIPE_WEBHOOK_SECRET: "",
            E2E_USER_EMAIL: "",
            E2E_USER_PASSWORD: "",
            E2E_SUPABASE_SERVICE_ROLE_KEY: "",
          },
        },
        noEnvServer,
        invalidEnvServer,
      ],
});
