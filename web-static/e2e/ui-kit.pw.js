import { expect, test } from "@playwright/test";

test("UI-Kit navigation and example fields are usable", async ({ page }) => {
  await page.goto("/ui-kit/");
  await expect(page.getByRole("heading", { name: /Klarheit für jede Fahrt/ })).toBeVisible();
  await page.getByRole("link", { name: "Templates entdecken" }).click();
  await expect(page).toHaveURL(/#templates$/);
  await page.getByLabel("Anbieter suchen").fill("Beispiel");
  await page.getByLabel("Mobilitätsart").selectOption({ label: "Bus" });
  await page.getByLabel("Nur Anbieter mit Daten anzeigen").check();
  await expect(page.getByLabel("Anbieter suchen")).toHaveValue("Beispiel");
  await expect(page.getByLabel("Mobilitätsart")).toHaveValue("Bus");
  await expect(page.getByLabel("Nur Anbieter mit Daten anzeigen")).toBeChecked();
  await expect(page.getByRole("button", { name: "Deaktiviert" })).toBeDisabled();
  await expect(page.getByLabel("Beispiel für einen Eingabefehler")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Score nicht verfügbar")).toBeVisible();
  await expect(page.locator(".site-header")).toBeVisible();
  await expect(page.locator(".site-footer")).toBeVisible();
});

for (const width of [320, 375, 400, 401, 768, 1280]) {
  test(`UI-Kit fits a ${width}px viewport and stays light`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/ui-kit/");
    await expect(page.locator(".ui-kit")).toHaveCSS("background-color", "rgb(247, 248, 250)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole("heading", { name: "Jeder Zustand zählt." })).toBeVisible();
    const photo = await page.locator(".kit-photo-composition img").boundingBox();
    expect(photo.width / photo.height).toBeCloseTo(1.5, 1);
    for (const bubble of await page.locator(".kit-picture-bubble").all()) {
      const bounds = await bubble.boundingBox();
      const parent = await bubble.locator("..").boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(parent.x);
      expect(bounds.y).toBeGreaterThanOrEqual(parent.y);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(parent.x + parent.width + 1);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(parent.y + parent.height + 1);
    }
    const islands = await Promise.all((await page.locator(".kit-island-navigation .kit-island").all()).map((item) => item.boundingBox()));
    for (let i = 0; i < islands.length; i += 1) {
      for (let j = i + 1; j < islands.length; j += 1) {
        const a = islands[i];
        const b = islands[j];
        const overlap = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
        expect(overlap).toBe(false);
      }
    }
  });
}

test("navigation and search actions have comfortable target sizes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/ui-kit/");
  const targets = page.locator(".kit-nav a, .kit-island a, .kit-footer-columns a, .kit-footer-bottom a, .kit-search-input input, .kit-search-input button");
  for (const target of await targets.all()) {
    const bounds = await target.boundingBox();
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
  }
});

for (const width of [320, 768, 1280]) {
  test(`UI-Kit reflows at ${width}px with 200% browser text size`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ui-kit/");
    const copy = page.locator(".kit-intro-copy > p:not(.kit-edition)");
    const originalSize = await copy.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    const sectionCopy = page.locator(".kit-section-heading > p").first();
    const originalSectionSize = await sectionCopy.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
    await expect.poll(() => copy.evaluate((element) => parseFloat(getComputedStyle(element).fontSize)))
      .toBe(originalSize * 2);
    await expect.poll(() => sectionCopy.evaluate((element) => parseFloat(getComputedStyle(element).fontSize)))
      .toBe(originalSectionSize * 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    for (const bubble of await page.locator(".kit-picture-bubble").all()) {
      const bounds = await bubble.boundingBox();
      const parent = await bubble.locator("..").boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(parent.x);
      expect(bounds.y).toBeGreaterThanOrEqual(parent.y);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(parent.x + parent.width + 1);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(parent.y + parent.height + 1);
    }
    const bubbles = await page.locator(".kit-template-visual .kit-picture-bubble").all();
    const top = await bubbles[0].boundingBox();
    const bottom = await bubbles[1].boundingBox();
    expect(top.y + top.height).toBeLessThanOrEqual(bottom.y);

    const search = page.locator("[data-kit-search]");
    const input = search.getByLabel("Seiten durchsuchen");
    const inputBounds = await input.boundingBox();
    expect(inputBounds.width).toBeGreaterThanOrEqual(44);
    await input.fill("anbieter");
    await search.getByRole("button", { name: "Suchen" }).click();
    await expect(page.locator("[data-kit-search-results]").getByRole("link", { name: "Anbieter", exact: true })).toBeVisible();
  });
}

test("action colors and keyboard focus are legible", async ({ page }) => {
  await page.goto("/ui-kit/");
  const action = page.getByRole("link", { name: "Templates entdecken" });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await action.focus();
  await expect(action).toBeFocused();
  expect(await action.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");

  const ratios = await page.evaluate(() => {
    const luminance = (color) => {
      const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number);
      const linear = channels.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const textRatios = [".kit-intro .btn-primary", ".kit-badge--info", ".kit-badge--error"].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector));
      const foreground = luminance(style.color);
      const background = luminance(style.backgroundColor);
      return (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05);
    });
    const controlRatios = ["#kit-check", "#kit-search", "#kit-category", "#kit-invalid"].map((selector) => {
      const control = document.querySelector(selector);
      const border = luminance(getComputedStyle(control).borderColor);
      const surface = luminance(getComputedStyle(control.closest(".kit-panel")).backgroundColor);
      return (Math.max(border, surface) + 0.05) / (Math.min(border, surface) + 0.05);
    });
    const logoRatios = [".kit-logo-surface--blue .kit-logo-mask", ".kit-logo-surface--yellow .kit-logo-mask", ".kit-logo-variant .kit-logo-mask"].map((selector) => {
      const logo = document.querySelector(selector);
      const foreground = luminance(getComputedStyle(logo).color);
      const background = luminance(getComputedStyle(logo.parentElement).backgroundColor);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
    return { textRatios, controlRatios, logoRatios };
  });
  for (const ratio of ratios.textRatios) expect(ratio).toBeGreaterThanOrEqual(4.5);
  for (const ratio of ratios.controlRatios) expect(ratio).toBeGreaterThanOrEqual(3);
  for (const ratio of ratios.logoRatios) expect(ratio).toBeGreaterThanOrEqual(3);
});

test("the dialog and expandable explanations work with keyboard", async ({ page }) => {
  await page.goto("/ui-kit/");
  const trigger = page.getByRole("button", { name: "Hinweis öffnen" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Erst die Daten, dann der Score." });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Verstanden" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole("button", { name: "Verstanden" }).click();
  await expect(dialog).not.toBeVisible();

  const summary = page.getByText("Was zeigt dieser Hinweis?");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Er zeigt eine mögliche Gestaltung.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Er zeigt eine mögliche Gestaltung.")).not.toBeVisible();
});

test("logo examples load and score stays clearly synthetic", async ({ page }) => {
  await page.goto("/ui-kit/");
  await expect(page.locator("#logo").getByRole("img", { name: "MOVORA – Mobilitätsqualität bewerten und vergleichen" }))
    .toHaveJSProperty("naturalWidth", 1510);
  for (const name of ["primary", "symbol", "wordmark"]) {
    const response = await page.request.get(`/brand/movora-${name}-4k.png`);
    expect(response.ok()).toBeTruthy();
  }
  const mask = page.getByRole("img", { name: "MOVORA Symbol in Gelb" });
  expect(await mask.evaluate((el) => getComputedStyle(el).maskImage)).toContain("movora-symbol.webp");
  await expect(page.getByText("Score-Vorschau · synthetisch")).toBeVisible();
  await expect(page.getByRole("img", { name: /Synthetisches Gestaltungsbeispiel/ })).toBeVisible();
});

test("template images, overlays, icons and score color labels are visible", async ({ page }) => {
  await page.goto("/ui-kit/");
  for (const image of await page.locator("#templates img").all()) {
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator(".kit-picture-bubble")).toHaveCount(3);
  await expect(page.locator(".kit-icon-gallery > div")).toHaveCount(24);
  for (const label of ["Grün", "Gelb", "Orange", "Rot", "Grau", "Keine Daten"]) {
    await expect(page.locator(".kit-score-colors").getByText(label, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(/Grenzwerte und Methodik sind nicht freigegeben/)).toBeVisible();
  await expect(page.getByText(/Die Bilder wurden für diese Vorschau KI-generiert/)).toBeVisible();
  const surfaces = await page.locator("#navigation, #scoring, #icons, #logo").evaluateAll((sections) =>
    sections.map((section) => getComputedStyle(section).backgroundColor),
  );
  expect(new Set(surfaces).size).toBe(4);
});

test("score animation runs on request and keeps its value", async ({ page }) => {
  await page.goto("/ui-kit/");
  const button = page.getByRole("button", { name: "Animation abspielen" });
  const fill = page.locator("[data-score-fill]");
  const arc = await fill.locator("path").evaluate((path) => {
    const length = path.getTotalLength();
    return {
      middleIsFilled: path.isPointInStroke(path.getPointAtLength(length * 0.5)),
      endIsFilled: path.isPointInStroke(path.getPointAtLength(length * 0.99)),
    };
  });
  expect(arc.middleIsFilled).toBe(true);
  expect(arc.endIsFilled).toBe(false);
  await expect.poll(() => fill.evaluate((element) => element.getAnimations().length)).toBe(0);
  await button.click();
  await expect.poll(() => fill.evaluate((element) => element.getAnimations().length)).toBe(1);
  await button.click();
  await expect.poll(() => fill.evaluate((element) => element.getAnimations().length)).toBe(1);
  await expect.poll(() => fill.evaluate((element) => element.getAnimations().length)).toBe(0);
  await expect(page.getByRole("img", { name: /Score 82 von 100/ })).toBeVisible();
});

test("reduced motion removes button movement and score animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ui-kit/");
  const button = page.getByRole("button", { name: "Hinweis öffnen" });
  await button.hover();
  await expect(button).toHaveCSS("transform", "none");
  await page.getByRole("button", { name: "Animation abspielen" }).click();
  await expect(page.locator("[data-score-status]")).toContainText("Reduzierte Bewegung ist aktiviert");
  expect(await page.locator("[data-score-fill]").evaluate((element) => element.getAnimations().length)).toBe(0);
  await expect(page.getByRole("img", { name: /Score 82 von 100/ })).toBeVisible();
});

test("navigation preview searches linked pages and offers a usable footer", async ({ page }) => {
  await page.goto("/ui-kit/");
  const search = page.locator("[data-kit-search]");
  const input = search.getByLabel("Seiten durchsuchen");
  const results = page.locator("[data-kit-search-results]");
  await expect(page.locator(".kit-island-navigation .kit-island")).toHaveCount(3);
  await expect(page.getByRole("navigation", { name: "Footer-Vorschau" }).getByRole("link", { name: "Datenschutz" })).toHaveAttribute("href", "../datenschutz/");
  await search.getByRole("button", { name: "Suchen" }).click();
  await expect(page.locator("[data-kit-search-status]")).toHaveText("Gib einen Suchbegriff ein.");
  await input.fill("anbieter");
  await expect(results.getByRole("link", { name: "Anbieter", exact: true })).toBeVisible();
  await expect(results.getByRole("link", { name: "MOVORA Score" })).toBeHidden();
  await input.fill("kein treffer");
  await expect(page.locator("[data-kit-search-status]")).toContainText("Keine passende Seite");
  await input.fill("über");
  await input.press("Enter");
  await expect(results.getByRole("link", { name: "Über MOVORA" })).toBeVisible();
  await results.getByRole("link", { name: "Über MOVORA" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ueber-uns\/$/);
});

test("translucent picture notes preserve contrast and have an accessible fallback", async ({ page }) => {
  await page.goto("/ui-kit/");
  const bubble = page.locator(".kit-picture-bubble").first();
  const style = await bubble.evaluate((element) => {
    const surface = getComputedStyle(element);
    const label = getComputedStyle(element.querySelector("small"));
    return { background: surface.backgroundColor, color: label.color, blur: surface.backdropFilter };
  });
  expect(style.blur).toContain("blur");
  const channels = style.background.match(/[\d.]+/g).map(Number);
  const foreground = style.color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const alpha = channels[3] ?? 1;
  const linear = (value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = (rgb) => 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
  const worstBackground = channels.slice(0, 3).map((channel) => channel * alpha);
  expect((luminance(worstBackground) + 0.05) / (luminance(foreground) + 0.05)).toBeGreaterThanOrEqual(4.5);
  await page.emulateMedia({ forcedColors: "active" });
  await expect(bubble).toHaveCSS("backdrop-filter", "none");
});
