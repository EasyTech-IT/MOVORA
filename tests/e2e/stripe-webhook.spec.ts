import { expect, test } from "@playwright/test";

test("webhook endpoint does not acknowledge requests without configuration", async ({
  request,
}) => {
  const response = await request.post("/api/stripe/webhook");

  expect(response.status()).toBe(503);
  await expect(response.json()).resolves.toEqual({
    error: "Webhook endpoint is not configured.",
  });
});
