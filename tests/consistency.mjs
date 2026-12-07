// Summaries and details never disagree (2.2.0, SA-19). Every assessed case in both languages: the claims each
// surface makes about the same facts are read as the page shows them, then compared with each other, never with
// the engine. The facts: the overall and its layer count; the weakest essential block's level, blocks and mark;
// exclusive non-EU control and its checked base; each block's level, provisional mark and criticality; each
// layer's status and the evidence base; each measure's before and after. The surfaces: the tiles, the story, the
// stage of every step, the agent's words, All services, Compare, comparable services, the memo, the report and
// the guide's figures. One planted contradiction of each kind must fail.
// Usage: node tests/consistency.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT, serveStatic, launchBrowser, NETWORK_NOISE } from "./lib/harness.mjs";

const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/catalogue.js"), "utf8"), box);
for (const f of fs.readdirSync(path.join(APP_ROOT, "data/runs"))) vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/runs", f), "utf8"), box);
const ENTRIES = (Array.isArray(box.window.SA_CATALOGUE) ? box.window.SA_CATALOGUE : box.window.SA_CATALOGUE.entries).filter((e) => box.window.SA_RUNS[e.id]);
const failures = [];
let checks = 0;
let plantedChecks = 0;
const expect = (ok, what, detail = "") => { checks += 1; if (/planted/.test(what)) plantedChecks += 1; if (!ok) failures.push(`${what}${detail ? `\n      ${String(detail).slice(0, 500)}` : ""}`); };

// ---- readers: each runs in the page and returns what one surface claims -------------------------------------
const READ_TILES = () => {
  const int = (s) => { const m = String(s || "").match(/\d+/); return m ? +m[0] : null; };
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const k = (id) => document.getElementById(id);
  const ids = (el) => [...(el?.querySelectorAll("[data-makeup^='block:']") || [])].map((b) => b.dataset.makeup.slice(6));
  // A line's blocks with the level its words give them (2.2.0: the lines say each level in words, "A and B, level 2
  // provisional, …; C, level 0"): { id: { level, provisional } }.
  const LEVEL = /(?:level|Stufe)\u00a0?\s*(\d+)(?:[\s\u00a0]*(provisional|vorläufig))?/;
  const lineBlocks = (line) => {
    const out = {};
    let pending = [];
    const w = document.createTreeWalker(line, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 1) { if (n.matches("[data-makeup^='block:']")) pending.push(n.dataset.makeup.slice(6)); continue; }
      if (n.parentElement?.closest("[data-makeup^='block:']")) continue;
      const m = n.data.match(LEVEL);
      if (m && pending.length) { for (const id of pending) out[id] = { level: +m[1], provisional: !!m[2] }; pending = []; }
    }
    return out;
  };
  const lineLevel = (line) => { const m = ws(line).replace(/^[^:]*:\s*/, "").match(LEVEL); return m ? { level: +m[1], provisional: !!m[2] || /(provisional|vorläufig)/.test(ws(line)) } : { level: null, provisional: false }; };
  const w = k("kpi-weakest"), x = k("kpi-exclusive");
  const wNote = ws(w.querySelector(".kpi-note"));
  const lines = [...w.querySelectorAll(".kpi-also-line")];
  const xLines = [...x.querySelectorAll(".kpi-also-line")];
  const xNote = ws(x.querySelector(".kpi-note"));
  const nc = xLines.filter((l) => l.dataset.kind === "unknown").map((l) => int(ws(l)))[0] || 0;
  const pct = ws(x.querySelector(".kpi-main")).match(/(\d+)\s*%/);
  const nums = (xNote.match(/\d+/g) || []).map(Number);
  // The tile leads with the weakest block of all (V1's alternative, 2.2.0). When that block is not essential, the
  // essential set stands in the second line: its hexagon, its blocks by name or "all 5"/"both", and the lead's
  // blocks count among those lower outside it.
  const essLine = lines.find((l) => l.dataset.kind === "essential");
  const lead = { level: int(ws(w.querySelector(".kpi-main"))), provisional: w.dataset.provisional === "true" };
  // The line's words: "Essential blocks: all 5 at level 4", "Lowest essential block: Drupal, level 3".
  const essText = essLine ? ws(essLine) : "";
  const essWords = essText.replace(/^[^:]*:\s*/, "");
  const essLvl = essLine ? lineLevel(essLine) : null;
  return {
    overall: int(ws(k("kpi-score").querySelector(".kpi-main"))), layers: int(ws(k("kpi-score").querySelector(".kpi-of"))),
    weakest: essLine ? {
      level: essLvl.level, provisional: essLvl.provisional,
      ids: ids(essLine),
      count: ids(essLine).length || (/^(beide|both)\b/i.test(essWords) ? 2 : int(essWords.replace(/^(alle|all)\s*/i, ""))),
      lower: Object.assign(Object.fromEntries(ids(w.querySelector(".kpi-note")).map((id) => [id, lead])), ...lines.filter((l) => l.dataset.kind === "lower").map(lineBlocks)),
      unscored: lines.filter((l) => l.dataset.kind === "unknown").flatMap((l) => ids(l)),
      lead: ids(w.querySelector(".kpi-note"))
    } : {
      level: lead.level, provisional: lead.provisional,
      ids: ids(w.querySelector(".kpi-note")),
      count: ids(w.querySelector(".kpi-note")).length || (/^(beide|both)\b/i.test(wNote) ? 2 : int(wNote)),
      lower: Object.assign({}, ...lines.filter((l) => l.dataset.kind === "lower").map(lineBlocks)),
      unscored: lines.filter((l) => l.dataset.kind === "unknown").flatMap((l) => ids(l)),
      lead: []
    },
    exclusive: {
      pct: pct ? +pct[1] : null,
      // "of the essential blocks: A, B and C · checked: 3 of 5" (2.2.0): the blocks run from outside the EU by name,
      // then the checked base; the ones it could not check apart.
      // "all 5 checked", "4 of 5 checked", "both checked", or one block "checked".
      ...(() => {
        const part = xNote.match(/(\d+) (?:of|von) (\d+) (?:checked|geprüft)/), all = xNote.match(/(?:all|alle) (\d+) (?:checked|geprüft)/);
        const n = part ? [+part[1], +part[2]] : all ? [+all[1], +all[1]] : /both checked|beide geprüft/.test(xNote) ? [2, 2] : /(checked|geprüft)$/.test(xNote) ? [1, 1] : [null, null];
        const hits = x.querySelectorAll(".kpi-note [data-makeup^='block:']").length;
        return { checked: n[0], hits, essential: n[1] };
      })(),
      notCheckable: nc,
      outside: Object.assign({}, ...xLines.filter((l) => l.dataset.kind === "outside").map(lineBlocks))
    }
  };
};

const READ_SCORE = () => {
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const ints = (s) => (String(s).match(/\d+/g) || []).map(Number);
  const title = ws(document.getElementById("story-title")).replace(/^(Kernbefund|Main finding)\s*/, "");
  const sum = ints(ws(document.querySelector(".sum-line")));
  const layers = [...document.querySelectorAll("#stage-body li.layer")].map((li) => {
    const b = li.querySelector("button.layer-score");
    return { layer: li.dataset.layer, status: li.dataset.status, score: b ? +ws(b) : null };
  });
  const cells = [...document.querySelectorAll("#stage-body .cell")].map((c) => {
    const lvl = c.querySelector(".lvl");
    return { id: c.dataset.block, name: ws(c.querySelector(".cell-name")), level: lvl.dataset.level === "gap" ? null : +lvl.dataset.level,
      provisional: lvl.dataset.provisional === "true", crit: ws(c.querySelector(".cell-crit")), marks: (c.dataset.marks || "").split(" ").filter(Boolean) };
  });
  return { title: ints(title)[0] ?? null, titleLayers: /von 6|of 6/.test(title) ? ints(title)[2] : null, sum: { overall: sum[0], layers: sum[1] }, layers, cells };
};

const READ_RESEARCH = () => {
  const own = (el) => (el ? [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("") : "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("#stage-body tr[data-layer]")].map((tr) => ({
    // A block's row is a block's; only a layer without blocks has a status here.
    layer: tr.dataset.layer, status: tr.querySelector(".block-name") ? null : tr.dataset.status || null, critical: tr.dataset.critical === "true",
    name: own(tr.querySelector(".block-name"))
  }));
};

const READ_REVIEW = () => {
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const own = (el) => (el ? [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("") : "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("#stage-body .review-block")].map((b) => {
    const lvl = b.querySelector(".lvl");
    const meta = ws(b.querySelector(".review-meta")).split(" · ");
    return { name: own(b.querySelector(".review-name")), level: lvl.dataset.level === "gap" ? null : +lvl.dataset.level, provisional: lvl.dataset.provisional === "true", crit: meta[1] || "" };
  });
};

const READ_RECOMMEND = () => {
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const ints = (s) => (String(s).match(/\d+/g) || []).map(Number);
  const cards = [...document.querySelectorAll("#stage-body .lever:not(.lever--keep)")].map((l) => {
    const dd = [...l.querySelectorAll(".lever-figures dd")].map(ws);
    return { title: ws(l.querySelector(".lever-title")).slice(0, 60), after: ints(dd[0])[0] ?? null, delta: (dd[0].match(/\(([+−-]\d+)\)/) || [])[1] || null, zero: l.dataset.zero === "true", open: l.querySelector(".lever-sum")?.dataset.makeup || null };
  });
  const comp = [...document.querySelectorAll("#stage-body .comp-item[data-case]")].map((li) => {
    const lvl = li.querySelector(".lvl");
    const score = ints(ws(li.querySelector(".comp-score")));
    return { id: li.dataset.case, overall: score[0], layers: score[1], weakest: lvl ? { level: lvl.dataset.level === "gap" ? null : +lvl.dataset.level, provisional: lvl.dataset.provisional === "true" } : null };
  });
  const title = ws(document.getElementById("story-title")).replace(/^(Kernbefund|Main finding)\s*/, "");
  return { cards, comp, title: ints(title) };
};

/** Opens a make-up by its key, reads it, closes it. */
async function readMakeup(page, key) {
  const ok = await page.evaluate((key) => { const b = document.querySelector(`[data-makeup="${key}"]`); if (!b) return false; b.click(); return true; }, key);
  if (!ok) return null;
  await page.waitForTimeout(80);
  const text = await page.evaluate(() => {
    const pop = document.getElementById("makeup");
    return { expr: [...pop.querySelectorAll(".mk-expr code")].map((c) => c.textContent), rules: [...pop.querySelectorAll(".mk-rule")].map((p) => p.textContent.replace(/\s+/g, " ")) };
  });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(40);
  return text;
}

const READ_OVERVIEW = () => {
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const exOf = (x) => {
    // "60 %: 3 of 5 essential blocks; 2 not checkable", "0 %: none of 4 essential blocks; all checked", or, where none
    // checked is run from outside the EU, "0 %: none of the 4 checked; 1 not checkable" (2.2.0): the checked base is
    // the essential blocks less those not checkable.
    const num = (re) => { const m = x.match(re); return m ? +m[1] : null; };
    const nc = num(/(\d+) (?:of them |of the \d+ |der \d+ )?(?:not checkable|nicht prüfbar)/);
    const part = num(/(?:none of the|keiner der) (\d+)/);
    if (part !== null) return { pct: num(/(\d+)\s*%/), essential: part + (nc ?? 0), checked: part };
    const essential = num(/(?:of|von) (\d+)/);
    const all = /all checked|alle geprüft/.test(x);
    return { pct: num(/(\d+)\s*%/), essential, checked: essential === null ? null : all ? essential : nc !== null ? essential - nc : null };
  };
  const ints = (s) => (String(s).match(/\d+/g) || []).map(Number);
  const out = {};
  for (const tr of document.querySelectorAll("#overview-body tr[data-case]")) {
    if (tr.dataset.live === "true") continue;
    const td = tr.querySelectorAll("td");
    const score = ints(ws(tr.querySelector(".ov-score")));
    const weakTd = td[2], exTd = td[4];
    const lvl = weakTd?.querySelector(".lvl");
    const ex = ws(exTd);
    out[tr.dataset.case] = {
      overall: score[0] ?? null, layers: score[1] ?? null,
      weakest: lvl ? { level: lvl.dataset.level === "gap" ? null : +lvl.dataset.level, provisional: lvl.dataset.provisional === "true" } : null,
      // "0 %: none of 5 essential blocks; 1 not checkable": 4 checked of the 5 essential blocks.
      exclusive: exOf(ex)
    };
  }
  return out;
};

const READ_COMPARE = () => {
  const exOf = (x) => {
    // "60 %: 3 of 5 essential blocks; 2 not checkable", "0 %: none of 4 essential blocks; all checked", or, where none
    // checked is run from outside the EU, "0 %: none of the 4 checked; 1 not checkable" (2.2.0): the checked base is
    // the essential blocks less those not checkable.
    const num = (re) => { const m = x.match(re); return m ? +m[1] : null; };
    const nc = num(/(\d+) (?:of them |of the \d+ |der \d+ )?(?:not checkable|nicht prüfbar)/);
    const part = num(/(?:none of the|keiner der) (\d+)/);
    if (part !== null) return { pct: num(/(\d+)\s*%/), essential: part + (nc ?? 0), checked: part };
    const essential = num(/(?:of|von) (\d+)/);
    const all = /all checked|alle geprüft/.test(x);
    return { pct: num(/(\d+)\s*%/), essential, checked: essential === null ? null : all ? essential : nc !== null ? essential - nc : null };
  };
  const ws = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const ints = (s) => (String(s).match(/\d+/g) || []).map(Number);
  const table = document.querySelector("#cmp-body table");
  if (!table) return {};
  const heads = [...table.querySelectorAll("thead th.cmp-case")].map((th) => th.dataset.key);
  const out = Object.fromEntries(heads.map((id) => [id, { layers: {} }]));
  for (const tr of table.querySelectorAll("tbody tr[data-figure], tbody tr[data-layer]")) {
    [...tr.querySelectorAll("td")].forEach((td, i) => {
      const id = heads[i];
      if (!id) return;
      const lvl = td.querySelector(".lvl");
      const n = ints(ws(td));
      const key = tr.dataset.figure;
      if (key === "score") { out[id].overall = n[0]; out[id].scored = n[1]; }
      else if (key === "weakest") out[id].weakest = lvl ? { level: lvl.dataset.level === "gap" ? null : +lvl.dataset.level, provisional: lvl.dataset.provisional === "true" } : null;
      else if (key === "exclusive") out[id].exclusive = exOf(ws(td));
      else if (tr.dataset.layer) out[id].layers[tr.dataset.layer] = td.querySelector(".cmp-score") ? +ws(td.querySelector(".cmp-score")) : null;
    });
  }
  return out;
};

// ---- the comparisons ----------------------------------------------------------------------------------------
const NUM = { de: "(\\d+)", en: "(\\d+)" };
/** The overall the agent's words state ("Der Gesamtwert ist 76", "The overall score is 76"). */
const overallSaid = (text, lang) => [...String(text).matchAll(lang === "de" ? /Der Gesamtwert (?:ist|liegt bei) (\d+)/g : /[Tt]he overall score is (\d+)/g)].map((m) => +m[1]);
/** A measure's after in the agent's words ("läge der Gesamtwert bei 84", "the overall score would be 84"). */
const afterSaid = (text, lang) => [...String(text).matchAll(lang === "de" ? /läge der Gesamtwert bei (\d+)/g : /overall score would (?:be|rise to) (\d+)/g)].map((m) => +m[1]);

function compare(c, lang) {
  const P = { overall: [], weakest: [], exclusive: [], blocks: [], layers: [], measures: [] };
  const say = (kind, ok, what) => { if (!ok) P[kind].push(what); };
  const T = c.tiles, S = c.score;
  // 1 The overall and its layer count.
  const scored = S.layers.filter((l) => l.score !== null);
  const mean = scored.length ? Math.round(scored.reduce((a, l) => a + l.score, 0) / scored.length) : null;
  say("overall", T.overall === S.title, `tile ${T.overall} vs Score's title ${S.title}`);
  say("overall", T.overall === S.sum.overall && T.layers === S.sum.layers, `tile ${T.overall} on ${T.layers} vs the sum line ${S.sum.overall} of ${S.sum.layers}`);
  say("overall", Math.abs(T.overall - mean) <= 1 && T.layers === scored.length, `tile ${T.overall} on ${T.layers} vs the layers on Score: mean ${mean} of ${scored.length}`);
  if (S.titleLayers !== null) say("overall", S.titleLayers === T.layers, `tile's ${T.layers} layers vs the title's ${S.titleLayers}`);
  for (const [where, x] of Object.entries(c.elsewhere)) if (x) say("overall", x.overall === T.overall && (x.layers === undefined || x.layers === null || x.layers === T.layers), `tile ${T.overall} on ${T.layers} vs ${where} ${x.overall} on ${x.layers}`);
  for (const n of c.said.overall) say("overall", n === T.overall, `tile ${T.overall} vs the agent's words: ${n}`);
  // 2 The weakest essential block: its level, the blocks it covers, its mark.
  const ess = S.cells.filter((x) => /^(unverzichtbar|essential)$/.test(x.crit) && x.level !== null);
  const min = ess.length ? Math.min(...ess.map((x) => x.level)) : null;
  const marked = S.cells.filter((x) => x.marks.includes("weakest"));
  say("weakest", T.weakest.level === min, `tile level ${T.weakest.level} vs the lowest essential level on Score ${min}`);
  say("weakest", marked.length === T.weakest.count && marked.every((x) => x.level === T.weakest.level), `tile covers ${T.weakest.count} vs ${marked.length} marked on Score (${marked.map((x) => `${x.id}:${x.level}`).join(", ")})`);
  if (T.weakest.ids.length) say("weakest", T.weakest.ids.every((id) => marked.some((x) => x.id === id)), `tile names ${T.weakest.ids} but Score marks ${marked.map((x) => x.id)}`);
  say("weakest", T.weakest.provisional === (marked.length > 0 && marked.every((x) => x.provisional)), `tile provisional ${T.weakest.provisional} vs Score's marked blocks`);
  for (const [id, b] of Object.entries(T.weakest.lower)) {
    const cell = S.cells.find((x) => x.id === id);
    say("weakest", cell && cell.level === b.level && cell.provisional === b.provisional && cell.marks.includes("lower"), `tile's lower ${id} ${b.level}${b.provisional ? "p" : ""} vs Score ${cell ? `${cell.level}${cell.provisional ? "p" : ""} ${cell.marks}` : "none"}`);
  }
  // The tile leads with the lowest level of all blocks on Score (V1's alternative, 2.2.0).
  const scoredCells = S.cells.filter((x) => x.level !== null);
  const minAll = scoredCells.length ? Math.min(...scoredCells.map((x) => x.level)) : null;
  if (T.weakest.lead.length) say("weakest", T.weakest.lead.every((id) => S.cells.find((x) => x.id === id)?.level === minAll), `the tile leads with ${T.weakest.lead} but the lowest level on Score is ${minAll}`);
  else if (T.weakest.level !== null) say("weakest", T.weakest.level === minAll, `the tile leads with the essential level ${T.weakest.level} but the lowest level on Score is ${minAll}`);
  const lowerOnScore = S.cells.filter((x) => x.marks.includes("lower")).map((x) => x.id);
  say("weakest", lowerOnScore.every((id) => id in T.weakest.lower), `Score marks lower ${lowerOnScore} but the tile names ${Object.keys(T.weakest.lower)}`);
  for (const [where, x] of Object.entries(c.elsewhere)) if (x?.weakest !== undefined && T.weakest.level !== null) say("weakest", x.weakest && x.weakest.level === T.weakest.level && x.weakest.provisional === T.weakest.provisional, `tile ${T.weakest.level}${T.weakest.provisional ? "p" : ""} vs ${where} ${x.weakest ? `${x.weakest.level}${x.weakest.provisional ? "p" : ""}` : "none"}`);
  // 3 Exclusive non-EU control and its base.
  const essAll = S.cells.filter((x) => /^(unverzichtbar|essential)$/.test(x.crit));
  say("exclusive", T.exclusive.essential === essAll.length, `tile's base of ${T.exclusive.essential} vs ${essAll.length} essential blocks on Score`);
  for (const [id, b] of Object.entries(T.exclusive.outside)) {
    const cell = S.cells.find((x) => x.id === id);
    say("exclusive", cell && cell.level === b.level && !/^(unverzichtbar|essential)$/.test(cell.crit), `tile's outside ${id} at ${b.level} vs Score ${cell ? `${cell.level} ${cell.crit}` : "none"}`);
  }
  for (const [where, x] of Object.entries(c.elsewhere)) if (x?.exclusive && T.exclusive.pct !== null) say("exclusive", x.exclusive.pct === T.exclusive.pct && x.exclusive.checked === T.exclusive.checked && x.exclusive.essential === T.exclusive.essential, `tile ${T.exclusive.pct} % checked ${T.exclusive.checked} of ${T.exclusive.essential} vs ${where} ${x.exclusive.pct} % checked ${x.exclusive.checked} of ${x.exclusive.essential}`);
  // 4 Each block's level, provisional mark and criticality, by name.
  for (const r of c.review) {
    const cell = S.cells.find((x) => x.name === r.name);
    say("blocks", cell && cell.level === r.level && cell.provisional === r.provisional && cell.crit === r.crit, `Your review's ${r.name}: ${r.level}${r.provisional ? "p" : ""} ${r.crit} vs Score ${cell ? `${cell.level}${cell.provisional ? "p" : ""} ${cell.crit}` : "none"}`);
  }
  for (const r of c.research.filter((x) => x.name)) {
    const cell = S.cells.find((x) => x.name === r.name);
    say("blocks", cell && (/^(unverzichtbar|essential)$/.test(cell.crit)) === r.critical, `Research's ${r.name.slice(0, 40)} ${r.critical ? "essential" : "not essential"} vs Score ${cell ? cell.crit : "none"}`);
  }
  for (const b of c.report) {
    const cell = S.cells.find((x) => x.id === b.id);
    say("blocks", cell && cell.level === b.level && cell.provisional === b.provisional, `the report's ${b.id} ${b.level}${b.provisional ? "p" : ""} vs Score ${cell ? `${cell.level}${cell.provisional ? "p" : ""}` : "none"}`);
  }
  // 5 Each layer's status and the evidence base.
  for (const l of S.layers) {
    const rows = c.research.filter((x) => x.layer === l.layer);
    const none = rows.find((x) => x.status);
    if (l.score === null) say("layers", !rows.length || none || rows.every((x) => !x.name || S.cells.some((y) => x.name === y.name && y.level === null)), `Score's ${l.layer} has no score; Research shows ${rows.length} rows`);
    else say("layers", rows.length && !none, `Score's ${l.layer} scores ${l.score}; Research shows it ${none ? none.status : "without rows"}`);
    if (c.compare && l.layer in c.compare.layers) say("layers", c.compare.layers[l.layer] === l.score, `Score's ${l.layer} ${l.score} vs Compare ${c.compare.layers[l.layer]}`);
  }
  if (c.base) {
    const both = S.cells.filter((x) => x.level !== null && !x.provisional).length;
    say("layers", c.base.layers === scored.length && c.base.both === both && c.base.blocks === S.cells.length, `evidence base ${c.base.layers} layers, ${c.base.both} of ${c.base.blocks} blocks vs Score's ${scored.length} layers, ${both} of ${S.cells.length}`);
  }
  // 6 Each measure's before and after.
  for (const m of c.measures) {
    say("measures", m.before === T.overall, `${m.title}: before ${m.before} vs the tile's ${T.overall}`);
    say("measures", m.arith === null || m.arith === m.after, `${m.title}: card ${m.after} vs its arithmetic ${m.arith}`);
    if (m.delta) say("measures", m.after - T.overall === Number(m.delta.replace("−", "-")), `${m.title}: ${m.after} − ${T.overall} vs the card's ${m.delta}`);
  }
  const effective = c.measures.filter((m) => !m.zero && m.after > T.overall);
  if (effective.length === 1) say("measures", c.recommendTitle.includes(effective[0].after) && c.recommendTitle.includes(T.overall), `Recommend's title ${c.recommendTitle} vs ${T.overall} → ${effective[0].after}`);
  for (const n of c.said.after) say("measures", c.measures.some((m) => m.after === n), `the agent's words say ${n}; the cards say ${c.measures.map((m) => m.after)}`);
  if (c.approved) say("measures", c.approved.tile === null || c.measures.some((m) => m.after === c.approved.tile), `after approval the tile says ${c.approved.tile}; the cards ${c.measures.map((m) => m.after)}`);
  if (c.approved?.memo) say("measures", c.approved.memo.before === T.overall && c.measures.some((m) => m.after === c.approved.memo.after), `the memo says ${c.approved.memo.before} → ${c.approved.memo.after}; the tile ${T.overall}, the cards ${c.measures.map((m) => m.after)}`);
  return P;
}

// ---- the run ---------------------------------------------------------------------------------------------
async function go(page, step) {
  await page.evaluate(async (step) => {
    const s = window.sovereignty;
    if (step >= 3 && s.S.run.review && !s.S.run.reviewed) { s.act("confirm"); await new Promise((r) => setTimeout(r, 80)); }
    s.go(Math.min(step, s.S.view.steps.findLastIndex((st) => st.ready)), { focus: false });
  }, step);
  await page.waitForTimeout(60);
}

const server = await serveStatic(APP_ROOT, 8300 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();
let read = 0;
for (const lang of ["en", "de"]) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort("blockedbyclient"));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  await page.goto(`${server.base}?lang=${lang}&guide=0`);
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  // All services, once every case has played.
  await page.waitForFunction(() => document.getElementById("overview-open") && !document.getElementById("overview-open").disabled, null, { timeout: 30000 }).catch(() => {});
  await page.evaluate(() => window.sovereignty.openOverview());
  await page.waitForTimeout(200);
  const overview = await page.evaluate(READ_OVERVIEW);
  await page.keyboard.press("Escape");
  const claims = {};
  const assessed = [];
  for (const e of ENTRIES) {
    await page.evaluate(async (id) => { const s = window.sovereignty; await s.openCase(window.SA_CATALOGUE.entries.find((x) => x.id === id), 0); s.pause(); }, e.id);
    if (!(await page.evaluate(() => { const r = window.sovereignty.S.run; return !r.notService && r.score?.result?.overall !== null && r.score?.result?.overall !== undefined; }))) continue;
    assessed.push(e.id);
    const said = { overall: [], after: [] };
    const listen = async () => { const t = await page.evaluate(() => document.getElementById("agent-text").textContent); said.overall.push(...overallSaid(t, lang)); said.after.push(...afterSaid(t, lang)); };
    await go(page, 1); await listen();
    const research = await page.evaluate(READ_RESEARCH);
    await go(page, 2); await listen();
    const tiles = await page.evaluate(READ_TILES);
    const score = await page.evaluate(READ_SCORE);
    const ov = await readMakeup(page, "overall");
    const baseText = ov?.rules.find((r) => /\d+ (von|of) 6/.test(r)) || "";
    const bn = (baseText.match(/\d+/g) || []).map(Number);
    const base = baseText ? { layers: bn[0], both: bn[bn.length - 2], blocks: bn[bn.length - 1] } : null;
    await go(page, 3); await listen();
    const review = await page.evaluate(READ_REVIEW);
    await go(page, 4); await listen();
    const rec = await page.evaluate(READ_RECOMMEND);
    const measures = [];
    for (const m of rec.cards) {
      const a = m.open ? await readMakeup(page, m.open) : null;
      const code = a?.expr.join(" ") || "";
      const nums = (code.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => Math.round(Number(x.replace(",", "."))));
      measures.push({ ...m, before: tiles.overall, arith: nums.length ? nums[nums.length - 1] : null });
    }
    for (const x of rec.comp) if (x.id !== e.id) (claims[x.id] ||= { comparable: [] }).comparable = [...((claims[x.id] || {}).comparable || []), x];
    // The report, its placeholders filled as the page fills the agent's words.
    const report = await page.evaluate(async () => {
      const r = window.sovereignty.S.run.report;
      if (!r) return { blocks: [], text: "" };
      const { renderFacts } = await import("./js/facts.js");
      const md = typeof r.markdown === "string" ? r.markdown : (r.markdown?.[document.documentElement.lang] || r.markdown?.en || "");
      return { blocks: (r.closing?.blocks || []).map((b) => ({ id: b.id, level: b.level, provisional: !!b.partly_unknown })), text: renderFacts(md, r.values || {}, r.lang) };
    });
    said.overall.push(...overallSaid(report.text, lang));
    // Approving the first item: the tile then says what the measure would give.
    let approved = null;
    if (rec.cards.length) {
      await page.evaluate(() => window.sovereignty.act("approve"));
      await page.waitForTimeout(120);
      const note = await page.evaluate(() => document.querySelector("#kpi-score .kpi-note")?.textContent || "");
      const n = note.match(/\d+/);
      // The memo the agent drafts for it states the overall before and after.
      await page.waitForFunction(() => document.querySelector("#stage-body .memo-figures dd"), null, { timeout: 4000 }).catch(() => {});
      const memo = await page.evaluate(() => document.querySelector("#stage-body .memo-figures dd")?.textContent || "");
      const mm = (memo.match(/\d+/g) || []).map(Number);
      approved = { tile: n ? +n[0] : null, memo: mm.length >= 2 ? { before: mm[0], after: mm[mm.length - 1] } : null };
    }
    claims[e.id] = { ...(claims[e.id] || {}), tiles, score, research, review, base, measures, said, report: report.blocks, recommendTitle: rec.title, approved };
    read += 5;
  }
  // Compare: each case beside the next one, read once per pair.
  for (let i = 0; i < assessed.length; i += 2) {
    const pair = [assessed[i], assessed[i + 1] || assessed[0]];
    await page.evaluate((keys) => window.sovereignty.openCompare(keys), pair);
    await page.waitForTimeout(150);
    const cmp = await page.evaluate(READ_COMPARE);
    for (const id of pair) if (cmp[id] && claims[id]) claims[id].compare = cmp[id];
    await page.keyboard.press("Escape");
  }
  // The guide's figures are BundID's.
  const fig = await page.evaluate((lang) => Object.fromEntries([...document.querySelectorAll(`#guide-${lang} [data-fig]`)].map((el) => [el.dataset.fig, el.textContent.replace(/\s+/g, " ").trim()])), lang);
  for (const id of assessed) {
    const c = claims[id];
    c.elsewhere = {
      "All services": overview[id] || null,
      Compare: c.compare ? { overall: c.compare.overall, layers: c.compare.scored, weakest: c.compare.weakest, exclusive: c.compare.exclusive } : null,
      ...Object.fromEntries((c.comparable || []).map((x, i) => [`comparable services (${i + 1})`, { overall: x.overall, layers: x.layers, weakest: x.weakest }])),
      ...(id === "bundid" ? { "the guide": { overall: Number(fig.score), layers: Number((fig.layers || "").match(/\d+/)?.[0]) } } : {})
    };
    const P = compare(c, lang);
    for (const [kind, list] of Object.entries(P)) expect(!list.length, `${lang} ${id}: every surface agrees on ${kind}`, list.join(" | "));
  }
  expect(assessed.length === 15, `${lang}: all fifteen assessed cases read`, assessed.join(", "));
  const withCards = assessed.filter((id) => claims[id].measures.length);
  expect(withCards.every((id) => claims[id].approved?.memo), `${lang}: the memo's figures were read for every case with a measure`, withCards.filter((id) => !claims[id].approved?.memo).join(", "));

  // ---- planted contradictions, one per kind, on FIT-Connect's claims as read -------------------------------
  const base = claims["fit-connect"];
  const clone = () => JSON.parse(JSON.stringify(base));
  const plants = {
    overall: (c) => { c.tiles.overall += 1; },
    weakest: (c) => { c.score.cells.find((x) => x.marks.includes("weakest")).marks = []; },
    exclusive: (c) => { c.elsewhere["All services"].exclusive.checked -= 1; },
    blocks: (c) => { c.review[0].provisional = !c.review[0].provisional; },
    layers: (c) => { c.base.both += 1; },
    measures: (c) => { c.measures[0].arith = c.measures[0].after + 1; },
    memo: (c) => { c.approved.memo = { before: c.tiles.overall, after: c.measures[0].after + 2 }; }
  };
  for (const [kind, plant] of Object.entries(plants)) {
    const c = clone();
    plant(c);
    expect(compare(c, lang)[kind === "memo" ? "measures" : kind].length > 0, `${lang}: a planted contradiction in ${kind} is caught`);
  }
  // And one planted in the page itself: a tile that says another overall.
  await page.evaluate(async () => { const s = window.sovereignty; await s.openCase(window.SA_CATALOGUE.entries.find((x) => x.id === "fit-connect"), 0); s.pause(); });
  await go(page, 2);
  await page.evaluate(() => { const el = document.querySelector("#kpi-score .kpi-main"); el.textContent = String(Number(el.textContent) + 3); });
  const planted = { ...clone(), tiles: await page.evaluate(READ_TILES) };
  expect(compare(planted, lang).overall.length > 0, `${lang}: a tile changed on the page is caught`);
  expect(!errors.length, `${lang}: no error on the page`, errors.join(" | "));
  await ctx.close();
}
await browser.close();
await server.close();
// The planted faults first: each must be caught, whatever else fails.
if (plantedChecks > 0 && !failures.some((f) => /planted/.test(f))) console.log("CONSISTENCY OK planted");
if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join("\n"));
  console.log(`\n${failures.length} of ${checks} checks failed.`);
  process.exit(1);
}
console.log(`${checks} checks passed: ${read} steps read in fifteen cases and both languages, six kinds of claim, eight planted contradictions per language.`);
console.log("CONSISTENCY OK all");
