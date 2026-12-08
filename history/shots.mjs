// Screenshots of the page for the pull request and for review: a step of a case at 1920 × 1080, 1280 × 720 and
// 375 px wide, in light and dark. Usage: node history/shots.mjs [out folder] [step] [case] [lang]
// Defaults: history/screenshots, recommend, bundid, en. A full-page shot at 375 px, the view itself elsewhere.
import path from "node:path";
import { mkdirSync } from "node:fs";
import { APP_ROOT, launchBrowser, serveStatic } from "../tests/lib/harness.mjs";

const [out = path.join(APP_ROOT, "history", "screenshots"), step = "recommend", id = "bundid", lang = "en"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const server = await serveStatic(APP_ROOT, 8790 + Math.floor(Math.random() * 100));
const browser = await launchBrowser();
const SIZES = [["1920x1080", 1920, 1080], ["1280x720", 1280, 720], ["375", 375, 812]];
for (const theme of ["light", "dark"]) {
  for (const [name, width, height] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: theme });
    await ctx.addInitScript((th) => { try { localStorage.setItem("vc-theme", th); } catch { /* none */ } }, theme);
    const page = await ctx.newPage();
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await page.goto(`${server.base}?case=${id}&step=${step}&lang=${lang}&guide=0`);
    await page.waitForFunction(() => document.getElementById("boot")?.dataset.state === "done" || !document.getElementById("boot"), null, { timeout: 30000 });
    await page.evaluate(() => document.querySelectorAll("dialog[open]").forEach((d) => d.close()));
    await page.waitForTimeout(400);
    // Recommend opens once the person confirms the review: the bar's button, as a presenter would.
    const at = ["understand", "research", "score", "review", "recommend"].indexOf(step);
    for (let i = 0; i < 3 && (await page.evaluate(() => window.sovereignty.S.step)) < at; i++) { await page.click("#turn-primary"); await page.waitForTimeout(500); }
    const file = path.join(out, `${step}-${name}-${theme}.png`);
    await page.screenshot({ path: file, fullPage: width < 600 });
    console.log(file);
    await ctx.close();
  }
}
await browser.close();
await server.close();
