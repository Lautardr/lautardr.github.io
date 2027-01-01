// Checks the exported site at three widths in both themes, in parallel, and saves screenshots to ./screenshots.
// Usage: npm run build && npm run check
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const sizes = [[360, 740], [768, 1024], [1440, 900]];
/** Checked for layout and car problems, without screenshots to review by eye. */
const inBetween = [[640, 900], [1024, 768], [1920, 1080]];
const server = await serve(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
await mkdir("screenshots", { recursive: true });
let failed = false;

async function check([width, height], theme) {
  const name = `${width}-${theme}`;
  const problems = [];
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme === "night" ? "dark" : "light",
  });
  const page = await context.newPage();
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) problems.push(`page is ${overflow}px too wide`);

  await page.screenshot({ path: `screenshots/${name}-top.png` });
  problems.push(...(await page.evaluate(followCar)));
  for (const part of [0.2, 0.45, 0.72, 1]) {
    await page.evaluate((p) => {
      scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * p, behavior: "instant" });
    }, part);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/${name}-${part * 100}.png` });
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: `screenshots/${name}-full.png`, fullPage: true });
  await context.close();
  failed ||= problems.length > 0;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}`, problems.join("\n     "));
}

/** Runs in the page: scrolls from top to bottom and compares the car and track with all text and links. */
async function followCar() {
  const problems = new Set();
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const car = document.querySelector("[data-car]");
  if (!car) return ["no car on the page"];
  const boxes = [];
  const walker = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent.trim();
    if (!text) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    for (const r of range.getClientRects()) {
      if (r.width > 1) boxes.push({ text, left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY });
    }
  }
  /** First text closer than `radius` to a point of the page. */
  const near = (x, y, radius) =>
    boxes.find((b) => Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)) < radius);

  const host = document.querySelector("main").getBoundingClientRect();
  const road = car.parentElement.querySelector("svg path[pathLength]");
  const half = (parseFloat(getComputedStyle(car.parentElement).getPropertyValue("--track")) * 1.34) / 2;
  const total = road.getTotalLength();
  for (let i = 0; i <= 500; i++) {
    const p = road.getPointAtLength((total * i) / 500);
    const [x, y] = [p.x + host.left, p.y + host.top + scrollY];
    const hit = near(x, y, half);
    if (hit) problems.add(`track touches "${hit.text}"`);
    if (x + half > innerWidth || x - half < 0) problems.add("track leaves the page");
  }

  const max = document.documentElement.scrollHeight - innerHeight;
  let previous = -1;
  for (let i = 0; i <= 60; i++) {
    scrollTo({ top: (max * i) / 60, behavior: "instant" });
    await frame();
    const r = car.getBoundingClientRect();
    if (r.top < 50 || r.bottom > innerHeight) problems.add(`car off screen at ${Math.round((i / 60) * 100)}%`);
    const distance = parseFloat(getComputedStyle(car).offsetDistance);
    // The car is a row of discs along its heading, from tail to nose.
    const along = (total * distance) / 100;
    const [back, front] = [road.getPointAtLength(along - 2), road.getPointAtLength(along + 2)];
    const angle = Math.atan2(front.y - back.y, front.x - back.x);
    for (let k = -4; k <= 4; k++) {
      const reach = (k / 4) * (car.offsetWidth - car.offsetHeight) * 0.5;
      const x = (r.left + r.right) / 2 + Math.cos(angle) * reach;
      const y = (r.top + r.bottom) / 2 + scrollY + Math.sin(angle) * reach;
      const hit = near(x, y, car.offsetHeight / 2);
      if (hit) problems.add(`car covers "${hit.text}"`);
    }
    if (distance <= previous) problems.add(`car stuck or reversing at ${Math.round((i / 60) * 100)}%`);
    previous = distance;
  }
  if (previous < 99.9) problems.add(`car stops at ${previous}%`);
  return [...problems];
}

/** Theme memory, reduced motion, the JavaScript fallback and keyboard use. */
async function behaviour() {
  const problems = [];
  const expect = (ok, message) => ok || problems.push(message);
  const open = async (options = {}, setup) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light", ...options });
    if (setup) await context.addInitScript(setup);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: "networkidle" });
    return page;
  };
  const distance = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("[data-car]")).offsetDistance));
  const toEnd = (page) =>
    page.evaluate(async () => {
      scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 200));
    });

  const page = await open();
  const toggle = page.getByRole("switch");
  await toggle.focus();
  await page.keyboard.press("Space");
  expect((await toggle.getAttribute("aria-checked")) === "true", "Space does not switch the theme");
  // The saved theme must be set before the body exists, otherwise it would flash.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      window.themeAtBody = document.documentElement.dataset.theme;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.evaluate(() => window.themeAtBody)) === "night", "theme is not set before the page appears");
  expect((await toggle.getAttribute("aria-checked")) === "true", "theme is not remembered");

  await page.keyboard.press("Tab");
  expect((await page.evaluate(() => document.activeElement.getAttribute("href"))) === "#main", "skip link is not first");
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll("a, button")].filter((el) => !(el.ariaLabel || el.textContent.trim()) || (el.matches("a") && !el.getAttribute("href"))).length,
  );
  expect(unnamed === 0, `${unnamed} links or buttons without a name or target`);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("[data-car]")).pointerEvents === "none"), "car blocks clicks");

  const calm = await open({ reducedMotion: "reduce" });
  await toEnd(calm);
  expect((await distance(calm)) === 0, "car moves with reduced motion");

  // Pretend scroll-driven animations don't exist.
  const old = await open({}, () => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => !String(args[0]).includes("animation-timeline") && supports(...args);
    addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "[data-car], [data-car] * , path[pathLength='1'] { animation: none !important }";
      document.head.append(style);
    });
  });
  const before = await distance(old);
  await toEnd(old);
  expect(before === 0 && (await distance(old)) > 99.9, "JavaScript fallback does not drive the car");

  failed ||= problems.length > 0;
  console.log(`${problems.length ? "FAIL" : "ok  "} behaviour`, problems.join("\n     "));
}

await Promise.all([
  behaviour(),
  ...sizes.flatMap((size) => ["day", "night"].map((theme) => check(size, theme))),
  ...inBetween.map((size) => check(size, "day")),
]);
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
