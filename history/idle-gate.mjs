// Gate oracle for the Vici 2.0 rebuild (3.0.0): nothing moves on by itself. Each state the presenter can leave
// the page in is opened in its own browser page and left alone for 30 s (IDLE_MS): the guide open on start,
// the five steps of BundID, Your review just confirmed, Recommend with the action waiting and with the memo
// waiting, the end, and a second case. Before and after, it reads the step, the claim, the open dialogs and
// the bar's words; any change fails the gate, and so does a Play control or a countdown. The states wait side
// by side. A live run that does not follow the agent by itself is proved in tests/live.mjs (protocol).
// Control: a page whose script presses the bar's button after 5 s must be caught, or the oracle fails.
// Prints IDLE GATE OK. Usage: node history/idle-gate.mjs
import { APP_ROOT, launchBrowser, serveStatic, NETWORK_NOISE } from "../tests/lib/harness.mjs";

const IDLE_MS = Number(process.env.IDLE_MS || 30000);
const server = await serveStatic(APP_ROOT, 8900 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();

async function openApp(query) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
  const p = await context.newPage();
  p.errors = [];
  p.on("pageerror", (e) => p.errors.push(String(e.message || e)));
  p.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) p.errors.push(m.text()); });
  await p.goto(`${server.base}${query}`);
  await p.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await p.waitForTimeout(400);
  return p;
}
const read = (p) => p.evaluate(() => ({
  step: document.querySelector('#steps [aria-current="step"]')?.closest(".vc-step")?.dataset.step,
  claim: document.querySelector("#claim")?.innerText.trim(),
  dialog: [...document.querySelectorAll("dialog[open]")].map((d) => d.id).join(","),
  bar: document.querySelector("#turn")?.innerText.replace(/\s+/g, " ").trim(),
  play: !!document.querySelector("#play, [data-play]") || [...document.querySelectorAll("button")].some((b) => /^(play|pause|resume|abspielen|pausieren)$/i.test(b.innerText.trim())),
  countdown: /\bin \d+ ?s\b|next in|weiter in \d/i.test(document.body.innerText)
}));
const press = async (p) => { await p.click("#turn-primary"); await p.waitForTimeout(400); };
const STATES = [
  ["the guide open on start", "?lang=en", null],
  ...["understand", "research", "score", "review"].map((id, i) => [`BundID step ${i + 1}, ${id}`, `?guide=0&step=${id}`, null]),
  ["Your review, just confirmed", "?guide=0&step=review", press],
  ["Recommend, the action waiting", "?guide=0&step=review", async (p) => { await press(p); await press(p); }],
  ["Recommend, the memo waiting", "?guide=0&step=review", async (p) => { await press(p); await press(p); await press(p); }],
  ["the end, the memo approved", "?guide=0&step=review", async (p) => { await press(p); await press(p); await press(p); await press(p); }],
  ["FIT-Connect, Score", "?guide=0&case=fit-connect&step=score", null],
  ["the German page, Understand", "?guide=0&lang=de", null]
];

async function hold(name, query, prepare, sabotage = false) {
  const p = await openApp(query);
  if (prepare) await prepare(p);
  if (sabotage) await p.evaluate(() => setTimeout(() => document.querySelector("#turn-primary")?.click(), 5000));
  await p.mouse.move(5, 5);
  const before = await read(p);
  await p.waitForTimeout(IDLE_MS);
  const after = await read(p);
  const problems = [];
  for (const k of ["step", "claim", "dialog", "bar"]) if (before[k] !== after[k]) problems.push(`${k} changed: "${before[k]}" to "${after[k]}"`);
  if (after.play) problems.push("a Play or Pause control");
  if (after.countdown) problems.push("a countdown on the page");
  if (p.errors.length) problems.push(`page errors: ${p.errors.join(" | ")}`);
  await p.context().close();
  return { name, before, problems };
}

const [control, ...results] = await Promise.all([
  hold("control: a script presses the bar's button after 5 s", "?guide=0&step=understand", null, true),
  ...STATES.map(([name, q, prep]) => hold(name, q, prep))
]);
await browser.close();
await server.close();
if (!control.problems.length) { console.log("FAIL  control: a page that moves by itself was not caught; the oracle cannot be trusted"); process.exit(1); }
console.log(`PASS  control: caught (${control.problems[0]})`);
let failed = 0;
for (const r of results) {
  console.log(`${r.problems.length ? "FAIL" : "PASS"}  ${r.name}: held ${IDLE_MS / 1000} s on "${r.before.step}"${r.before.dialog ? ` with ${r.before.dialog} open` : ""}`);
  for (const x of r.problems) console.log(`        - ${x}`);
  failed += r.problems.length ? 1 : 0;
}
if (failed) { console.log(`\n${failed} of ${results.length} states moved.`); process.exit(1); }
console.log(`\n${results.length} states held ${IDLE_MS / 1000} s each with nothing moving.`);
console.log("IDLE GATE OK");
