import { expect, test } from "@playwright/test";

const widths = [375, 390, 768, 1024, 1200, 1440, 1920];

for (const colorScheme of ["dark", "light"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, reducedMotion: "reduce" });

    test("responsive page, readable labels and keyboard targets", async ({ page }) => {
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole("button", { name: colorScheme, exact: false })).toHaveAttribute("aria-pressed", "true");
      for (const width of [...widths, ...widths.map(w => Math.floor(w / 2))]) {
        await page.setViewportSize({ width, height: 900 });
        const result = await page.evaluate(() => {
          const heading = document.querySelector("h1")!;
          const clipped = [...document.querySelectorAll("body *")].some(element =>
            [...element.childNodes].some(node => {
              if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false;
              const text = document.createRange();
              text.selectNodeContents(node);
              const rect = text.getBoundingClientRect();
              return rect.left < -0.5 || rect.right > innerWidth + 0.5;
            })
          );
          const range = document.createRange();
          range.selectNodeContents(heading);
          const name = range.getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > innerWidth || clipped,
            fits: name.left >= 0 && name.right <= innerWidth && heading.clientHeight <= parseFloat(getComputedStyle(heading).lineHeight) + 1,
            small: [...document.querySelectorAll("a,button")].filter(el => el.getClientRects().length && el.getBoundingClientRect().height < 44).map(el => el.textContent),
            motion: document.getAnimations().length,
          };
        });
        expect(result, String(width)).toEqual({ overflow: false, fits: true, small: [], motion: 0 });
      }
    });

    test("Tab visits each visible action and Back to top reaches the beginning", async ({ page }) => {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");
        const actions = await page.locator("a:visible,button:visible").all();
        for (const action of actions) {
          await page.keyboard.press("Tab");
          await expect(action).toBeFocused();
          await expect(action).toHaveCSS("outline-style", "solid");
        }
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(/#top$/);
        expect(await page.evaluate(() => scrollY)).toBe(0);
      }
    });

    test("all content and real destinations survive without JS", async ({ browser }) => {
      const page = await browser.newPage({ javaScriptEnabled: false, colorScheme });
      await page.goto("/");
      await expect(page.locator(".choice")).toBeHidden();
      await expect(page.getByText("Built with Brian Garcia.")).toBeVisible();
      await expect(page.getByText(/accuracy on its 344 most confident picks/)).toBeVisible();
      await expect(page.getByText(/Read the write-up/)).toHaveCount(0);
      await expect(page.locator("main article")).toHaveCount(4);
      const hrefs = await page.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href")!));
      const github = "https://github.com/NOTSMKAMAL";
      expect(hrefs.filter(url => /^(https:|mailto:)/.test(url)).sort()).toEqual([
        "mailto:smkamal1005@gmail.com", "mailto:smkamal1005@gmail.com",
        "https://linkedin.com/in/kamalsm", github, github + "/RxStock", github + "/FRIDGY-APP",
        github + "/AI-Soccer-Outcome-Predictor", github + "/Nearest-Neighbor-Feature-Selection",
        "https://ai-soccer-outcome-predictor.vercel.app",
      ].sort());
      for (const href of hrefs.filter(url => url.startsWith("#"))) await expect(page.locator(href)).toHaveCount(1);
      const assets = hrefs.filter(url => url.startsWith("/"));
      expect(assets).toContain("/Asim-Kamal-Resume-SWE.pdf");
      expect(assets.filter(url => url.endsWith(".webp"))).toHaveLength(7);
      for (const url of assets) expect((await page.request.get(url)).ok(), url).toBeTruthy();
      await page.close();
    });
  });
}

test("keyboard switch persists, repeated selections are harmless", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const dark = page.getByRole("button", { name: "Dark" });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dark).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await page.reload();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Light" }).click();
  await expect(dark).toHaveAttribute("aria-pressed", "false");
});

test("motion plays once and inactive fonts wait for intent", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 780 });
  const fonts = new Set<string>();
  page.on("request", request => {
    if (request.resourceType() === "font") fonts.add(request.url().split("/").pop()!);
  });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-opening");
  expect(fonts.has("ebgaramond.woff2")).toBeTruthy();
  expect(fonts.has("tektur.woff2")).toBeFalsy();
  await page.getByRole("button", { name: "Dark" }).focus();
  await expect.poll(() => fonts.has("tektur.woff2")).toBeTruthy();
  const diagram = page.locator(".architecture");
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram).toHaveClass(/play/);
  const delays = await diagram.locator(".steps .lit").evaluateAll(
    labels => labels.map(label => getComputedStyle(label).animationDelay)
  );
  expect(delays).toEqual(["0.6s", "0.9s", "1.2s"]);
  await expect(diagram).not.toHaveClass(/play/);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator("footer")).toHaveClass(/play/);
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram).toBeInViewport();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(diagram).not.toHaveClass(/play/);
});
