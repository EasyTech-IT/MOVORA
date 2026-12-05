import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"]) test(`light surfaces remain readable with ${colorScheme} system preference`, async ({ page }) => {
  await page.emulateMedia({ colorScheme });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(247, 248, 250)");

  const contrastRatios = await page.evaluate(() => {
    function luminance(color) {
      const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number);
      const linear = channels.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    }

    return [
      ["#principles-heading", ".principles-section"],
      [".principle-card h3", ".principle-card"],
      [".mv-footer-columns a", ".mv-footer-card"],
      [".mv-topbar-note", ".mv-topbar"],
    ].map(([textSelector, surfaceSelector]) => {
      const text = document.querySelector(textSelector);
      const surface = document.querySelector(surfaceSelector);
      const foreground = luminance(getComputedStyle(text).color);
      const background = luminance(getComputedStyle(surface).backgroundColor);
      return (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05);
    });
  });

  for (const ratio of contrastRatios) {
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});
