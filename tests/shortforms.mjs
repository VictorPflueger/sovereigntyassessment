// Short forms and unfamiliar names (2.2.0, SA-17): every step of every case, in both languages, read as the page
// shows it. A short form on a step is written out within reach of its first use there, or it is a name the
// glossary explains, or the brief lets it pass (EU, USA, KI, IT, legal forms); a page title or a quote, which stays as
// the source wrote it, may hold only words the glossary lists. Neither "Hebel" nor "lever" stands on any screen.
// Planted faults: a short form in no entry, and a step whose written-out forms were taken away.
// Usage: node tests/shortforms.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT, serveStatic, launchBrowser, NETWORK_NOISE } from "./lib/harness.mjs";

const NEAR = 120;
const G = (() => {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/glossary.js"), "utf8"), box);
  return box.window.SA_GLOSSARY;
})();
const CASES = (() => {
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/catalogue.js"), "utf8"), box);
  const c = box.window.SA_CATALOGUE;
  return (Array.isArray(c) ? c : c.entries).map((e) => e.id).filter((id) => fs.existsSync(path.join(APP_ROOT, `data/runs/${id}.js`)));
})();
const failures = [];
let checks = 0;
let plantedChecks = 0;
const expect = (ok, what, detail = "") => { checks += 1; if (/planted/.test(what)) plantedChecks += 1; if (!ok) failures.push(`${what}${detail ? `\n      ${String(detail).slice(0, 400)}` : ""}`); };

// ---- the rule, on text ------------------------------------------------------------------------------------
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FORMS = G.entries.flatMap((e) => (e.forms || [e.term]).map((form) => ({ form, e }))).sort((a, b) => b.form.length - a.form.length);
const FORM_RE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${FORMS.map((x) => esc(x.form)).join("|")})(?![\\p{L}\\p{N}])`, "gu");
const BY_FORM = new Map(FORMS.map((x) => [x.form, x.e]));
const ALLOW = new Set(G.allow);
const VERBATIM = new Set(G.verbatim);
const TOKEN = /(?<![\p{L}\p{N}])[\p{L}][\p{L}\p{N}.&-]*/gu;
const shortish = (w) => (w.match(/\p{Lu}/gu) || []).length >= 2 || /^\p{Ll}+\p{Lu}/u.test(w);

/** Where the glossary's spellings stand in a text, each match the longest one there, with its entry. */
function matches(text) {
  const out = [];
  FORM_RE.lastIndex = 0;
  for (let m = FORM_RE.exec(text); m; m = FORM_RE.exec(text)) out.push({ at: m.index, end: m.index + m[0].length, e: BY_FORM.get(m[0]) });
  return out;
}

/** The short-form tokens of a text that no glossary spelling covers, minus those `pass` lets through. */
function uncovered(text, pass) {
  const covered = matches(text);
  const inside = (a, b) => covered.some((c) => a >= c.at && b <= c.end);
  const out = new Set();
  for (const m of text.matchAll(TOKEN)) {
    const whole = m[0].replace(/[.-]+$/, "");
    if (pass(whole) || inside(m.index, m.index + whole.length)) continue;
    // A hyphen or a dot joins words: each part is read on its own ("Java-SDK": "SDK"; "FIT-Connect-Software").
    const parts = [];
    let at = m.index;
    for (const p of whole.split(/[-.]/)) { parts.push({ w: p, at }); at += p.length + 1; }
    for (const { w, at: i } of parts.length > 1 ? parts : [{ w: whole, at: m.index }]) {
      if (!w || !shortish(w) || pass(w) || inside(i, i + w.length)) continue;
      out.add(w);
    }
  }
  return [...out];
}

/** The short forms in an entry that a text uses without its long form near the first use. */
function notWrittenOut(text, lang) {
  const out = [];
  const seen = new Set();
  // The first use of each short form, where it stands as itself (not inside a longer entry: "Serviceportal.NRW").
  for (const m of matches(text)) {
    const e = m.e;
    if (e.kind !== "short" || seen.has(e.term)) continue;
    seen.add(e.term);
    const long = e.long[lang] || e.long.en;
    if (!text.slice(Math.max(0, m.at - NEAR), m.end + NEAR + long.length).includes(long)) out.push(e.term);
  }
  return out;
}

/** Everything a step's text breaks: { stray, unwritten, heads, tiles, verbatim, lever }. */
function problems(t, lang) {
  return {
    stray: uncovered(t.body, (w) => ALLOW.has(w)),
    unwritten: notWrittenOut(t.body, lang),
    heads: uncovered(t.heads, (w) => ALLOW.has(w)),
    tiles: uncovered(t.tiles, (w) => ALLOW.has(w)),
    verbatim: uncovered(t.sources, (w) => ALLOW.has(w) || VERBATIM.has(w)),
    lever: /\bHebel|\blever/i.test(`${t.body} ${t.heads} ${t.tiles}`) ? (`${t.body} ${t.heads} ${t.tiles}`.match(/[^ ]*(?:Hebel|lever)[^ ]*/i) || [""])[0] : ""
  };
}

// ---- the page ---------------------------------------------------------------------------------------------
/** The step's text as a person reads it, by kind: body, headings, tiles, and the sources' own words. */
const read = (page) => page.evaluate(() => {
  const hidden = (el) => el.closest("[hidden], .vc-visually-hidden, [aria-hidden='true'], dialog:not([open])") || !el.getClientRects().length;
  const grab = (roots, { sources = false } = {}) => {
    const out = [];
    for (const root of roots) {
      if (!root) continue;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement;
        if (!el || hidden(el)) continue;
        // A quote's translation renders the source's words: it counts with the sources (2.2.0).
        const own = !!el.closest("q, blockquote, .src-title, .src-meta, .src-tr");
        if (own === sources) out.push(n.data);
      }
    }
    return out.join(" ").replace(/\s+/g, " ");
  };
  const $ = (id) => document.getElementById(id);
  const body = [$("stage-body"), $("story-lead"), $("story-extra"), $("agent-text")];
  return {
    body: grab(body), sources: grab(body, { sources: true }),
    heads: grab([$("claim"), $("stage-title"), $("story-title")]), tiles: grab([document.querySelector(".kpis")])
  };
});

async function visit(page, id, step) {
  await page.evaluate(async ([id, step]) => {
    const s = window.sovereignty;
    if (s.S.entry?.id !== id) { await s.openCase(window.SA_CATALOGUE.entries.find((e) => e.id === id), 0); }
    if (step >= 3 && s.S.run.review && !s.S.run.reviewed) { s.act("confirm"); await new Promise((r) => setTimeout(r, 80)); }
    s.go(Math.min(step, s.S.view.steps.findLastIndex((st) => st.ready)), { focus: false });
  }, [id, step]);
  await page.waitForTimeout(60);
}

const server = await serveStatic(APP_ROOT, 8600 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();
const STEPS = ["understand", "research", "score", "review", "recommend"];
let steps = 0;
for (const lang of ["en", "de"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort("blockedbyclient"));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  await page.goto(`${server.base}?lang=${lang}&guide=0`);
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  for (const id of CASES) {
    for (const [i, st] of STEPS.entries()) {
      await visit(page, id, i);
      const t = await read(page);
      const p = problems(t, lang);
      const where = `${lang} ${id} ${st}`;
      steps += 1;
      expect(!p.stray.length, `${where}: every short form on the step is in the glossary or allowed`, p.stray.join(", "));
      expect(!p.unwritten.length, `${where}: every short form is written out at its first use`, p.unwritten.join(", "));
      expect(!p.heads.length && !p.tiles.length, `${where}: the headings' and the tiles' short forms are in the glossary`, [...p.heads, ...p.tiles].join(", "));
      expect(!p.verbatim.length, `${where}: a quote's or a page title's short forms are listed`, p.verbatim.join(", "));
      expect(!p.lever, `${where}: neither "Hebel" nor "lever"`, p.lever);
    }
  }
  // SA17-1: FIT-Connect's measure writes SDK out at its first use; its base services write out DVDV and PKI.
  await visit(page, "fit-connect", 4);
  const card = await page.evaluate(() => document.querySelector(".lever:not(.lever--keep)")?.textContent.replace(/\s+/g, " ") || "");
  const sdk = G.entries.find((e) => e.term === "SDK").long[lang];
  expect(card.indexOf(sdk) > card.indexOf("SDK") && card.indexOf("SDK") >= 0 && card.indexOf(sdk) - card.indexOf("SDK") < NEAR, `${lang}: FIT-Connect's measure writes SDK out at its first use`, card.slice(0, 220));
  for (const st of [1, 2]) {
    await visit(page, "fit-connect", st);
    const row = await page.evaluate(() => [...document.querySelectorAll('#stage-body [data-layer="base_service"]')].map((el) => el.textContent).join(" ").replace(/\s+/g, " "));
    for (const term of ["DVDV", "PKI"]) {
      const long = G.entries.find((e) => e.term === term).long[lang];
      expect(row.includes(term) && row.includes(long), `${lang} FIT-Connect ${STEPS[st]}: the base services write out ${term}`, row.slice(0, 300));
    }
  }
  // Planted: a short form in no entry is caught; a step whose written-out forms were taken away is caught.
  await visit(page, "fit-connect", 2);
  await page.evaluate(() => { const p = document.createElement("p"); p.textContent = "Der XQZ-Dienst"; document.getElementById("stage-body").append(p); });
  expect(problems(await read(page), lang).stray.includes("XQZ"), `${lang}: the check catches a planted short form in no entry`);
  await visit(page, "fit-connect", 4);
  await page.evaluate(() => document.querySelectorAll(".sf").forEach((s) => s.remove()));
  expect(problems(await read(page), lang).unwritten.includes("SDK"), `${lang}: the check catches SDK left without its long form (planted: the written-out forms taken away)`);
  expect(!errors.length, `${lang}: no error on the page`, errors.join(" | "));
  await ctx.close();
}
await browser.close();
await server.close();
// The planted faults first: each must be caught, whatever else fails.
if (plantedChecks > 0 && !failures.some((f) => /planted/.test(f))) console.log("SHORTFORMS OK planted");
if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join("\n"));
  console.log(`\n${failures.length} of ${checks} checks failed (${steps} steps read).`);
  process.exit(1);
}
console.log(`${checks} checks passed: ${steps} steps in ${CASES.length} cases and both languages, ${G.entries.length} glossary entries.`);
console.log("SHORTFORMS OK all");
