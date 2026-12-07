// The figures version 2.1.0 adds to the screen, checked in Node against the engine (no browser):
//   section3    the six cases of the revision's section 3 have exactly its figures, and the counts over
//               the seventeen pre-runs of 2.0.0 (assessed, tile above a block, critical block unknown)
//               are measured, not copied
//   all-cases   for every assessed pre-run in English and German, js/chain.js's lowest level, lower
//               blocks and unknown critical blocks equal a second, naive computation from the blocks
//   makeup      each layer's arithmetic evaluates to the engine's layer score; BundID's access layer and
//               FIT-Connect's read as the revision sets out, in both languages; every block's make-up
//               names both sides and the rule that sets its level
//   comparable  every catalogue entry has one of the five function groups (this prototype stands apart),
//               and each case's comparable services are the other assessed services of its group, best
//               first, with the engine's scores
//   starting-points  in the six required cases every weak block (the weakest critical link below 4, every
//               block below it, every block at level 0 or 1) has a sourced starting point, or its
//               research note lists the searches that found none; every list on screen is alphabetical
//   view-computes-nothing  the view modules import neither the engine nor the derived figures
// Version 2.2.0's groups: provisional, essential, exclusive-base, evidence-base, measures, open-questions (each
// against a plain computation here and the figures section 3 of its revision measured, tests/fixtures/sa-section3-2.2.json)
// Prints FIGURES OK <case> per case and FIGURES OK when every case ran and passed.
// Usage: node tests/figures.mjs [case…]
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { APP_ROOT, ONLY, wanted } from "./lib/harness.mjs";
import { loadData, playCase } from "./lib/play.mjs";

const mod = (p) => import(pathToFileURL(path.join(APP_ROOT, p)).href);
const read = (f) => fs.readFileSync(path.join(APP_ROOT, f), "utf8");
const FIX = JSON.parse(read("tests/fixtures/sa-section3.json"));
const ORIGINAL = ["bundid", "online-ausweis", "eudi-wallet", "muk", "fit-connect", "noots", "zapuk", "zbds", "epaybl", "kipitz", "low-code", "marktplatz-deutschland-digital", "opencode", "dvc", "bundesportal", "deutschland-app", "sovereignty-assessment"];
const REQUIRED = ["bundid", "fit-connect", "eudi-wallet", "epaybl", "online-ausweis", "serviceportal-nrw"];
const GROUPS = ["identity", "payments", "data_exchange", "platforms", "portals"];

const win = loadData();
const { digest } = await mod("js/run.js");
const { story } = await mod("js/story.js");
const { LAYERS, WEIGHTS, techLevel, opLevel } = await mod("js/engine.js");
const chainModule = await mod("js/chain.js").catch((e) => ({ missing: String(e.message || e).split("\n")[0] }));
const nb = (s) => String(s).replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();
const entries = () => win.SA_CATALOGUE.entries;
const entryOf = (id) => entries().find((e) => e.id === id);

const results = [];
let count = 0;
const check = new Proxy(assert, { get: (target, prop) => (typeof target[prop] === "function" ? (...args) => { count += 1; return target[prop](...args); } : target[prop]) });
async function group(name, what, fn) {
  if (!wanted(name)) return;
  count = 0;
  try {
    if (chainModule.missing) throw new Error(`js/chain.js does not load: ${chainModule.missing}`);
    await fn();
    results.push({ name, ok: true, what: `${what} (${count} checks)` });
  } catch (e) {
    results.push({ name, ok: false, what, error: String(e?.message || e).split("\n").slice(0, 8).join(" | ") });
  }
}

// Every pre-run played once per language with the review confirmed and Keep as is; the digest as the page has it.
const played = new Map();
async function runOf(id, lang = "en", choice = "keep") {
  const k = `${id}|${lang}|${choice}`;
  if (!played.has(k)) {
    const def = win.SA_RUNS[id];
    if (!def) throw new Error(`no pre-run ${id}`);
    const p = await playCase(def, lang, { choice, memo: "approved" });
    played.set(k, digest(p.events));
  }
  return played.get(k);
}
/** The run as the Recommend step shows it before the person's choice: every event up to the lever decision. */
async function runBeforeChoice(id, lang = "en") {
  const p = await playCase(win.SA_RUNS[id], lang, { choice: "keep", memo: "approved" });
  const cut = p.events.findIndex((ev) => ev.type === "lever_decision");
  return digest(cut < 0 ? p.events : p.events.slice(0, cut));
}
const nameOf = (result, id, lang = "en") => { const b = result.blocks.find((x) => x.id === id); return b && typeof b.name === "object" ? b.name[lang] : b?.name; };
const order = (a, b) => a.level - b.level || LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer) || String(a.id).localeCompare(String(b.id));
/** The naive computation the tests trust: straight from the scored blocks. */
function naive(result) {
  const scored = result.blocks.filter((b) => !b.unscored);
  const critical = scored.filter((b) => b.criticality === "critical");
  const min = critical.length ? Math.min(...critical.map((b) => b.level)) : null;
  const lower = min === null ? [] : scored.filter((b) => b.level < min).sort(order).map((b) => b.id);
  const lowestLevel = scored.length ? Math.min(...scored.map((b) => b.level)) : null;
  const unknownCritical = result.blocks.filter((b) => b.unscored && b.criticality === "critical").sort(order).map((b) => b.id);
  return { min, lower, lowestLevel, unknownCritical };
}
const assessedIds = () => Object.keys(win.SA_RUNS).filter((id) => !win.SA_RUNS[id].steps.some((s) => s.report?.outcome === "not_a_service"));

// ---- section 3 -----------------------------------------------------------------------------------------------
await group("section3", "the six cases of section 3 with exactly their figures; the counts over 2.0.0's seventeen pre-runs measured", async () => {
  const { links } = chainModule;
  for (const c of FIX.cases) {
    const run = await runOf(c.id);
    const r = run.score.result;
    const L = links(r);
    check.equal(Math.round(r.overall), c.overall, `${c.id}: overall`);
    check.equal(LAYERS.filter((l) => r.layers[l].score !== null).length, c.layers, `${c.id}: layers`);
    check.equal(L.weakest.level, c.weakest.level, `${c.id}: weakest level`);
    check.equal(nameOf(r, L.weakest.id), c.weakest.block, `${c.id}: weakest block`);
    check.equal(L.weakest.ties, c.weakest.ties, `${c.id}: ties`);
    check.equal(L.lowest.level, c.lowest, `${c.id}: lowest level`);
    check.deepEqual(L.lower.map((x) => ({ block: nameOf(r, x.id), criticality: r.blocks.find((b) => b.id === x.id).criticality, level: x.level })), c.lower, `${c.id}: lower blocks`);
    check.deepEqual(L.unknownCritical.map((id) => nameOf(r, id)), c.unknown_critical, `${c.id}: unknown critical blocks`);
  }
  let assessed = 0, above = 0, unknown = 0;
  for (const id of ORIGINAL) {
    const run = await runOf(id);
    if (run.notService) continue;
    assessed += 1;
    const L = links(run.score.result);
    if (L.lower.length) above += 1;
    if (L.unknownCritical.length) unknown += 1;
  }
  check.equal(ORIGINAL.length, FIX.counts.pre_runs);
  check.equal(assessed, FIX.counts.assessed, "assessed pre-runs");
  check.equal(above, FIX.counts.tile_above_a_block, "cases with a block below the tile");
  check.equal(unknown, FIX.counts.critical_left_out_as_unknown, "cases with a critical block left out as unknown");
});

// ---- every case --------------------------------------------------------------------------------------------------
await group("all-cases", "every assessed pre-run in both languages: lowest, lower and unknown critical blocks as a naive computation gives them", async () => {
  const { links } = chainModule;
  for (const id of assessedIds()) {
    for (const lang of ["en", "de"]) {
      const r = (await runOf(id, lang)).score.result;
      const L = links(r);
      const n = naive(r);
      check.equal(L.weakest?.level ?? null, n.min, `${id} ${lang}: weakest level`);
      check.deepEqual(L.lower.map((x) => x.id), n.lower, `${id} ${lang}: lower blocks`);
      check.equal(L.lowest?.level ?? null, n.lowestLevel, `${id} ${lang}: lowest level`);
      check.deepEqual(L.unknownCritical, n.unknownCritical, `${id} ${lang}: unknown critical blocks`);
      check.equal(L.noWeak, !n.lower.length && !n.unknownCritical.length, `${id} ${lang}: nothing lower`);
      for (const x of L.lower) check.notEqual(r.blocks.find((b) => b.id === x.id).criticality, "critical", `${id}: a lower block is never critical`);
    }
  }
});

// ---- make-up and arithmetic --------------------------------------------------------------------------------------
await group("makeup", "each layer's arithmetic equals the engine's score; BundID's and FIT-Connect's access layers in words; every block's two sides and its rule", async () => {
  const { layerSum, overallSum, makeup } = chainModule;
  for (const id of assessedIds()) {
    const r = (await runOf(id)).score.result;
    for (const l of LAYERS) {
      const s = layerSum(r, l);
      if (r.layers[l].score === null) { check.equal(s.value, null, `${id} ${l}: no score, no sum`); continue; }
      const top = s.terms.reduce((a, t) => a + t.level * t.weight, 0);
      check.equal(s.weights, s.terms.reduce((a, t) => a + t.weight, 0));
      check.ok(Math.abs((25 * top) / s.weights - r.layers[l].score) < 1e-9, `${id} ${l}: ${top}/${s.weights}×25 vs ${r.layers[l].score}`);
      for (const t of s.terms) check.equal(t.weight, WEIGHTS[r.blocks.find((b) => b.id === t.id).criticality]);
    }
    const o = overallSum(r);
    check.ok(Math.abs(o.layers.reduce((a, x) => a + x.score, 0) / o.layers.length - r.overall) < 1e-9, `${id}: the mean of the layer scores`);
    for (const b of r.blocks) {
      const m = makeup(b);
      const tech = techLevel(b.tech_class, b.scored?.licence ?? b.licence);
      const op = opLevel(b.operator_class, b.scored?.hosting ?? b.hosting);
      check.equal(m.tech.level, tech, `${id} ${b.id}: maker's level`);
      check.equal(m.op.level, op, `${id} ${b.id}: operator's level`);
      check.equal(m.rule, b.unscored ? "unscored" : tech === null || op === null ? "capped" : "lower", `${id} ${b.id}: rule`);
      if (!b.unscored) check.equal(m.level, b.level);
    }
  }
  for (const a of FIX.arithmetic) {
    const r = (await runOf(a.id)).score.result;
    const s = layerSum(r, a.layer);
    check.equal(Math.round(s.value), a.score, `${a.id} ${a.layer}: score`);
    check.deepEqual(s.terms.map((t) => [t.level, t.weight]), a.terms, `${a.id} ${a.layer}: terms`);
    check.equal(s.weights, a.weights, `${a.id} ${a.layer}: weights`);
  }
  // The words on the score step, in both languages.
  const want = {
    // 2.2.0 (V1): the criticality reads "essential" / "unverzichtbar".
    bundid: { en: ["60 = (4 × 3 + 0 × 2) ÷ 5 × 25", "Sign-in page at id.bund.de (essential, level 4)", "AusweisApp on iPhones through the App Store (important, level 0)"], de: ["60 = (4 × 3 + 0 × 2) ÷ 5 × 25", "unverzichtbar, Stufe 4", "wichtig, Stufe 0"] },
    "fit-connect": { en: ["0 = (0 × 2) ÷ 2 × 25", "Java SDK distribution through Maven Central (important, level 0)"], de: ["0 = (0 × 2) ÷ 2 × 25", "wichtig, Stufe 0"] }
  };
  for (const [id, byLang] of Object.entries(want)) {
    for (const lang of ["en", "de"]) {
      const view = story({ run: await runOf(id, lang), lang, mode: "simulation", entry: entryOf(id) });
      const row = view.steps[2].stage.rows.find((x) => x.layer === "access");
      check.ok(row?.sum?.text, `${id} ${lang}: the access layer has its arithmetic`);
      for (const piece of byLang[lang]) check.ok(nb(row.sum.text).includes(piece), `${id} ${lang}: "${piece}" in "${nb(row.sum.text)}"`);
      const lead = nb(view.steps[2].sum?.text || "");
      check.ok(lead.length > 0 && /\d/.test(lead), `${id} ${lang}: the overall score explains itself in one line`);
      for (const b of view.steps[2].stage.rows.flatMap((x) => x.blocks)) {
        check.ok(b.makeup && b.makeup.made && b.makeup.run && b.makeup.rule, `${id} ${lang} ${b.id}: its make-up names both sides and the rule`);
        check.ok(["critical", "important", "supporting"].includes(b.crit) && b.criticality, `${id} ${lang} ${b.id}: criticality in words`);
      }
    }
  }
});

// ---- comparable services --------------------------------------------------------------------------------------------
await group("comparable", "five function groups, this prototype apart; comparable services best first with the engine's scores", async () => {
  const { comparable } = chainModule;
  for (const e of entries()) {
    if (e.category === "self_assessment") check.ok(!e.group || e.group === "self", `${e.id}: the prototype stands apart`);
    else check.ok(GROUPS.includes(e.group), `${e.id}: one of the five groups (${e.group})`);
  }
  const scores = {};
  for (const id of Object.keys(win.SA_RUNS)) {
    const run = await runOf(id);
    scores[id] = run.notService ? { notService: true } : { overall: run.score.result.overall, layers: LAYERS.filter((l) => run.score.result.layers[l].score !== null).length };
  }
  for (const e of entries().filter((x) => win.SA_RUNS[x.id] && x.category !== "self_assessment")) {
    const list = comparable(entries(), scores, e.id);
    const want = entries().filter((x) => x.id !== e.id && x.group === e.group && scores[x.id] && !scores[x.id].notService).map((x) => ({ id: x.id, overall: scores[x.id].overall }))
      .sort((a, b) => b.overall - a.overall || a.id.localeCompare(b.id));
    check.deepEqual(list.map((x) => ({ id: x.id, overall: x.overall })), want, `${e.id}: comparable services`);
  }
  const bundid = comparable(entries(), scores, "bundid");
  check.ok(bundid.length >= 2, "BundID has at least two comparable services");
  for (const lang of ["en", "de"]) {
    // The comparable services stand at Recommend until the person chooses; after the choice the step shows the result.
    const view = story({ run: await runBeforeChoice("bundid", lang), lang, mode: "simulation", entry: entryOf("bundid"), others: scores });
    const items = view.steps[4].comparable?.items || [];
    check.ok(items.filter((x) => !x.current).length >= 2, `BundID ${lang}: two comparable services on screen`);
    for (const x of items.filter((y) => !y.current)) check.equal(x.score, String(Math.round(scores[x.id].overall)), `BundID ${lang}: ${x.id}'s score`);
  }
});

// ---- starting points ----------------------------------------------------------------------------------------------
await group("starting-points", "the six required cases: every weak block whose level the evidence sets has a sourced starting point or a note of the searches, and a provisional one shows its open question instead (2.2.0); every list alphabetical", async () => {
  const { weakBlocks } = chainModule;
  for (const id of REQUIRED) {
    check.ok(win.SA_RUNS[id], `${id}: a pre-run`);
    const note = read(`research/${id}.md`);
    const searched = (note.split(/^## Searches without a named alternative/m)[1] || "").split(/^## /m)[0];
    for (const lang of ["en", "de"]) {
      const run = await runOf(id, lang);
      const r = run.score.result;
      const sps = run.levers?.starting_points || [];
      for (const bid of weakBlocks(r)) {
        const mine = sps.filter((s) => s.block_id === bid);
        const b = r.blocks.find((x) => x.id === bid);
        if (b.partly_unknown || b.unscored) {
          check.equal(mine.length, 0, `${id} ${bid}: a provisional block has no starting point`);
          check.ok((run.levers?.questions || []).some((q) => q.ids.includes(bid)), `${id} ${bid}: its open question stands instead`);
          continue;
        }
        if (!mine.length) { check.ok(new RegExp(`\\b${bid}\\b`).test(searched), `${id} ${bid}: no starting point and no searches listed in research/${id}.md`); continue; }
        for (const s of mine) {
          check.ok(s.evidence?.length && s.evidence.every((c) => c.url && c.quote && c.verified && /^\d{4}-\d{2}-\d{2}$/.test(c.read_on || "")), `${id} ${bid}: ${s.name} has a source, a verified quote and a read date`);
          check.ok(s.evidence.every((c) => [...c.quote].length <= 150), `${id} ${bid}: quotes of at most 150 characters`);
        }
      }
      const view = story({ run, lang, mode: "simulation", entry: entryOf(id) });
      for (const alt of view.steps[4].alternatives || []) {
        const names = alt.starting.map((s) => s.name);
        const sorted = [...names].sort((a, b) => a.localeCompare(b, lang === "de" ? "de-DE" : "en-GB", { sensitivity: "base" }));
        check.deepEqual(names, sorted, `${id} ${lang} ${alt.block.id}: alphabetical`);
      }
    }
  }
});

// ---- the view computes nothing --------------------------------------------------------------------------------------
await group("view-computes-nothing", "the view modules import neither the engine nor the derived figures (a planted import is caught)", async () => {
  const IMPORTS = /import\s[^;]*from\s+["']\.\/(engine|chain)\.js["']/;
  check.ok(IMPORTS.test('import { score } from "./engine.js";') && IMPORTS.test("import { links } from './chain.js';"), "control: a planted import is caught");
  const views = ["js/view.js", ...["js/overview.js"].filter((f) => fs.existsSync(path.join(APP_ROOT, f)))];
  for (const f of views) check.ok(!IMPORTS.test(read(f)), `${f} imports no figure maker`);
  check.ok(/from "\.\/chain\.js"/.test(read("js/story.js")), "js/story.js takes the derived figures from js/chain.js");
});

// ---- version 2.2.0 ---------------------------------------------------------------------------------------------
// Every figure below is computed twice: by js/chain.js and by the plain code here, which reads the engine's
// result and its rules (method 1.0) and nothing else. FIX22 holds section 3's figures as Phase 0 measured them.
const FIX22 = JSON.parse(read("tests/fixtures/sa-section3-2.2.json"));
const { score: engineScore } = await mod("js/engine.js");
const EU_CLS = new Set(["DE", "EU"]);
const NON_EU = (c) => !!c && !EU_CLS.has(c) && c !== "UNKNOWN";
const idOf = (r, name, lang = "de") => r.blocks.find((b) => nameOf(r, b.id, lang) === name)?.id;
const missingOf = (b) => (b.tech_class === "UNKNOWN" && b.operator_class === "UNKNOWN" ? "both" : b.tech_class === "UNKNOWN" ? "maker" : b.operator_class === "UNKNOWN" ? "operator" : null);
const statusOf = (r) => Object.fromEntries(LAYERS.filter((l) => r.layers[l].status !== "scored").map((l) => [l, r.layers[l].status]));
const inputs = (r) => r.blocks.map((b) => ({ id: b.id, layer: b.layer, criticality: b.criticality, tech: b.scored?.tech ?? b.tech, operator: b.scored?.operator ?? b.operator, hosting: b.scored?.hosting ?? b.hosting, licence: b.scored?.licence ?? b.licence }));
const rescore = (r, blocks) => engineScore(blocks, { layerStatus: statusOf(r) });
const figs = (x) => ({ overall: x.overall, weakest: x.weakest ? x.weakest.level : null, exclusive: x.exclusive_non_eu });
/** The tile, plainly: the lowest level among scored essential blocks, those at it, the lower non-essential ones. */
function plainTile(r) {
  const scored = r.blocks.filter((b) => !b.unscored);
  const ess = scored.filter((b) => b.criticality === "critical");
  const level = ess.length ? Math.min(...ess.map((b) => b.level)) : null;
  const covered = level === null ? [] : ess.filter((b) => b.level === level).map((b) => b.id).sort();
  const lower = level === null ? [] : scored.filter((b) => b.criticality !== "critical" && b.level < level).sort(order).map((b) => ({ id: b.id, level: b.level, criticality: b.criticality, provisional: !!b.partly_unknown, missing: missingOf(b) }));
  const provisional = covered.length > 0 && covered.every((id) => r.blocks.find((b) => b.id === id).partly_unknown);
  return { level, covered, essential: ess.length, provisional, unscored: r.blocks.filter((b) => b.unscored && b.criticality === "critical").map((b) => b.id).sort(), lower };
}
/** Exclusive non-EU control's base, plainly: essential blocks whose operator a source names are checked. */
function plainExclusive(r) {
  const ess = r.blocks.filter((b) => b.criticality === "critical");
  const checked = ess.filter((b) => !b.unscored && b.operator_class !== "UNKNOWN");
  return {
    share: r.exclusive_non_eu, essential: ess.length,
    checked: checked.map((b) => b.id).sort(), hits: checked.filter((b) => b.level <= 1).map((b) => b.id).sort(),
    notCheckable: ess.filter((b) => b.operator_class === "UNKNOWN").map((b) => b.id).sort(),
    outside: r.blocks.filter((b) => b.criticality !== "critical" && !b.unscored && NON_EU(b.operator_class)).map((b) => b.id).sort()
  };
}
/** V3, as the brief writes it, closed into a total order: high, medium (it can move the overall by 5 or raise a key figure), minor. */
function plainPriority(base, outs) {
  const lo = Math.min(...outs.map((o) => o.overall)), hi = Math.max(...outs.map((o) => o.overall));
  const lowers = base.overall - lo >= 5 - 1e-9 || outs.some((o) => o.weakest !== null && base.weakest !== null && o.weakest < base.weakest) || outs.some((o) => o.exclusive !== null && o.exclusive > (base.exclusive ?? 0) + 1e-9);
  if (lowers) return "high";
  if (hi - base.overall >= 5 - 1e-9 || outs.some((o) => o.weakest !== null && base.weakest !== null && o.weakest > base.weakest)) return "medium";
  return "minor";
}
/** Every open question plainly: answers that can move a figure, unscored blocks in a scored layer or essential ones, and one question for the layers without a score. */
function plainQuestions(r) {
  const base = figs(r);
  const EUP = { name: "x", country: "DE", parent: null }, USP = { name: "x", country: "US", parent: null };
  const qs = [];
  let still = 0;
  const ask = (kind, ids, layers, edits) => {
    const outs = edits.map((fn) => { const copy = structuredClone(inputs(r)); fn(copy); return figs(rescore(r, copy)); });
    const moves = outs.some((o) => Math.abs(o.overall - base.overall) > 1e-9 || o.weakest !== base.weakest || (o.exclusive ?? -1) !== (base.exclusive ?? -1));
    if (!moves) { still += 1; return; }
    qs.push({ kind, ids, layers, overall: [base.overall, Math.min(...outs.map((o) => o.overall)), Math.max(...outs.map((o) => o.overall))], weakest: [base.weakest, Math.min(...outs.map((o) => o.weakest ?? 99)), Math.max(...outs.map((o) => o.weakest ?? -1))], priority: plainPriority(base, outs) });
  };
  const scoredLayer = (l) => r.layers[l].score !== null;
  for (const b of r.blocks) {
    const at = (fn) => (copy) => fn(copy.find((x) => x.id === b.id));
    const lic = b.scored?.licence ?? b.licence, host = b.scored?.hosting ?? b.hosting;
    const m = missingOf(b);
    if (m === "both") {
      if (scoredLayer(b.layer) || b.criticality === "critical") ask("block", [b.id], [b.layer], [at((x) => { x.tech = EUP; x.operator = EUP; }), at((x) => { x.tech = USP; x.licence = "proprietary"; x.operator = USP; x.hosting = "NON_EU"; })]);
      continue;
    }
    if (m === "maker") ask("maker", [b.id], [b.layer], [at((x) => { x.tech = EUP; }), at((x) => { x.tech = USP; x.licence = "open_source"; }), at((x) => { x.tech = USP; x.licence = "proprietary"; })]);
    if (m === "operator") ask("operator", [b.id], [b.layer], [at((x) => { x.operator = EUP; }), at((x) => { x.operator = USP; x.hosting = "EU"; }), at((x) => { x.operator = USP; x.hosting = "NON_EU"; })]);
    if (m !== "maker" && NON_EU(b.tech_class) && lic === "unknown") ask("licence", [b.id], [b.layer], [at((x) => { x.licence = "open_source"; }), at((x) => { x.licence = "proprietary"; })]);
    if (m !== "operator" && NON_EU(b.operator_class) && host === "UNKNOWN") ask("hosting", [b.id], [b.layer], [at((x) => { x.hosting = "EU"; }), at((x) => { x.hosting = "NON_EU"; })]);
  }
  const open = LAYERS.filter((l) => !scoredLayer(l) && r.layers[l].status !== "not_applicable");
  if (open.length) {
    const fill = (lvl, only) => (copy) => {
      for (const l of only) {
        const inLayer = copy.filter((x) => x.layer === l);
        if (inLayer.length) for (const x of inLayer) { x.tech = lvl ? EUP : USP; x.operator = lvl ? EUP : USP; x.licence = "proprietary"; x.hosting = lvl ? "EU" : "NON_EU"; }
        else copy.push({ id: `Q-${l}`, layer: l, criticality: "important", tech: lvl ? EUP : USP, operator: lvl ? EUP : USP, licence: "proprietary", hosting: lvl ? "EU" : "NON_EU" });
      }
    };
    const before = qs.length;
    const recognised = r.blocks.filter((b) => open.includes(b.layer)).sort((a, b) => LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer) || String(a.id).localeCompare(String(b.id))).map((b) => b.id);
    ask("layers", recognised, open, [fill(4, open), fill(0, open)]);
    if (qs.length > before) {
      const each = open.map((l) => [fill(0, [l]), fill(4, [l])].map((fn) => { const copy = structuredClone(inputs(r)); fn(copy); return rescore(r, copy).overall; }));
      qs[qs.length - 1].each = [Math.min(...each.map((e) => e[0])), Math.max(...each.map((e) => e[1]))];
    }
  }
  return { questions: qs, still };
}
const keyQ = (q) => `${q.kind}:${q.ids.join(",")}:${q.layers.join(",")}`;
const API_22 = ["sides", "essentialTile", "exclusiveBase", "evidenceBase", "isMeasure", "measureOf", "openQuestions"];
const need22 = () => { const missing = API_22.filter((f) => typeof chainModule[f] !== "function"); if (missing.length) throw new Error(`js/chain.js does not export ${missing.join(", ")}`); };

await group("provisional", "every block with a missing side is provisional with that side named, every evidenced block is not; the eight capped weakest links and the ELSTER platform as Phase 0 measured them", async () => {
  need22();
  const { sides, essentialTile } = chainModule;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const r = (await runOf(id, lang)).score.result;
    for (const b of r.blocks) {
      const s = sides(b);
      check.equal(s.provisional, !!b.partly_unknown, `${id} ${lang} ${b.id}: provisional`);
      check.equal(s.unscored, !!b.unscored, `${id} ${lang} ${b.id}: unscored`);
      check.equal(s.missing, missingOf(b), `${id} ${lang} ${b.id}: the missing side`);
      check.equal(s.unknownLicence, (b.scored?.licence ?? b.licence) === "unknown", `${id} ${lang} ${b.id}: licence unknown`);
      check.equal(s.unknownHosting, (b.scored?.hosting ?? b.hosting) === "UNKNOWN", `${id} ${lang} ${b.id}: hosting unknown`);
    }
    const T = essentialTile(r);
    if (FIX22.capped_weakest[id]) {
      check.ok(T.provisional, `${id}: the weakest essential block is provisional`);
      check.ok(T.covered.every((bid) => sides(r.blocks.find((b) => b.id === bid)).missing === FIX22.capped_weakest[id]), `${id}: its missing side is the ${FIX22.capped_weakest[id]}`);
    }
  }
  const r = (await runOf("muk", "de")).score.result;
  const T = essentialTile(r);
  check.deepEqual(T.covered.map((bid) => nameOf(r, bid)), [FIX22.muk_weakest.block], "MUK: the tile's block");
  check.equal(T.level, FIX22.muk_weakest.level, "MUK: level 2");
  check.ok(T.provisional, "MUK: provisional");
});

await group("essential", "the weakest essential block, the blocks it covers, the lower ones and the unscored essential ones, as a plain computation gives them; FIT-Connect as Phase 0 measured it", async () => {
  need22();
  const { essentialTile } = chainModule;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const r = (await runOf(id, lang)).score.result;
    const T = essentialTile(r), P = plainTile(r);
    check.equal(T.level, P.level, `${id} ${lang}: level`);
    check.deepEqual([...T.covered].sort(), P.covered, `${id} ${lang}: blocks at that level`);
    check.equal(T.essential, P.essential, `${id} ${lang}: scored essential blocks`);
    check.equal(T.provisional, P.provisional, `${id} ${lang}: provisional`);
    check.deepEqual([...T.unscored].sort(), P.unscored, `${id} ${lang}: essential blocks without a level`);
    check.deepEqual(T.lower, P.lower, `${id} ${lang}: lower, not essential`);
    check.equal(T.engineLevel, r.weakest ? r.weakest.level : null, `${id} ${lang}: the engine's weakest level stands`);
  }
  const r = (await runOf("fit-connect", "de")).score.result;
  const T = essentialTile(r), F = FIX22.fit_connect_tile;
  check.equal(T.level, F.level, "FIT-Connect: level 4");
  check.equal(T.covered.length, F.covered, "FIT-Connect: all five at 4");
  check.equal(T.essential, F.essential, "FIT-Connect: five essential blocks");
  check.deepEqual(T.lower.map((x) => ({ block: nameOf(r, x.id), level: x.level, criticality: x.criticality, provisional: x.provisional, ...(x.missing ? { missing: x.missing } : {}) })), F.lower, "FIT-Connect: lower blocks");
});

await group("exclusive-base", "exclusive non-EU control keeps method 1.0's share and adds its checked base, the blocks that can't be checked and those run from outside the EU that aren't essential, as a plain computation gives them", async () => {
  need22();
  const { exclusiveBase } = chainModule;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const r = (await runOf(id, lang)).score.result;
    const X = exclusiveBase(r), P = plainExclusive(r);
    check.equal(X.share, r.exclusive_non_eu, `${id} ${lang}: the engine's share`);
    check.equal(X.essential, P.essential, `${id} ${lang}: essential blocks`);
    check.deepEqual([...X.checked].sort(), P.checked, `${id} ${lang}: checked`);
    check.deepEqual([...X.hits].sort(), P.hits, `${id} ${lang}: run from outside the EU, essential`);
    check.deepEqual(X.notCheckable.map((x) => x.id).sort(), P.notCheckable, `${id} ${lang}: not checkable`);
    check.deepEqual(X.outside.map((x) => x.id).sort(), P.outside, `${id} ${lang}: run from outside the EU, not essential`);
  }
  for (const [id, want] of Object.entries(FIX22.exclusive_base)) {
    const r = (await runOf(id, "de")).score.result;
    const X = exclusiveBase(r);
    if ("share" in want) check.ok(Math.abs(X.share - want.share) < 1e-9, `${id}: share`);
    if ("checked" in want) check.equal(X.checked.length, want.checked, `${id}: checked`);
    if ("essential" in want) check.equal(X.essential, want.essential, `${id}: essential`);
    if ("hits" in want) check.equal(X.hits.length, want.hits, `${id}: hits`);
    if (want.not_checkable) check.deepEqual(X.notCheckable.map((x) => nameOf(r, x.id)).sort(), [...want.not_checkable].sort(), `${id}: not checkable`);
    if (want.outside) check.deepEqual(X.outside.map((x) => nameOf(r, x.id)).sort(), [...want.outside].sort(), `${id}: outside`);
  }
});

await group("key-fields", "every field that sets a key figure or that an action changes carries a verified quote where a source states it (the app stores' licence and Maven Central's hosting among them); each that stays not determined has its search, with the block named, in the case's research note", async () => {
  need22();
  const { essentialTile, exclusiveBase } = chainModule;
  const { gateBlock } = await mod("js/evidence.js");
  const WORDS = { maker: /\b(makes?|maker|Hersteller)\b/i, operator: /\b(runs?|operator|Betreiber)\b/i, licence: /licen[cs]e/i, hosting: /host/i };
  const listed = (section, bid, field) => section.split("\n").some((line) => line.startsWith("- ") && new RegExp(`\\([^)]*\\b${bid}\\b[^)]*\\)`).test(line) && WORDS[field].test(line.split(":")[0]));
  for (const id of assessedIds()) {
    const d = await runOf(id, "en");
    const r = d.score.result;
    const T = essentialTile(r), X = exclusiveBase(r);
    const ids = new Set([...T.covered, ...T.lower.map((x) => x.id), ...T.unscored, ...X.checked, ...X.notCheckable.map((x) => x.id), ...X.outside.map((x) => x.id)]);
    for (const l of d.levers?.levers || []) for (const c of l.changes || []) ids.add(c.block_id);
    const section = read(`research/${id}.md`).split("## Searches that left a field not determined")[1] || "";
    for (const bid of ids) {
      const b = r.blocks.find((x) => x.id === bid);
      const lic = b.scored?.licence ?? b.licence ?? "unknown", host = b.scored?.hosting ?? b.hosting ?? "UNKNOWN";
      const open = [];
      if ((b.tech_class || "UNKNOWN") === "UNKNOWN") open.push("maker");
      if ((b.operator_class || "UNKNOWN") === "UNKNOWN") open.push("operator");
      if (NON_EU(b.tech_class) && lic === "unknown") open.push("licence");
      if (NON_EU(b.operator_class) && host === "UNKNOWN") open.push("hosting");
      for (const f of open) check.ok(listed(section, bid, f), `${id} ${bid}: its ${f} stays not determined, and the research note lists the search for it`);
    }
  }
  // The fields the brief names: researched, and now carried by a verified quote.
  const kept = async (id) => (await playCase(win.SA_RUNS[id], "en", { choice: "keep" })).blocks;
  const named = [["bundid", /App Store/, "licence"], ["online-ausweis", /App Store/, "licence"], ["eudi-wallet", /Apple/, "licence"], ["eudi-wallet", /Google/, "licence"], ["fit-connect", /Maven Central/, "hosting"]];
  for (const [id, re, field] of named) {
    const b = (await kept(id)).find((x) => re.test(typeof x.name === "string" ? x.name : x.name?.en || ""));
    check.ok(!!b, `${id}: the block ${re} is recorded`);
    const eff = gateBlock(b, b.evidence, {}).effective;
    check.ok(field === "licence" ? eff.licence !== "unknown" : eff.hosting !== "UNKNOWN", `${id} ${b.id}: its ${field} is determined`);
    const supports = (e) => [].concat(e.supports || []).includes(field);
    check.ok((b.evidence || []).some((e) => supports(e) && e.verified === true && typeof e.quote === "string" && e.quote.length > 10), `${id} ${b.id}: a verified quote carries its ${field}`);
  }
  // A planted unknown field without its search is caught.
  check.ok(!listed("- Who makes the software (B-99): a search.", "B-98", "maker") && listed("- Who makes the software (B-98): a search.", "B-98", "maker"), "the check finds a listed search and misses an absent one");
});

await group("evidence-base", "the evidence base replaces the coverage percentage: layers with a score, recorded blocks, and blocks with maker and operator evidenced, as a plain count gives them", async () => {
  need22();
  const { evidenceBase } = chainModule;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const r = (await runOf(id, lang)).score.result;
    const E = evidenceBase(r);
    check.equal(E.layers, LAYERS.filter((l) => r.layers[l].score !== null).length, `${id} ${lang}: layers`);
    check.equal(E.blocks, r.blocks.length, `${id} ${lang}: blocks`);
    check.equal(E.bothSides, r.blocks.filter((b) => b.tech_class !== "UNKNOWN" && b.operator_class !== "UNKNOWN").length, `${id} ${lang}: both sides`);
  }
});

await group("measures", "a lever on a known field is a measure, one on unknown fields only is an open question; every measure's arithmetic recomputed from the blocks equals the engine's; d-you and FIT-Connect as Phase 0 measured them", async () => {
  need22();
  const { isMeasure, measureOf } = chainModule;
  // Planted levers: the seven of section 3 set unknown fields only; d-you's and FIT-Connect's set known ones.
  const planted = [["muk", "Software-Plattform unter ELSTER", { made_in: "EU" }, false], ["eudi-wallet", "d-you im Store von Apple", { run_by: "EU" }, true], ["fit-connect", "Verteilung des Java-SDK über Maven Central", { run_by: "DE", hosting: "EU" }, true], ["fit-connect", "Authentifizierungsserver und Self-Service-Portal", { made_in: "DE" }, false]];
  for (const [id, name, change, want] of planted) {
    const r = (await runOf(id, "de")).score.result;
    check.equal(isMeasure(r, { lever_id: "L9", changes: [{ block_id: idOf(r, name), ...change }] }), want, `${id}: a lever on ${name} is ${want ? "a measure" : "an open question"}`);
  }
  let seen = 0;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const run = await runOf(id, lang);
    const r = run.score.result;
    for (const l of (run.levers?.levers || []).filter((x) => isMeasure(r, x))) {
      seen += 1;
      const M = measureOf(r, l);
      const copy = structuredClone(inputs(r));
      for (const c of l.changes) {
        const b = copy.find((x) => x.id === c.block_id);
        if (c.made_in) b.tech = { name: "x", country: c.made_in === "EU" ? "FR" : c.made_in, parent: null };
        if (c.run_by) b.operator = { name: "x", country: c.run_by === "EU" ? "FR" : c.run_by, parent: null };
        if (c.hosting) b.hosting = c.hosting;
        if (c.licence) b.licence = c.licence;
      }
      const after = rescore(r, copy);
      check.ok(Math.abs(M.overall.after.score - after.overall) < 1e-9, `${id} ${lang} ${l.lever_id}: overall after`);
      check.ok(Math.abs(M.overall.after.score - (l.whatif?.facts?.[`whatif.${l.lever_id}.overall`] ?? after.overall)) < 1e-9, `${id} ${lang} ${l.lever_id}: equals the what-if's overall`);
      check.ok(Math.abs(M.overall.before.score - r.overall) < 1e-9, `${id} ${lang} ${l.lever_id}: overall before`);
      const mean = (xs) => xs.reduce((a, x) => a + x.score, 0) / xs.length;
      check.ok(Math.abs(mean(M.overall.after.layers) - after.overall) < 1e-9, `${id} ${lang} ${l.lever_id}: the mean of the layers after is the overall`);
      for (const L of M.layers) {
        const sum = (side) => (side.weights ? (25 * side.terms.reduce((a, t) => a + t.level * t.weight, 0)) / side.weights : null);
        check.ok(Math.abs(sum(L.after) - after.layers[L.layer].score) < 1e-9, `${id} ${lang} ${l.lever_id}: ${L.layer} after`);
        check.ok(Math.abs(sum(L.before) - r.layers[L.layer].score) < 1e-9, `${id} ${lang} ${l.lever_id}: ${L.layer} before`);
      }
      for (const B of M.blocks) check.equal(B.after, after.blocks.find((x) => x.id === B.id).level, `${id} ${lang} ${l.lever_id}: ${B.id} after`);
      check.deepEqual(M.left.map((x) => x.layer), LAYERS.filter((x) => r.layers[x].score === null), `${id} ${lang} ${l.lever_id}: layers left out`);
      check.deepEqual(M.figures.weakest, [r.weakest?.level ?? null, after.weakest?.level ?? null], `${id} ${lang} ${l.lever_id}: weakest`);
      check.deepEqual(M.figures.exclusive, [r.exclusive_non_eu, after.exclusive_non_eu], `${id} ${lang} ${l.lever_id}: exclusive`);
    }
  }
  check.ok(seen > 0, "some measure was checked");
  for (const [id, F] of Object.entries(FIX22.arithmetic)) {
    const run = await runOf(id, "de");
    const r = run.score.result;
    const bid = idOf(r, F.block);
    const lever = (run.levers?.levers || []).find((l) => l.changes.some((c) => c.block_id === bid));
    check.ok(lever && isMeasure(r, lever), `${id}: a measure changes ${F.block}`);
    const M = measureOf(r, lever);
    const B = M.blocks.find((x) => x.id === bid);
    check.deepEqual([B.before, B.after], F.block_levels, `${id}: block levels`);
    check.ok(B.changed.some((c) => c.side === F.side), `${id}: the ${F.side} changes`);
    const L = M.layers.find((x) => x.layer === F.layer);
    check.deepEqual([L.before.score, L.after.score], F.layer_scores, `${id}: ${F.layer}`);
    if (F.terms_after) check.deepEqual(L.after.terms.map((t) => [t.level, t.weight]).sort(), [...F.terms_after].sort(), `${id}: terms after`);
    if (F.weights_after) check.equal(L.after.weights, F.weights_after, `${id}: weights after`);
    check.ok(Math.abs(M.overall.before.score - F.overall[0]) < 1e-9 && Math.abs(M.overall.after.score - F.overall[1]) < 1e-9, `${id}: overall`);
    check.deepEqual(M.overall.before.layers.map((x) => x.score), F.overall_layers_before, `${id}: layers before`);
    check.deepEqual(M.overall.after.layers.map((x) => x.score), F.overall_layers_after, `${id}: layers after`);
    if (F.left_out) check.deepEqual(M.left.map((x) => x.layer), F.left_out, `${id}: left out`);
  }
});

await group("open-questions", "every open question's range equals the engine on copies of the blocks and its priority follows V3, in every assessed case; MUK, FIT-Connect, Online-Ausweis and d-you as Phase 0 measured them", async () => {
  need22();
  const { openQuestions } = chainModule;
  for (const id of assessedIds()) for (const lang of ["en", "de"]) {
    const r = (await runOf(id, lang)).score.result;
    const O = openQuestions(r), P = plainQuestions(r);
    check.deepEqual(O.questions.map(keyQ).sort(), P.questions.map(keyQ).sort(), `${id} ${lang}: the same questions`);
    for (const q of P.questions) {
      const o = O.questions.find((x) => keyQ(x) === keyQ(q));
      check.equal(o.priority, q.priority, `${id} ${lang} ${keyQ(q)}: priority`);
      check.ok(q.overall.every((v, i) => Math.abs(o.overall[i] - v) < 1e-9), `${id} ${lang} ${keyQ(q)}: range`);
      check.deepEqual(o.weakest, q.weakest.map((v) => (v === 99 || v === -1 ? null : v)), `${id} ${lang} ${keyQ(q)}: weakest`);
      if (q.each) check.ok(Math.abs(o.each[0] - q.each[0]) < 1e-9 && Math.abs(o.each[1] - q.each[1]) < 1e-9, `${id} ${lang}: each layer alone`);
    }
    check.equal(O.still, P.still, `${id} ${lang}: open fields that move no figure`);
    const rank = { high: 0, medium: 1, minor: 2 };
    check.ok(O.questions.every((q, i, a) => i === 0 || rank[a[i - 1].priority] <= rank[q.priority]), `${id} ${lang}: by priority`);
    check.ok(!O.questions.some((q) => q.kind === "layers" && q.layers.some((l) => r.layers[l].status === "not_applicable")), `${id} ${lang}: a layer that does not apply is no open question`);
  }
  const named = async (id) => { const r = (await runOf(id, "de")).score.result; return { r, O: chainModule.openQuestions(r) }; };
  {
    const { r, O } = await named("muk");
    const F = FIX22.open_questions.muk.questions[0];
    check.equal(O.questions.length, 1, "MUK: one open question");
    const q = O.questions[0];
    check.equal(q.kind, F.kind, "MUK: about the maker");
    check.equal(nameOf(r, q.ids[0]), F.block, "MUK: of the platform under ELSTER");
    check.equal(q.priority, F.priority, "MUK: medium");
    check.ok(q.overall.every((v, i) => Math.abs(v - F.overall[i]) < 1e-9), "MUK: 92 to at most 100");
    check.deepEqual(q.weakest, F.weakest, "MUK: weakest 2 up to 4");
    check.equal(q.canLower, F.can_lower, "MUK: cannot fall");
  }
  {
    const { r, O } = await named("fit-connect");
    for (const F of FIX22.open_questions["fit-connect"]) {
      const q = O.questions.find((x) => x.kind === F.kind && (F.block ? nameOf(r, x.ids[0]) === F.block : JSON.stringify(x.layers) === JSON.stringify(F.layers)));
      check.ok(q, `FIT-Connect: ${F.block || F.layers.join(", ")} is asked`);
      check.equal(q.priority, F.priority, `FIT-Connect: ${F.block || F.layers.join(", ")} priority`);
      check.ok(q.overall.every((v, i) => Math.abs(v - F.overall[i]) < 1e-9), `FIT-Connect: ${F.block || F.layers.join(", ")} range`);
    }
  }
  {
    const { r, O } = await named("online-ausweis");
    for (const F of FIX22.open_questions["online-ausweis"]) {
      const q = O.questions.find((x) => x.kind === F.kind && nameOf(r, x.ids[0]) === F.block);
      check.ok(q, `Online-Ausweis: ${F.block} is asked`);
      check.equal(q.priority, F.priority, `Online-Ausweis: ${F.block} high`);
      check.equal(q.weakest[1], F.weakest_low, `Online-Ausweis: ${F.block} can lower the weakest essential block to 0`);
      check.ok(q.exclusive[2] > (r.exclusive_non_eu ?? 0), `Online-Ausweis: ${F.block} can raise exclusive non-EU control`);
    }
  }
  {
    const { O } = await named("eudi-wallet");
    const F = FIX22.open_questions["eudi-wallet"];
    const q = O.questions.find((x) => x.kind === "layers");
    check.deepEqual(q.layers, F.layers, "d-you: three layers without evidence");
    check.equal(q.priority, F.priority, "d-you: high");
    check.ok(q.overall.every((v, i) => Math.abs(v - F.overall[i]) < 1e-9), "d-you: 33 to 83");
    check.ok(Math.abs(q.each[0] - F.each[0]) < 1e-9 && Math.abs(q.each[1] - F.each[1]) < 1e-9, "d-you: 50 to 75 each");
  }
});

// ---- summary ----------------------------------------------------------------------------------------------------------
let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}: ${r.what}${r.ok ? "" : `\n      ${r.error}`}`);
  if (r.ok) console.log(`FIGURES OK ${r.name}`); else failed += 1;
}
if (!results.length) { console.log("No case ran."); process.exit(1); }
if (failed) { console.log(`\n${failed} of ${results.length} cases failed.`); process.exit(1); }
if (ONLY.length === 0) console.log("FIGURES OK");
process.exit(0);
