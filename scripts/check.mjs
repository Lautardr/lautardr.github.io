// Checks the exported site at three widths in both themes, in parallel, and saves screenshots to ./screenshots.
// Usage: npm run build && npm run check
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const sizes = [[360, 740], [768, 1024], [1440, 900]];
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
  await page.screenshot({ path: `screenshots/${name}-full.png`, fullPage: true });
  await context.close();
  failed ||= problems.length > 0;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}`, problems.join("\n     "));
}

await Promise.all(sizes.flatMap((size) => ["day", "night"].map((theme) => check(size, theme))));
await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
