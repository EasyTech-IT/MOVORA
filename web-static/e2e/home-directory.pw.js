import { expect, test } from "@playwright/test";

const rows = Array.from({ length: 10 }, (_, index) => ({
  id: `id-${index}`,
  slug: `anbieter-${index}`,
  name: `Beispiel Anbieter ${index}`,
  headquarters_city: "Teststadt",
  description: null,
  transport_mode: { label_de: "Bus" },
}));

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:59999/rest/v1/companies**", (route) =>
    route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, json: rows }),
  );
});

test("home page previews six providers and searching shows all matches", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("[data-provider-list] .provider-card");
  await expect(cards).toHaveCount(6);
  await expect(page.locator("[data-catalog-status]")).toContainText("6 von 10");
  await expect(page.getByRole("link", { name: "Alle Anbieter ansehen" })).toHaveAttribute("href", "./anbieter/");
  await page.locator("#provider-query").fill("Beispiel");
  await expect(cards).toHaveCount(10);
});

test("provider overview lists everything and accepts a search from the URL", async ({ page }) => {
  await page.goto("/anbieter/");
  await expect(page.locator("[data-provider-list] .provider-card")).toHaveCount(10);
  await page.goto("/anbieter/?q=Anbieter%203");
  await expect(page.locator("#provider-query")).toHaveValue("Anbieter 3");
  await expect(page.locator("[data-provider-list] .provider-card")).toHaveCount(1);
});

test("hero button lands on the directory and tiles stay compact on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Anbieter entdecken" })).toHaveAttribute("href", "#anbieter");
  const { directoryTop, tileColumns } = await page.evaluate(() => ({
    directoryTop: Math.round(document.getElementById("anbieter").getBoundingClientRect().top + scrollY),
    tileColumns: new Set([...document.querySelectorAll(".tile-grid .provider-card")].map((card) => Math.round(card.getBoundingClientRect().left))).size,
  }));
  expect(tileColumns).toBe(2);
  expect(directoryTop).toBeLessThan(2600);
});
