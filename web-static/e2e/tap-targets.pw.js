import { expect, test } from "@playwright/test";

const rows = Array.from({ length: 3 }, (_, index) => ({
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

for (const viewport of [{ width: 390, height: 844 }, { width: 1350, height: 940 }]) {
  test(`home page links and provider cards are at least 44 px tall at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator("[data-provider-list] .provider-card")).toHaveCount(3);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll(".text-link, .mv-footer-columns a, .mv-footer-bottom a")]
        .map((element) => ({ name: element.textContent.trim(), box: element.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.height < 44 || box.width < 44))
        .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
    );
    expect(small).toEqual([]);

    const cardsHitTheLink = await page.evaluate(() =>
      [...document.querySelectorAll("[data-provider-list] .provider-card")].map((card) => {
        card.scrollIntoView({ block: "center" });
        const box = card.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + 12, box.bottom - 12);
        return hit?.closest(".provider-name a") ? "link" : `${hit?.tagName}.${hit?.className}`;
      }),
    );
    expect(cardsHitTheLink).toEqual(["link", "link", "link"]);
  });

  test(`provider directory page has no target under 44 px at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/anbieter/");
    await expect(page.locator("[data-provider-list] .provider-card")).toHaveCount(3);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("main a, main button, main input:not([type=hidden]), main select")]
        .map((element) => ({ name: (element.textContent || element.name || element.type).trim(), box: element.getBoundingClientRect(), inline: element.closest("p, li:not(.provider-card), dd") && element.tagName === "A" && element.classList.length === 0 }))
        .filter(({ box, inline }) => !inline && box.width > 0 && (box.height < 44 || box.width < 44))
        .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
    );
    expect(small).toEqual([]);
  });
}
