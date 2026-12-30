import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";

test("a private GPS-tagged portrait produces only three metadata-free WebPs", async ({}, info) => {
  const cwd = info.outputPath("portrait");
  mkdirSync(join(cwd, "assets"), { recursive: true });
  mkdirSync(join(cwd, "docs/design/handoff/images"), { recursive: true });
  const source = join(cwd, "assets/photo.jpg");
  await sharp({ create: { width: 720, height: 900, channels: 3, background: "gray" } })
    .withExif({ IFD3: {
      GPSLatitudeRef: "N", GPSLatitude: "1/1 2/1 3/1",
      GPSLongitudeRef: "E", GPSLongitude: "4/1 5/1 6/1",
    } }).jpeg().toFile(source);
  // EXIF GPSInfo directory pointer, TIFF tag 0x8825 in either byte order.
  expect((await sharp(source).metadata()).exif?.toString("hex")).toMatch(/25880400|88250004/);
  execFileSync(process.execPath, [resolve("scripts/images.mjs")], { cwd });
  const files = readdirSync(join(cwd, "public")).sort();
  expect(files).toEqual(["photo-1x.webp", "photo-2x.webp", "photo-3x.webp", "projects"]);
  for (const file of files.slice(0, 3)) {
    const image = await sharp(join(cwd, "public", file)).metadata();
    expect(image.format).toBe("webp");
    expect([image.exif, image.xmp, image.iptc, image.icc]).toEqual(Array(4).fill(undefined));
  }
});

test("a pointer near the bottom stays inside every lifted target", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const selector of [".email", ".outputs .node", ".steps > span", ".checks", "footer a"]) {
    await page.mouse.move(0, 0);
    const target = page.locator(selector).first();
    const { x, y } = await target.evaluate(el => {
      el.scrollIntoView({ block: "center" });
      const rect = el.getBoundingClientRect();
      let count = 0;
      el.addEventListener("mouseenter", () => el.setAttribute("data-enters", String(++count)));
      return { x: rect.left + rect.width / 2, y: rect.bottom - 1 };
    });
    await page.mouse.move(x, y);
    await page.waitForTimeout(1500);
    expect.soft(await target.getAttribute("data-enters"), selector).toBe("1");
    expect.soft(await target.evaluate(el => el.matches(":hover")), selector).toBe(true);
    expect.soft(await target.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).f), selector).toBe(-3);
  }
});

test("custom hover effects do not add underlines", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/");
  for (const selector of [".email", "nav a", ".switch button"]) {
    const target = page.locator(selector).first();
    await target.hover();
    expect.soft(await target.evaluate(el => getComputedStyle(el).textDecorationLine), selector).toBe("none");
  }
});

test("touch taps leave no hover underline or image outline", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => document.addEventListener("click", e => e.preventDefault()));
  for (const selector of [".email", "nav a", ".switch button", ".matches a"]) {
    const target = page.locator(selector).first();
    await target.tap();
    const style = await target.evaluate(el => {
      const css = getComputedStyle(el);
      return el.classList.contains("screenshot") ? css.outlineStyle : css.textDecorationLine;
    });
    expect.soft(style, selector).toBe("none");
  }
  await page.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(colorScheme + " desktop diagram text clears both edges", async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1200, 1280, 1359, 1360, 1366, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const measurements = await page.locator(".node:visible").evaluateAll(nodes => nodes.flatMap(node => {
        const box = node.getBoundingClientRect();
        return [...node.querySelectorAll(":scope > strong, :scope > span")].map(label => {
          const range = document.createRange();
          range.selectNodeContents(label);
          const rect = range.getBoundingClientRect();
          return { inset: Math.min(rect.left - box.left, box.right - rect.right), size: parseFloat(getComputedStyle(label).fontSize) };
        });
      }));
      expect.soft(Math.min(...measurements.map(m => m.inset)), String(width)).toBeGreaterThanOrEqual(8);
      expect(Math.min(...measurements.map(m => m.size))).toBeGreaterThanOrEqual(13);
    }
  });
}

test("light Fridgy and RxStock share the same title inset", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1200, 1440, 1707, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const [rx, fridge] = await page.locator(".rxstock, .fridgy").evaluateAll(items =>
      items.map(el => el.querySelector("h2")!.getBoundingClientRect().top - el.querySelector(".strip")!.getBoundingClientRect().bottom));
    expect.soft(fridge, String(width)).toBeCloseTo(rx, 1);
  }
});
