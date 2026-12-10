import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("http://127.0.0.1:59999/rest/v1/companies**", (route) =>
    route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, json: [] }),
  );
});

// Die reservierte Höhe (--mv-header-h) muss der gerenderten Header-Höhe entsprechen, sonst entsteht wieder Layout-Verschiebung.
for (const width of [390, 767, 768, 991, 992, 1199, 1200, 1399, 1400, 1700]) {
  test(`reserved header height matches the rendered header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/linien/");
    await page.waitForSelector("[data-site-header] .mv-topbar");
    await page.evaluate(() => document.fonts.ready);
    const { reserved, rendered } = await page.evaluate(() => ({
      reserved: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mv-header-h")),
      rendered: document.querySelector("#main").getBoundingClientRect().top + window.scrollY,
    }));
    expect(Math.abs(rendered - reserved)).toBeLessThanOrEqual(2);
  });
}
