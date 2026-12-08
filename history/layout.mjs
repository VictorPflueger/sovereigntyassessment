// Gate oracle for the Vici 2.0 rebuild (3.0.0): the screen as Vici's layout guideline sets it.
//   Every one of the eighteen cases, walked step by step with the bar's button, at 1280 × 720 (a projector)
//   and 1024 × 768, in light and dark:
//   - the band keeps one row; the page neither scrolls nor runs wider than the window;
//   - the claim takes two lines at most at 1280 px, three at 1024 px, and its mark is in its words;
//   - the decision bar and the byline are in view, and the exhibits end above the bar (they scroll inside
//     the body, as Vici's own starters do);
//   - at Recommend, at 1280 × 720, every option, doing nothing included, stands in full inside its exhibit.
//   Then, on BundID: at 320 px the page reflows on all five steps (nothing wider than the window, no column
//   squeezed to a letter a line), every control the keyboard
//   reaches shows a visible focus ring, and with reduced motion nothing animates longer than 10 ms
//   (Vici's spinner only slows to 2.4 s, by Vici's own rule).
// Control: the same probe on a page whose options are made taller must report options cut.
// Prints LAYOUT OK. Usage: node history/layout.mjs [case…]
import { APP_ROOT, launchBrowser, serveStatic, NETWORK_NOISE } from "../tests/lib/harness.mjs";
import { loadData } from "../tests/lib/play.mjs";

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const CASES = Object.keys(loadData().SA_RUNS).filter((id) => !only.length || only.includes(id));

/** Runs in the page: the layout's problems as they stand. */
const probe = ([maxLines, options]) => {
  const out = [];
  const root = document.documentElement;
  if (root.scrollWidth > innerWidth + 1) out.push(`the page is ${root.scrollWidth} px wide`);
  if (root.scrollHeight > innerHeight + 1) out.push(`the page scrolls to ${root.scrollHeight} px`);
  const mids = [".vc-header__brand", "#mode-tag", "#steps", ".vc-header__actions"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return (r.top + r.bottom) / 2; });
  if (Math.max(...mids) - Math.min(...mids) > 16) out.push("the band runs to a second row");
  const claim = document.querySelector("#claim");
  const lines = Math.round(claim.getBoundingClientRect().height / parseFloat(getComputedStyle(claim).lineHeight));
  if (lines > maxLines) out.push(`the claim takes ${lines} lines ("${claim.innerText.trim().slice(0, 80)}")`);
  const mark = claim.querySelector("mark");
  if (mark && !claim.innerText.includes(mark.innerText)) out.push("the claim's mark is not in its words");
  const bar = document.querySelector("#turn").getBoundingClientRect();
  const foot = document.querySelector(".vc-screen__foot").getBoundingClientRect();
  if (bar.top < 0 || bar.bottom > innerHeight + 1) out.push("the decision bar is out of view");
  if (foot.bottom > innerHeight + 1) out.push("the byline is out of view");
  const body = document.querySelector(".vc-screen__body").getBoundingClientRect();
  if (body.bottom > bar.top + 1) out.push("the exhibits run under the bar");
  if (options) {
    const stage = document.querySelector("#stage").getBoundingClientRect();
    const opts = [...document.querySelectorAll("#stage-body .levers > .lever, #stage-body .q-list > .question")].filter((e) => !e.closest(".q-minor"));
    const cut = opts.filter((o) => { const r = o.getBoundingClientRect(); return r.bottom > Math.min(stage.bottom, bar.top) + 0.5 || r.top < stage.top - 0.5; });
    if (!opts.length) out.push("no options at Recommend");
    if (cut.length) out.push(`${cut.length} of ${opts.length} options not in full in their exhibit`);
  }
  return out;
};

const server = await serveStatic(APP_ROOT, 8300 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();
async function openApp({ width = 1280, height = 720, dark = false, query = "", reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: dark ? "dark" : "light", reducedMotion });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
  await context.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked */ } }, dark ? "dark" : "light");
  const p = await context.newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e.message || e)));
  p.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) p.errors.push(m.text()); });
  await p.goto(`${server.base}?guide=0${query}`);
  await p.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await p.waitForTimeout(300);
  return p;
}
const step = (p) => p.evaluate(() => window.sovereignty.S.view.steps[window.sovereignty.S.step]);

// Control: taller options must be caught.
{
  const p = await openApp({ query: "&step=review" });
  for (let i = 0; i < 2; i++) { await p.click("#turn-primary"); await p.waitForTimeout(300); }
  await p.evaluate(() => document.querySelectorAll("#stage-body .lever, #stage-body .question").forEach((o) => { o.style.minHeight = "40rem"; }));
  const found = await p.evaluate(probe, [2, true]);
  await p.context().close();
  if (!found.some((x) => /options not in full/.test(x))) { console.log(`FAIL  control: taller options were not caught (${found.join("; ")})`); process.exit(1); }
  console.log("PASS  control: taller options are caught");
}

const problems = [];
let screens = 0;
for (const [width, height] of [[1280, 720], [1024, 768]]) {
  for (const dark of [false, true]) {
    for (const id of CASES) {
      const at = `${width}×${height} ${dark ? "dark" : "light"}, ${id}`;
      const p = await openApp({ width, height, dark, query: `&case=${id}` });
      for (let guard = 0; guard < 12; guard++) {
        const s = await step(p);
        const recommend = s.id === "recommend" && s.waits && s.turn?.act === "approve";
        screens += 1;
        for (const x of await p.evaluate(probe, [width >= 1280 ? 2 : 3, recommend && width === 1280])) problems.push(`${at}, ${s.id}${s.waits ? ` (${s.turn?.act})` : ""}: ${x}`);
        const act = await p.evaluate(() => (document.getElementById("turn-primary").hidden ? null : document.getElementById("turn-primary").dataset.act));
        if (!act || act === "replay") break;
        await p.click("#turn-primary");
        await p.waitForTimeout(250);
      }
      if (p.errors.length) problems.push(`${at}: page errors ${p.errors.join(" | ")}`);
      await p.context().close();
    }
  }
}

// Reflow at 320 px, the focus ring, reduced motion: BundID.
{
  const p = await openApp({ width: 320, height: 640 });
  for (const s of ["understand", "research", "score", "review", "recommend"]) {
    // Recommend opens once the person confirms the review, at the bar.
    if (s === "recommend") {
      for (let i = 0; i < 3 && (await p.evaluate(() => window.sovereignty.S.step)) !== 4; i++) { await p.click("#turn-primary"); await p.waitForTimeout(400); }
      if ((await p.evaluate(() => window.sovereignty.S.step)) !== 4) problems.push("320 px: the bar did not lead to Recommend");
    }
    else await p.evaluate((x) => window.sovereignty.go(window.sovereignty.S.view.steps.findIndex((st) => st.id === x)), s);
    await p.waitForTimeout(300);
    // A column squeezed to a letter a line: text in a box narrower than 30 px and taller than 100 px.
    const crushed = await p.evaluate(() => [...document.querySelectorAll("main *")].filter((el) => { const r = el.getBoundingClientRect(); return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 3) && r.width > 0 && r.width < 30 && r.height > 100; }).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`).slice(0, 4));
    if (crushed.length) problems.push(`320 px, ${s}: text squeezed into a column a letter wide (${crushed.join(", ")})`);
    const wide = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, els: [...document.querySelectorAll("body *")].filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !el.closest("dialog:not([open]), [popover]:not(:popover-open), .vc-table-wrap, .vc-stepper, .vc-visually-hidden"); }).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`).slice(0, 4) }));
    screens += 1;
    if (wide.page > 321 || wide.els.length) problems.push(`320 px, ${s}: wider than the window (${wide.page} px; ${wide.els.join(", ")})`);
  }
  await p.context().close();
}
{
  const p = await openApp({});
  const rings = [];
  for (let i = 0; i < 24; i++) {
    await p.keyboard.press("Tab");
    rings.push(await p.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) || /\d/.test(cs.boxShadow.replace("none", ""));
      return { what: (el.id || el.className || el.tagName).toString().slice(0, 30), ring };
    }));
  }
  const reached = rings.filter(Boolean);
  const bare = reached.filter((r) => !r.ring);
  screens += 1;
  if (reached.length < 12) problems.push(`keyboard: only ${reached.length} controls reached in 24 tabs`);
  if (bare.length) problems.push(`keyboard: no visible focus ring on ${bare.map((r) => r.what).join(", ")}`);
  console.log(`PASS  checked the focus ring on ${reached.length} controls reached by Tab`);
  await p.context().close();
}
{
  const p = await openApp({ reducedMotion: "reduce" });
  await p.click("#turn-primary");
  await p.waitForTimeout(200);
  // Vici's own reduced-motion rule slows its spinner to 2.4 s rather than stopping it, so a wait never looks
  // frozen (vici.css, prefers-reduced-motion). That one is Vici's choice and is left out; everything else must stop.
  const moving = await p.evaluate(() => [...document.querySelectorAll("*")].filter((el) => {
    const cs = getComputedStyle(el);
    if (el.matches(".vc-spinner")) return parseFloat(cs.animationDuration) < 2;
    const long = (v) => v.split(",").some((x) => parseFloat(x) * (/ms/.test(x) ? 1 : 1000) > 10);
    return (cs.animationName !== "none" && long(cs.animationDuration)) || long(cs.transitionDuration);
  }).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`).slice(0, 6));
  screens += 1;
  if (moving.length) problems.push(`reduced motion: still animated: ${moving.join(", ")}`);
  await p.context().close();
}

await browser.close();
await server.close();
const unique = [...new Set(problems)];
for (const x of unique.slice(0, 80)) console.log(`FAIL  ${x}`);
if (unique.length > 80) console.log(`… and ${unique.length - 80} more`);
console.log(`\n${screens} screens: ${CASES.length} cases on the bar's path at 1280 × 720 and 1024 × 768, light and dark; 320 px reflow; focus; reduced motion: ${unique.length} problem(s).`);
if (unique.length) process.exit(1);
console.log("LAYOUT OK");
