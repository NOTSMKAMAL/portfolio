import { expect, test, type CDPSession } from "@playwright/test";

async function renderedFaces(cdp: CDPSession, selector: string) {
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  return fonts.map(font => font.isCustomFont ? font.familyName : "fallback");
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test("touch loads real fonts on 4G and swaps without hover", async ({ page }) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false, latency: 60, downloadThroughput: 9_000_000 / 8, uploadThroughput: 9_000_000 / 8,
      });
      await page.goto("/");
      const shift = await page.evaluate(async () => {
        await document.fonts.ready;
        return new Promise<number>(resolve => {
          const observer = new PerformanceObserver(entries => {
            observer.disconnect();
            resolve(entries.getEntries().reduce((sum, item) => sum + (item as PerformanceEntry & { value: number }).value, 0));
          });
          observer.observe({ type: "layout-shift", buffered: true });
          setTimeout(() => { observer.disconnect(); resolve(0); }, 300);
        });
      });
      expect(shift).toBeLessThan(.02);
      const other = colorScheme === "light" ? "dark" : "light";
      for (const edition of [colorScheme, other]) {
        if (edition === other) await page.getByRole("button", { name: other }).tap();
        await expect(page.getByRole("button", { name: edition })).toHaveAttribute("aria-pressed", "true");
        const names = edition === "light" ? ["EB Garamond", "EB Garamond", "Archivo SemiBold"] : ["Tektur", "Chakra Petch", "Chakra Petch"];
        for (const [i, selector] of ["h1", ".intro p", ".email"].entries()) {
          await expect.poll(() => renderedFaces(cdp, selector)).toEqual([names[i]]);
        }
      }
    });

    test("uncapped layout and image geometry", async ({ page }) => {
      await page.goto("/");
      for (const width of [375, 390, 768, 1024, 1200, 1440, 1707, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const stats = await page.evaluate(() => {
          const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
          const first = box(".matches a");
          return {
            root: parseFloat(getComputedStyle(document.documentElement).fontSize),
            margin: box("body").x,
            ratio: first.width / first.height,
            gap: box(".matches a:last-child").left - first.right,
            extra: document.documentElement.scrollWidth - innerWidth,
            phoneInset: box(".phones").top - box(".fridgy .row").top,
            switchGap: box(".switch").left - box(".mast").right,
            profileGap: box(".profile").bottom - box(".profiles").bottom,
            missing: [...document.querySelectorAll(".screenshot")].filter(a => {
              const bounds = a.getBoundingClientRect();
              const img = a.querySelector("img")!.getBoundingClientRect();
              return img.width < bounds.width - 1 || img.height < bounds.height - 1;
            }).length,
          };
        });
        const root = Math.max(16, Math.min(22.4, 16 + (width - 1440) * .006));
        expect(stats.extra).toBe(0);
        expect(stats.missing).toBe(0);
        expect(stats.root).toBeCloseTo(root, 1);
        if (width >= 768) {
          expect(stats.ratio).toBeCloseTo(16 / 9, 2);
          expect(stats.gap).toBeCloseTo(root * .875, 1);
        }
        if (width >= 1200) {
          expect(stats.margin).toBeCloseTo(colorScheme === "light" ? Math.min(56, .026 * width) : 1.5 * root, 1);
          if (colorScheme === "dark") expect(stats.phoneInset / root).toBeLessThan(1.6);
        }
        if (width >= 1024) {
          if (colorScheme === "light") expect(stats.switchGap).toBeGreaterThanOrEqual(16);
          else expect(stats.profileGap).toBe(0);
        } else if (colorScheme === "dark") {
          await expect(page.locator(".entry em").first()).toHaveCSS("color", "rgb(185, 181, 162)");
          await expect(page.locator("dd").first()).toHaveCSS("color", "rgb(235, 230, 207)");
          await expect(page.locator("dl")).toHaveCSS("gap", "20px");
          await expect(page.locator("footer a")).toHaveCSS("font-weight", "700");
        }
      }
    });
  });
}

test("switch remembers the last activation before React starts", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  let start!: () => void;
  const ready = new Promise<void>(resolve => { start = resolve; });
  await page.route("**/_next/**/*.js*", async route => {
    await ready;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  try {
    await page.getByRole("button", { name: "Light" }).click();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Dark" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-pending-edition", "dark");
  } finally {
    start();
  }
  await expect(page.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).not.toHaveAttribute("data-pending-edition");
});

test("latest tap cancels a pending font change, blocked fonts time out", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.route("**/fonts/tektur.woff2", async route => {
    await new Promise(resolve => setTimeout(resolve, 2500));
    await route.abort();
  });
  await page.goto("/");
  const dark = page.getByRole("button", { name: "Dark" });
  await dark.click();
  await expect(page.locator("html")).toHaveAttribute("data-edition", "light", { timeout: 200 });
  await page.getByRole("button", { name: "Light" }).click();
  await page.waitForTimeout(900);
  await expect(page.locator("html")).toHaveAttribute("data-edition", "light");
  await dark.click();
  await expect(dark).toHaveAttribute("aria-pressed", "true", { timeout: 1200 });
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`hover, focus and scroll motion with ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-opening");
    const moving = reducedMotion === "no-preference";
    await page.locator(".mast").hover();
    const pulseCount = await page.locator(".mast .rings").evaluate(el => el.getAnimations({ subtree: true }).length);
    expect(pulseCount).toBe(moving ? 7 : 0);
    const inactive = page.getByRole("button", { name: "Light" });
    await inactive.hover();
    await expect.poll(() => inactive.evaluate(el => getComputedStyle(el, "::before").opacity)).toBe("0.12");
    for (const [selector, target, scale, x, y] of [
      [".email", ".email", 1, 0, -3], ["nav a", "nav a span", 1, 6, 0],
      [".matches a", ".matches img", 1.04, 0, 0], [".orders .node", ".orders .node", 1, 0, -3],
      ["footer a", "footer a", 1, 0, -3],
    ] as const) {
      const action = page.locator(selector).first();
      await action.hover();
      const transform = () => page.locator(target).first().evaluate(el => {
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return [m.a, m.e, m.f];
      });
      await expect.poll(transform).toEqual(moving ? [scale, x, y] : [1, 0, 0]);
      if (!moving) expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    }
    await page.mouse.move(0, 0);
    await page.keyboard.press("Tab");
    await page.locator(".email").focus();
    await expect(page.locator(".email")).toHaveCSS("transform", moving ? "matrix(1, 0, 0, 1, 0, -3)" : "none");
  });
}
