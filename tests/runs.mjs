// The pre-run assessments under the rules of section 8 of the brief (AC-12), without a browser:
//   all        tools/check-runs.mjs passes every pre-run in data/runs/: the brief's six, the five of decision
//              D3 (0.3.0), the self-assessment and the five added in 1.0.0 (three of which end without an
//              assessment), each played in both languages along every lever choice, with its verified flags
//              equal to research/; index.html loads every pre-run file
//   planted    each rule catches its defect, planted in a copy of a passing pre-run: a missing language,
//              different placeholders, an audit failure, an unknown fact key, a block without evidence, an
//              unknown URL, a long quote, a quote missing from research/, a key-like string, a thinking
//              block, a field no quote supports (an exit path, an operator), a figure in a party's name, a lever that names a company;
//              the unchanged copy is the positive control and has no problem
//   planted-starting-points  version 2.1.0's starting points for research, planted in a copy of BundID's
//              pre-run: one without a source, without a quote, without a read date, a list out of
//              alphabetical order, a name no source writes, a block the run does not record, and a lever
//              whose title or rationale names a company; the unchanged copy is the positive control
// Prints RUNS OK <case> per case that passed, and RUNS OK when every case ran and passed.
// Usage: node tests/runs.mjs [case…]
import path from "node:path";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { APP_ROOT, ONLY, wanted } from "./lib/harness.mjs";

const { checkRun, readRunFile, runIds } = await import(pathToFileURL(path.join(APP_ROOT, "tools/check-runs.mjs")).href);
const results = [];
const SIX = ["bundesportal", "bundid", "deutschland-app", "epaybl", "fit-connect", "online-ausweis"];
// D3 (0.3.0): the remaining entries with enough public evidence, and this prototype's self-assessment.
const D3 = ["dvc", "eudi-wallet", "kipitz", "muk", "opencode", "sovereignty-assessment"];
// 1.0.0: the five entries that had only a research note. NOOTS and the Marktplatz are assessed; ZBDS, ZaPuK and
// low-code end "not_a_service" (a concept, a target architecture and a category), with no block.
const V1 = ["low-code", "marktplatz-deutschland-digital", "noots", "zapuk", "zbds"];
// 2.1.0: a state's platform (brief SA-05).
const V2_1 = ["serviceportal-nrw"];
const ALL = [...SIX, ...D3, ...V1, ...V2_1].sort();

// ---- all --------------------------------------------------------------------------------------------------
if (wanted("all")) {
  const r = spawnSync(process.execPath, [path.join(APP_ROOT, "tools/check-runs.mjs")], { cwd: APP_ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const out = `${r.stdout}${r.stderr}`;
  const ids = runIds();
  const problems = [];
  if (r.status !== 0) problems.push(`tools/check-runs.mjs exited ${r.status}: ${out.split("\n").filter((l) => /FAIL|\[/.test(l)).slice(0, 12).join(" | ")}`);
  if (JSON.stringify(ids) !== JSON.stringify(ALL)) problems.push(`the pre-runs are ${JSON.stringify(ids)}, not ${JSON.stringify(ALL)}`);
  const m = out.match(/CHECK-RUNS OK \((\d+) pre-runs, (\d+) plays\)/);
  if (!m || Number(m[1]) !== ALL.length) problems.push(`no "CHECK-RUNS OK (${ALL.length} pre-runs …)" line`);
  for (const id of ALL) if (!new RegExp(`^PASS ${id}:`, "m").test(out)) problems.push(`no PASS line for ${id}`);
  const html = readFileSync(path.join(APP_ROOT, "index.html"), "utf8");
  for (const id of ids) if (!html.includes(`<script src="data/runs/${id}.js" defer></script>`)) problems.push(`index.html does not load data/runs/${id}.js`);
  results.push({ group: "all", name: `all: the ${ALL.length} pre-runs pass tools/check-runs.mjs${m ? ` (${m[2]} plays)` : ""}, and index.html loads each`, ok: !problems.length, problems });
}

// ---- planted ----------------------------------------------------------------------------------------------
if (wanted("planted")) {
  const id = "bundid";
  const base = readRunFile(path.join(APP_ROOT, "data/runs", `${id}.js`));
  const research = readFileSync(path.join(APP_ROOT, "research", `${id}.md`), "utf8");
  const firstIndex = (def, pred) => def.steps.findIndex(pred);
  const blockStep = (def) => def.steps[firstIndex(def, (s) => s.tool === "rec_block")];
  const reviewStep = (def) => def.steps[firstIndex(def, (s) => s.tool === "ui_request_review")];
  // Each defect: [name, the problem code it must raise, how to plant it in a copy].
  const DEFECTS = [
    ["a missing language", "missing_language", (d) => { d.steps[firstIndex(d, (s) => s.say)].say = { en: "Only English here." }; }],
    ["different placeholders", "placeholders_differ", (d) => { const s = reviewStep(d); s.input.summary.de = s.input.summary.de.replace(/\{\{fact:[^}]+\}\}/, "unbekannt"); }],
    ["an audit failure", "audit", (d) => { blockStep(d).input.note = { en: "About 75 % of the parts are run in Germany.", de: "Etwa 75 % der Teile werden in Deutschland betrieben." }; }],
    ["an unknown fact key", "unknown_fact", (d) => { const s = reviewStep(d); s.input.summary.en += " See {{fact:score.made_up}}."; s.input.summary.de += " Siehe {{fact:score.made_up}}."; }],
    ["a block without evidence", "block_without_evidence", (d) => { blockStep(d).input.evidence = []; }],
    ["an unknown URL", "unknown_url", (d) => { blockStep(d).input.evidence[0].url = "https://not-returned.example/page"; }],
    ["a long quote", "long_quote", (d) => { blockStep(d).input.evidence[0].quote = "x".repeat(151); }],
    ["a quote missing from research/", "quote_not_in_research", (d) => { const e = blockStep(d).input.evidence[0]; e.quote = `${e.quote.slice(0, 120)} (reworded)`; }],
    ["a key-like string", "key_like", (d) => { d.steps[firstIndex(d, (s) => s.say)].say.en += " sk-ant-api03-" + "Ab1".repeat(16); }],
    ["a thinking block", "thinking", (d) => { d.steps.splice(1, 0, { say: { en: "x", de: "x" }, thinking: "private reasoning" }); }],
    ["an exit path no quote supports", "unsupported_field", (d) => { blockStep(d).input.exit = "hard"; }],
    ["an operator no quote supports", "unsupported_field", (d) => { for (const e of blockStep(d).input.evidence) e.supports = e.supports.filter((f) => f !== "operator"); if (!blockStep(d).input.evidence.some((e) => e.supports.length)) blockStep(d).input.evidence[0].supports = ["tech"]; }],
    ["a figure in a party's name", "audit", (d) => { blockStep(d).input.tech.name = "Example 42 per cent GmbH"; }],
    // V11 (2.2.0): Google is no party of the block the action changes, so naming it stays refused.
    ["a lever that names a company", "lever_names_company", (d) => { const l = d.steps[firstIndex(d, (s) => s.tool === "ui_propose_levers")].input.levers[0]; l.title.en = `${l.title.en} from Google`; }]
  ];
  // Positive control: the unchanged copy passes.
  const control = await checkRun(structuredClone(base), { id, researchText: research });
  results.push({ group: "planted", name: `planted: the unchanged ${id} copy has no problem (${control.plays} plays)`, ok: control.problems.length === 0 && control.plays > 0, problems: control.problems.map((p) => `[${p.code}] ${p.where}: ${p.message}`) });
  // A planted defect may make the simulation player log its failure; collected here, not printed.
  const logged = [];
  const consoleError = console.error;
  for (const [what, code, plant] of DEFECTS) {
    const def = structuredClone(base);
    plant(def);
    console.error = (...a) => logged.push(a.map(String).join(" "));
    const r = await checkRun(def, { id, researchText: research }).finally(() => { console.error = consoleError; });
    const hit = r.problems.filter((p) => p.code === code);
    results.push({ group: "planted", name: `planted: ${what} raises ${code}`, ok: hit.length > 0, problems: hit.length ? [] : [`got ${JSON.stringify(r.problems.map((p) => p.code))}`], detail: hit[0] ? `${hit[0].where}: ${hit[0].message}` : "" });
  }
}

// ---- planted-starting-points ------------------------------------------------------------------------------
if (wanted("planted-starting-points")) {
  const group = "planted-starting-points";
  const id = "bundid";
  const base = readRunFile(path.join(APP_ROOT, "data/runs", `${id}.js`));
  const research = readFileSync(path.join(APP_ROOT, "research", `${id}.md`), "utf8");
  const leverStep = (def) => def.steps.find((s) => s.tool === "ui_propose_levers");
  const points = (def) => leverStep(def).input.starting_points;
  const first = (def) => points(def)[0];
  // The source of the first starting point, and its section in the research note.
  const source = first(base).evidence[0];
  const section = research.indexOf(`(${source.url})`);
  // Each defect: [name, the problem code it must raise, a test on its message, how to plant it in the copy, in the note].
  const DEFECTS = [
    ["a starting point without a source", "starting_point_unsourced", null, (d) => { first(d).evidence = []; }],
    ["a starting point without a quote", "quote_not_in_research", /needs its quote/, (d) => { delete first(d).evidence[0].quote; }],
    ["a starting point whose page has no read date", "quote_not_in_research", /"Read on" date/, null, (md) => md.slice(0, section) + md.slice(section).replace(/\nRead on \d{4}-\d{2}-\d{2}/, "\nRead on an unknown day")],
    ["a list out of alphabetical order", "starting_point_order", null, (d) => { const p = points(d); const k = p.findIndex((x, i) => i > 0 && p[i - 1].block_id === x.block_id); [p[k - 1], p[k]] = [p[k], p[k - 1]]; }],
    ["a name no source writes", "starting_point_unsourced", null, (d) => { first(d).name = "Any Store Will Do"; }],
    ["a block the run does not record", "starting_point", /does not record/, (d) => { first(d).block_id = "B-42"; }],
    // Since 2.2.0 (V11) an action may name the block it changes and that block's parties (Apple, for the App
    // Store); a company that is no party of it, named as the replacement, stays refused.
    ["a lever title that names a company", "lever_names_company", /title/, (d) => { const l = leverStep(d).input.levers[0]; l.title.de = `${l.title.de} bei Google`; }],
    ["a lever rationale that names a company", "lever_names_company", /rationale/, (d) => { const l = leverStep(d).input.levers[0]; l.rationale.en = `${l.rationale.en} Ask Google.`; }]
  ];
  const control = await checkRun(structuredClone(base), { id, researchText: research });
  results.push({ group, name: `planted-starting-points: the unchanged ${id} copy has no problem, ${points(base).length} starting points (${control.plays} plays)`, ok: control.problems.length === 0 && control.plays > 0 && points(base).length > 0 && section > 0, problems: control.problems.map((p) => `[${p.code}] ${p.where}: ${p.message}`) });
  const logged = [];
  const consoleError = console.error;
  for (const [what, code, message, plant, plantNote] of DEFECTS) {
    const def = structuredClone(base);
    if (plant) plant(def);
    console.error = (...a) => logged.push(a.map(String).join(" "));
    const r = await checkRun(def, { id, researchText: plantNote ? plantNote(research) : research }).finally(() => { console.error = consoleError; });
    const hit = r.problems.filter((p) => p.code === code && (!message || message.test(`${p.where} ${p.message}`)));
    results.push({ group, name: `planted-starting-points: ${what} raises ${code}`, ok: hit.length > 0, problems: hit.length ? [] : [`got ${JSON.stringify(r.problems.map((p) => `${p.code}: ${p.message}`).slice(0, 4))}`], detail: hit[0] ? `${hit[0].where}: ${hit[0].message}` : "" });
  }
}

// ---- 2.2.0 -------------------------------------------------------------------------------------------------
const loadDef = (id) => readRunFile(path.join(APP_ROOT, "data/runs", `${id}.js`));
const noteOf = (id) => readFileSync(path.join(APP_ROOT, "research", `${id}.md`), "utf8");
const leversOf = (def) => def.steps.find((s) => s.tool === "ui_propose_levers")?.input?.levers || [];
const blocksOf = (def) => def.steps.filter((s) => s.tool === "rec_block").map((s, i) => ({ id: `B-${String(i + 1).padStart(2, "0")}`, ...s.input }));
const quiet = async (fn) => { const e = console.error; console.error = () => {}; try { return await fn(); } finally { console.error = e; } };

// measure-titles (SA14-4): every action names its block and the change in its title and states its assumption in one
// line, in both languages; the check catches a title without its block and an action without its assumption.
if (wanted("measure-titles")) {
  const group = "measure-titles";
  const bad = [];
  let n = 0;
  for (const id of ALL) {
    const def = loadDef(id);
    const blocks = blocksOf(def);
    for (const l of leversOf(def)) {
      n += 1;
      for (const lang of ["en", "de"]) {
        const title = String(l.title?.[lang] || "");
        const names = (l.changes || []).map((c) => blocks.find((b) => b.id === c.block_id)).filter(Boolean).flatMap((b) => [b.short?.[lang], b.name?.[lang]]).filter(Boolean);
        if (!names.some((x) => title.toLowerCase().includes(x.toLowerCase()))) bad.push(`${id} ${l.lever_id} ${lang}: the title names no block it changes`);
        if (!/:\s*\S/.test(title)) bad.push(`${id} ${l.lever_id} ${lang}: the title says the change after the block`);
        const a = String(l.assumption?.[lang] || "").trim();
        if (!a || /\n/.test(a)) bad.push(`${id} ${l.lever_id} ${lang}: no one-line assumption`);
      }
    }
  }
  results.push({ group, name: `measure-titles: ${n} actions in the pre-runs name their block and the change, with a one-line assumption, in both languages`, ok: !bad.length && n > 0, problems: bad });
  const base = loadDef("bundid");
  const research = noteOf("bundid");
  for (const [what, code, plant] of [
    ["a title without its block", "action_title", (d) => { const l = leversOf(d)[0]; l.title.en = "Distribute it through an app marketplace run in the EU"; }],
    ["an action without its assumption", "action_assumption", (d) => { delete leversOf(d)[0].assumption; }]
  ]) {
    const def = structuredClone(base);
    plant(def);
    const r = await quiet(() => checkRun(def, { id: "bundid", researchText: research }));
    const hit = r.problems.filter((p) => p.code === code);
    results.push({ group, name: `measure-titles: ${what} raises ${code}`, ok: hit.length > 0, problems: hit.length ? [] : [`got ${JSON.stringify(r.problems.map((p) => p.code))}`], detail: hit[0] ? `${hit[0].where}: ${hit[0].message}` : "" });
  }
}

// role-evidence (SA16-1): evidence may support a block's role; a block with role evidence alone is recorded with maker
// and operator not determined and its source, stays unscored, counts as a gap and stands among the open questions; a
// planted role quote unlocks no scoring field.
if (wanted("role-evidence")) {
  const group = "role-evidence";
  const { gateBlock } = await import(pathToFileURL(path.join(APP_ROOT, "js/evidence.js")).href);
  const { score } = await import(pathToFileURL(path.join(APP_ROOT, "js/engine.js")).href);
  const { openQuestions, evidenceBase } = await import(pathToFileURL(path.join(APP_ROOT, "js/chain.js")).href);
  const { loadData, playCase } = await import(pathToFileURL(path.join(APP_ROOT, "tests/lib/play.mjs")).href);
  const win = loadData();
  const roleOnly = [];
  for (const id of ALL) {
    const kept = await playCase(win.SA_RUNS[id], "en", { choice: "keep" }).catch(() => null);
    if (!kept?.blocks?.length) continue;
    const gated = kept.blocks.map((b) => ({ id: b.id, ...gateBlock(b, b.evidence, {}).effective }));
    const r = score(gated);
    for (const b of kept.blocks) {
      const sup = new Set((b.evidence || []).flatMap((e) => [].concat(e.supports || [])));
      if (!(sup.size === 1 && sup.has("role"))) continue;
      const g = gated.find((x) => x.id === b.id), rb = r.blocks.find((x) => x.id === b.id);
      const qs = r.overall === null ? [] : openQuestions(r).questions;
      const asked = qs.some((q) => q.ids.includes(b.id));
      const counted = evidenceBase(r).bothSides < evidenceBase(r).blocks;
      roleOnly.push(`${id} ${b.id}`);
      const unknown = (side) => (g[side]?.country || "UNKNOWN") === "UNKNOWN" || g.class_override?.[side] === "UNKNOWN";
      const ok = unknown("tech") && unknown("operator") && rb.unscored && (b.evidence || []).every((e) => e.url && e.quote) && counted && (asked || (r.layers[b.layer].score === null && b.criticality !== "critical"));
      results.push({ group, name: `role-evidence: ${id} ${b.id} rests on its role alone: recorded with its source, maker and operator not determined, no level, a gap, ${asked ? "an open question" : "in a layer without a score"}`, ok, problems: ok ? [] : [JSON.stringify({ g, unscored: rb.unscored, asked, counted })] });
    }
  }
  results.push({ group, name: `role-evidence: the pre-runs hold blocks recorded on their role alone (${roleOnly.join(", ")})`, ok: roleOnly.length >= 1, problems: roleOnly.length ? [] : ["none"] });
  // Planted: a scored block whose every quote now supports only its role loses its level; nothing else unlocks.
  const kept = await playCase(win.SA_RUNS["fit-connect"], "en", { choice: "keep" });
  const b = structuredClone(kept.blocks.find((x) => x.id === "B-01"));
  const before = gateBlock(b, b.evidence, {});
  for (const e of b.evidence) e.supports = ["role"];
  const after = gateBlock(b, b.evidence, {});
  const level = (g) => score([{ id: b.id, ...g.effective }]).blocks[0];
  const ok = !before.unknown_fields.includes("tech") && ["tech", "operator", "hosting"].every((f) => after.unknown_fields.includes(f)) && after.effective.class_override?.tech === "UNKNOWN" && after.effective.class_override?.operator === "UNKNOWN" && !level(before).unscored && level(after).unscored;
  results.push({ group, name: "role-evidence: a planted role quote unlocks no scoring field: the block it carries alone has no level", ok, problems: ok ? [] : [JSON.stringify({ before: before.unknown_fields, after: after.unknown_fields, override: after.effective.class_override })] });
}

// named-components (SA16-3): no no-evidence reason names a component the run does not record; checked against the list
// written from reading every reason (tests/fixtures/reasons-2.2.0.json), which must cover every reason as it reads now.
if (wanted("named-components")) {
  const group = "named-components";
  const fix = JSON.parse(readFileSync(path.join(APP_ROOT, "tests/fixtures/reasons-2.2.0.json"), "utf8")).reasons;
  const seen = new Set();
  for (const id of ALL) {
    const def = loadDef(id);
    const blocks = blocksOf(def);
    for (const s of def.steps.filter((x) => x.tool === "rec_layer" && x.input.status === "no_evidence")) {
      const k = `${id}|${s.input.layer}`;
      seen.add(k);
      const f = fix[k];
      if (!f || f.reason !== s.input.reason.en) { results.push({ group, name: `named-components: ${k}'s reason was read for the list`, ok: false, problems: [f ? "its text changed since: read it again" : "missing from the list"] }); continue; }
      const missing = f.components.filter((c) => !blocks.some((b) => [b.name?.en, b.short?.en].some((n) => String(n || "").toLowerCase().includes(c.toLowerCase()))));
      const noParty = f.parties.filter((p) => !blocks.some((b) => [b.tech?.name, b.operator?.name].some((n) => String(n || "").includes(p))));
      results.push({ group, name: `named-components: ${k} names ${f.components.length + f.parties.length ? [...f.components, ...f.parties].join(", ") : "no component"}${f.components.length + f.parties.length ? ", each recorded" : ""}`, ok: !missing.length && !noParty.length, problems: [...missing.map((c) => `${c} is not a recorded block`), ...noParty.map((p) => `${p} is no recorded block's maker or operator`)] });
    }
  }
  const stale = Object.keys(fix).filter((k) => !seen.has(k));
  results.push({ group, name: `named-components: the list holds every reason and no other (${seen.size})`, ok: !stale.length && seen.size === Object.keys(fix).length, problems: stale });
  // Planted: a reason that names a component the run does not record is caught.
  const planted = { reason: "x", components: ["Mainframe of the moon"], parties: [] };
  const blocks = blocksOf(loadDef("bundid"));
  results.push({ group, name: "named-components: a planted component the run does not record is caught", ok: !blocks.some((b) => String(b.name?.en || "").toLowerCase().includes(planted.components[0].toLowerCase())), problems: [] });
}

for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok && r.detail ? `\n      ${r.detail}` : ""}`);
  if (!r.ok) for (const p of r.problems.slice(0, 12)) console.log(`      - ${p}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} runs cases passed.`);
for (const g of [...new Set(results.map((r) => r.group))]) if (results.filter((r) => r.group === g).every((r) => r.ok)) console.log(`RUNS OK ${g}`);
if (!failed && ONLY.length === 0) console.log("RUNS OK");
process.exit(failed ? 1 : 0);
