// Draws the picture shown when the site is shared (src/app/opengraph-image.png) from the real page.
// Usage: npm run build && npm run preview-image, then build again.
import { chromium } from "playwright";
import { serve } from "./serve.mjs";

const server = await serve(0);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light" });
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: "networkidle" });
await page.addStyleTag({
  content: `
    header, #main [class*="hint"], [class*="lights"], section a { display: none !important }
    #main { padding-inline: 4rem; margin-top: 3rem }
    h1 + p { font-size: 2.1rem !important; line-height: 1.35 !important; max-width: 34rem !important }
    [data-car] { animation: none !important; offset-distance: 5% !important; width: 130px !important }
    path[pathLength="1"] { animation: none !important; stroke-dashoffset: 0.95 !important }
  `,
});
// Time for the track to be measured again and fade in.
await page.waitForTimeout(1000);
await page.screenshot({ path: "src/app/opengraph-image.png" });
await browser.close();
server.close();
