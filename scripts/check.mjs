// Checks the exported site at three widths in both themes, in parallel, and saves screenshots to ./screenshots.
// Usage: npm run build && npm run check
// "npm run check desktop" or "npm run check phones" runs one half; both can run at the same time.
import { mkdir } from "node:fs/promises";
import { chromium, devices, firefox, webkit } from "playwright";
import { serve } from "./serve.mjs";

const sizes = [[360, 740], [768, 1024], [1440, 900]];
/** Checked for layout and car problems, without screenshots to review by eye. */
const inBetween = [[640, 900], [1024, 768], [1920, 1080]];
const part = process.argv[2];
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
  const road = car.parentElement.querySelector("path[data-road]");
  const half = (parseFloat(getComputedStyle(car.parentElement).getPropertyValue("--track")) * 1.34) / 2;
  const total = road.getTotalLength();
  for (let i = 0; i <= 500; i++) {
    const p = road.getPointAtLength((total * i) / 500);
    const [x, y] = [p.x + host.left, p.y + host.top + scrollY];
    const hit = near(x, y, half);
    if (hit) problems.add(`track touches "${hit.text}"`);
    if (x + half > innerWidth || x - half < 0) problems.add("track leaves the page");
  }

  // Nothing in the landscape may stand behind text. Shadows may brush past it.
  const land = document.querySelector("[data-scenery]");
  const objects = [...land.querySelectorAll("[data-object]:not([data-object=shadow])")];
  // Narrower screens show whatever fits between the text.
  const wanted = ["treeA", "roofA", ...(innerWidth >= 1440 ? ["cab", "tyre", "stand", "hull", "lamp"] : [])];
  for (const name of wanted) {
    if (!objects.some((object) => object.dataset.object === name)) problems.add(`no ${name} in the landscape`);
  }
  // The finish needs its grandstand on wide screens.
  const stand = objects.find((object) => object.dataset.object === "stand")?.getBBox();
  if (innerWidth >= 1440 && stand && stand.y + stand.height < document.body.offsetHeight - 700) problems.add("no grandstand at the finish");
  const page = land.getBoundingClientRect();
  const areas = objects.map((object) => ({ object, box: object.getBBox() }));
  if (innerWidth < 1024) {
    for (const { object, box } of areas) {
      if (box.x < 0 || box.x + box.width > innerWidth) problems.add(`${object.dataset.object} cut off by the edge`);
    }
  }
  for (const b of boxes) {
    for (let x = b.left; x <= b.right; x += 5) {
      for (const y of [b.top + 3, (b.top + b.bottom) / 2, b.bottom - 3]) {
        const point = new DOMPoint(x - page.left, y - page.top - scrollY);
        for (const { object, box } of areas) {
          if (point.x < box.x || point.x > box.x + box.width || point.y < box.y || point.y > box.y + box.height) continue;
          if (object.isPointInFill(point)) problems.add(`${object.dataset.object} behind "${b.text}"`);
        }
      }
    }
  }
  // Text colours against all five grounds (4.5:1 is the accessibility minimum).
  const probe = document.body.appendChild(document.createElement("i"));
  const light = (name) => {
    probe.style.cssText = `color: var(${name}); transition: none`;
    const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map((v) => (v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const ink of ["--ink", "--ink-soft", "--blue"]) {
    for (let i = 1; i <= 5; i++) {
      const [low, high] = [light(ink), light(`--ground-${i}`)].sort((a, b) => a - b);
      const ratio = (high + 0.05) / (low + 0.05);
      if (ratio < 4.5) problems.add(`${ink} on ground ${i} is only ${ratio.toFixed(2)}:1`);
    }
  }
  probe.remove();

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
  /** Percentage of the track covered, measured from where the car is drawn. */
  const distance = (page) =>
    page.evaluate(() => {
      const box = document.querySelector("[data-car]").getBoundingClientRect();
      const road = document.querySelector("path[data-road]");
      const origin = road.ownerSVGElement.getBoundingClientRect();
      const [x, y] = [(box.left + box.right) / 2 - origin.left, (box.top + box.bottom) / 2 - origin.top];
      const total = road.getTotalLength();
      let best = { gap: Infinity, part: 0 };
      for (let part = 0; part <= 2000; part++) {
        const p = road.getPointAtLength((total * part) / 2000);
        const gap = Math.hypot(p.x - x, p.y - y);
        if (gap < best.gap) best = { gap, part };
      }
      return best.gap > 3 ? NaN : best.part / 20;
    });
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
  // The car turns its wheels, leaves rubber behind, and brakes when the scrolling stops.
  const lively = await open();
  const seen = await lively.evaluate(async () => {
    const car = document.querySelector("[data-car]");
    const steer = new Set();
    let braked = false;
    for (let i = 0; i < 60; i++) {
      scrollBy({ top: 40, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(done));
      steer.add(Math.sign(parseFloat(car.style.getPropertyValue("--steer"))));
    }
    for (let i = 0; i < 25 && !braked; i++) {
      await new Promise((done) => setTimeout(done, 20));
      braked = car.hasAttribute("data-braking");
    }
    await new Promise((done) => setTimeout(done, 700));
    const marks = [...document.querySelectorAll("[data-mark]")].map((mark) => Number(mark.style.strokeDashoffset));
    return { left: steer.has(-1), right: steer.has(1), braked, released: !car.hasAttribute("data-braking"), drawn: marks.filter((m) => m === 0).length, waiting: marks.filter((m) => m === 1).length };
  });
  expect(seen.left && seen.right, "the front wheels do not turn both ways");
  expect(seen.braked && seen.released, `brakes: on ${seen.braked}, off again ${seen.released}`);
  expect(seen.drawn > 0 && seen.waiting > 0, `tyre marks: ${seen.drawn} drawn, ${seen.waiting} waiting`);

  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll("a, button")].filter((el) => !(el.ariaLabel || el.textContent.trim()) || (el.matches("a") && !el.getAttribute("href"))).length,
  );
  expect(unnamed === 0, `${unnamed} links or buttons without a name or target`);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("[data-car]")).pointerEvents === "none"), "car blocks clicks");

  // The lap at the finish line: a quick jump is a shortcut, a real trip is timed and remembered.
  const lap = await open();
  const drive = (seconds) =>
    lap.evaluate(async (pause) => {
      const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const max = document.documentElement.scrollHeight - innerHeight;
      scrollTo({ top: 0, behavior: "instant" });
      await frames();
      for (let i = 1; i <= 20; i++) {
        scrollTo({ top: (max * i) / 20, behavior: "instant" });
        await frames();
        if (i !== 8) continue;
        const now = performance.now.bind(performance);
        performance.now = () => now() + pause * 1000;
      }
      await frames();
      const panel = document.querySelector("[data-lap]");
      return { text: panel.innerText, state: panel.dataset.lap, best: Number(localStorage.getItem("best-lap")) };
    }, seconds);
  const quick = await drive(0);
  expect(quick.state === "done" && quick.text.includes("cut the track") && !quick.best, "a shortcut is not recognised");
  const real = await drive(20);
  expect(real.text.includes("longest in Projects") && real.best > 20000 && real.best < 28000, `wrong lap: ${real.text}`);
  const faster = await drive(10);
  expect(faster.text.includes("New personal best") && faster.best < real.best, "a faster lap is not a new best");
  const broken = await lap.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")).filter((h) => h !== "#" && !document.querySelector(h)));
  expect(broken.length === 0, `links to nowhere: ${broken}`);

  // Reduced motion: no movement for a small scroll, but the car is never left behind.
  const calm = await open({ reducedMotion: "reduce" });
  const after = async (top) => {
    await calm.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
    await calm.waitForTimeout(200);
    return distance(calm);
  };
  expect((await after(20)) === (await after(80)), "car moves continuously with reduced motion");
  expect(await calm.evaluate(() => !document.querySelector("[data-car]").matches("[data-braking], [data-flatout]")), "brakes or sparks with reduced motion");
  await toEnd(calm);
  expect((await distance(calm)) > 99.9, "car is left behind with reduced motion");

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

/** Real phone engines: Safari (WebKit), Chrome on Android and Firefox, with and without reduced motion. */
async function phone(name, engine, device, reducedMotion) {
  const problems = [];
  const own = await engine.launch(engine === chromium ? { channel: process.env.PW_CHANNEL ?? "chrome" } : {});
  const context = await own.newContext({ ...device, reducedMotion });
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  await page.goto(base, { waitUntil: "load", timeout: 15000 });
  await page.waitForSelector("[data-car]", { timeout: 5000 });
  for (let i = 0; i <= 10; i++) {
    const at = await page.evaluate(async (part) => {
      scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * part, behavior: "instant" });
      // Frames, not milliseconds: a busy computer draws late.
      for (let n = 0; n < 4; n++) await new Promise((done) => requestAnimationFrame(done));
      const box = document.querySelector("[data-car]").getBoundingClientRect();
      return { top: box.top, bottom: box.bottom, height: innerHeight, wide: document.documentElement.scrollWidth > innerWidth };
    }, i / 10);
    if (at.top < 40 || at.bottom > at.height) problems.push(`car off screen at ${i * 10}%`);
    if (at.wide) problems.push("page is too wide");
  }
  if (reducedMotion === "no-preference") {
    // Phones scroll before the script runs. The car must not be dragged along with the page in the meantime.
    const dragged = await page.evaluate(async () => {
      const top = () => document.querySelector("[data-car]").getBoundingClientRect().top;
      // Without a touch screen the browser itself drives the car, in step with the page.
      if (!document.querySelector("[data-scripted]")) return matchMedia("(pointer: coarse)").matches ? Infinity : 0;
      scrollTo({ top: 1000, behavior: "instant" });
      for (let n = 0; n < 4; n++) await new Promise((done) => requestAnimationFrame(done));
      const before = top();
      scrollTo({ top: 1060, behavior: "instant" });
      return Math.abs(top() - before);
    });
    if (dragged > 1) problems.push(`car shakes: dragged ${Math.round(dragged)}px by a 60px scroll`);
  }
  await own.close();
  failed ||= problems.length > 0;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}, motion ${reducedMotion}`, problems.join("\n     "));
}

/** Swipes through the page with a finger and watches the car on every drawn frame. */
async function swipe(reducedMotion) {
  const context = await browser.newContext({ ...devices["Pixel 7"], reducedMotion });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "load" });
  await page.waitForSelector("[data-car]");
  await page.evaluate(() => {
    window.seen = { frames: 0, lost: 0 };
    const look = () => {
      const box = document.querySelector("[data-car]").getBoundingClientRect();
      seen.frames++;
      if (box.bottom < 40 || box.top > innerHeight) seen.lost++;
      requestAnimationFrame(look);
    };
    look();
  });
  const touch = await context.newCDPSession(page);
  const send = (type, y) => touch.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 200, y }] : [] });
  for (let i = 0; i < 4; i++) {
    await send("touchStart", 650);
    for (let y = 630; y >= 170; y -= 20) await send("touchMove", y);
    await send("touchEnd");
    await page.waitForTimeout(250);
  }
  const { lost, frames, scrolled } = await page.evaluate(() => ({ ...seen, scrolled: scrollY }));
  await context.close();
  const problem = scrolled < 500 ? "swiping does not scroll" : lost ? `car lost in ${lost} of ${frames} frames` : "";
  failed ||= Boolean(problem);
  console.log(`${problem ? "FAIL" : "ok  "} swipe, motion ${reducedMotion}`, problem);
}

if (part !== "phones") {
  await Promise.all([
    behaviour(),
    ...sizes.flatMap((size) => ["day", "night"].map((theme) => check(size, theme))),
    ...inBetween.map((size) => check(size, "day")),
  ]);
}
// After the rest, so six more browsers don't start at the same time.
for (const motion of part === "desktop" ? [] : ["no-preference", "reduce"]) {
  await Promise.all([
    phone("iPhone Safari engine", webkit, devices["iPhone 15"], motion),
    phone("Android Chrome", chromium, devices["Pixel 7"], motion),
    phone("Firefox, phone size", firefox, { viewport: { width: 390, height: 800 } }, motion),
  ]);
}
if (part !== "desktop") await Promise.all([swipe("no-preference"), swipe("reduce")]);
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
