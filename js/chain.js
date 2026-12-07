// The figures version 2.1.0 shows beside the engine's, derived from score()'s result alone: the lowest
// level in the chain and the blocks below the weakest critical link, the critical blocks no source could
// score, each block's make-up, each layer's arithmetic and the overall mean, the blocks that need an
// alternative, and the comparable services of a function group. js/engine.js stays as it is: these read
// its result and change no rule (method 1.0). Pure module, shared by the page and the tests; it computes,
// js/story.js words, js/view.js draws.
// Version 2.2.0 adds what a reader needs to tell a finding from a gap: each block's sides (a level a missing
// side sets is provisional), the weakest essential block with the blocks it covers, the checked base of
// exclusive non-EU control, the evidence base, a measure's arithmetic, and the open questions with what
// their answers could change, all through score() and whatIf() on copies of the blocks.

import { LAYERS, WEIGHTS, techLevel, opLevel, score, whatIf } from "./engine.js";

const layerAt = (l) => { const i = LAYERS.indexOf(l); return i < 0 ? LAYERS.length : i; };
/** Lowest level first, then the layers' order, then the block id. */
export const byLevel = (a, b) => a.level - b.level || layerAt(a.layer) - layerAt(b.layer) || String(a.id).localeCompare(String(b.id));
const byLayer = (a, b) => layerAt(a.layer) - layerAt(b.layer) || String(a.id).localeCompare(String(b.id));
const isScored = (b) => !b.unscored && b.level !== null && b.level !== undefined;

/**
 * The links of the chain: { weakest, lowest, lower, unknownCritical, noWeak }.
 * weakest: the engine's weakest critical link { id, level, ties }, or null without a scored critical block.
 * lowest: the lowest scored level { id, level, critical }, a critical block first on a tie.
 * lower: the scored blocks below the weakest critical link, lowest first; none of them is critical.
 * unknownCritical: the ids of critical blocks whose maker and operator no source names.
 * noWeak: nothing lower and nothing unknown.
 */
export function links(result) {
  if (!result) return null;
  const blocks = result.blocks || [];
  const scored = blocks.filter(isScored);
  const weakest = result.weakest ? { id: result.weakest.block_id, level: result.weakest.level, ties: result.weakest.ties } : null;
  const sorted = [...scored].sort((a, b) => a.level - b.level || (a.criticality === "critical" ? 0 : 1) - (b.criticality === "critical" ? 0 : 1) || byLayer(a, b));
  const lowest = sorted[0] ? { id: sorted[0].id, level: sorted[0].level, critical: sorted[0].criticality === "critical" } : null;
  // Without a scored critical block there is no link to be below; the lowest block still shows.
  const lower = weakest ? scored.filter((b) => b.level < weakest.level && b.criticality !== "critical").sort(byLevel).map((b) => ({ id: b.id, level: b.level, criticality: b.criticality })) : [];
  const unknownCritical = blocks.filter((b) => !isScored(b) && b.criticality === "critical").sort(byLayer).map((b) => b.id);
  return { weakest, lowest, lower, unknownCritical, noWeak: !lower.length && !unknownCritical.length };
}

/**
 * A block's make-up: who makes it and the level that gives, who runs it and where it is hosted and the
 * level that gives, and the rule that sets the block's level: "lower" (the lower of the two), "capped" (one
 * side not in the sources: the other, at most 2) or "unscored" (neither side in the sources).
 */
export function makeup(block) {
  const licence = block.scored?.licence ?? block.licence ?? "unknown";
  const hosting = block.scored?.hosting ?? block.hosting ?? "UNKNOWN";
  const tech = techLevel(block.tech_class, licence);
  const op = opLevel(block.operator_class, hosting);
  const rule = tech === null && op === null ? "unscored" : tech === null || op === null ? "capped" : "lower";
  return {
    tech: { cls: block.tech_class || "UNKNOWN", licence, level: tech },
    op: { cls: block.operator_class || "UNKNOWN", hosting, level: op },
    rule,
    level: rule === "unscored" ? null : block.level
  };
}

/**
 * A layer's arithmetic: { layer, score, status, terms: [{ id, level, weight, criticality }], weights, value }.
 * value = 25 × Σ(level × weight) ÷ Σ weights over the layer's scored blocks; null without one.
 */
export function layerSum(result, layer) {
  const L = result?.layers?.[layer] || { score: null, status: "open" };
  const terms = (result?.blocks || []).filter((b) => b.layer === layer && isScored(b)).sort(byLayer)
    .map((b) => ({ id: b.id, level: b.level, weight: WEIGHTS[b.criticality] ?? 0, criticality: b.criticality }));
  const weights = terms.reduce((s, t) => s + t.weight, 0);
  const value = terms.length && weights > 0 ? (25 * terms.reduce((s, t) => s + t.level * t.weight, 0)) / weights : null;
  return { layer, score: L.score, status: L.status, terms, weights, value };
}

/** The overall score as the mean of the layer scores: { score, layers: [{ layer, score }], left: [{ layer, status }] }. */
export function overallSum(result) {
  const layers = LAYERS.filter((l) => result?.layers?.[l]?.score !== null && result?.layers?.[l]?.score !== undefined).map((l) => ({ layer: l, score: result.layers[l].score }));
  // A layer left out that holds blocks no source gives a maker or operator says so, as Research does (SA-16).
  const left = LAYERS.filter((l) => !layers.some((x) => x.layer === l)).map((l) => ({ layer: l, status: (result?.blocks || []).some((b) => b.layer === l) && result?.layers?.[l]?.status !== "not_applicable" ? "recognised" : result?.layers?.[l]?.status || "open" }));
  return { score: result?.overall ?? null, layers, left };
}

/**
 * The blocks an alternative is asked for, lowest first: the weakest critical link when below level 4,
 * every block below it, and every block at level 0 or 1.
 */
export function weakBlocks(result) {
  const L = links(result);
  if (!L) return [];
  const scored = (result.blocks || []).filter(isScored);
  const ids = new Set();
  if (L.weakest && L.weakest.level < 4) ids.add(L.weakest.id);
  for (const x of L.lower) ids.add(x.id);
  for (const b of scored) if (b.level <= 1) ids.add(b.id);
  return scored.filter((b) => ids.has(b.id)).sort(byLevel).map((b) => b.id);
}

/**
 * The comparable services of an entry: the other assessed services of its function group, best first.
 * entries: the catalogue's entries; scores: { [id]: { overall, layers, weakest? } or { notService: true } }.
 */
export function comparable(entries, scores, id) {
  const me = (entries || []).find((e) => e.id === id);
  if (!me || !me.group || me.group === "self") return [];
  return entries
    .filter((e) => e.id !== id && e.group === me.group && scores?.[e.id] && !scores[e.id].notService && scores[e.id].overall !== null && scores[e.id].overall !== undefined)
    .map((e) => ({ id: e.id, overall: scores[e.id].overall, layers: scores[e.id].layers, na: scores[e.id].na ?? 0, weakest: scores[e.id].weakest ?? null, range: scores[e.id].range ?? null }))
    .sort((a, b) => b.overall - a.overall || a.id.localeCompare(b.id));
}

// ---- version 2.2.0 ------------------------------------------------------------------------------------------------
const EUROPEAN = new Set(["DE", "EU"]);
const nonEu = (cls) => !!cls && cls !== "UNKNOWN" && !EUROPEAN.has(cls);
const licenceOf = (b) => b.scored?.licence ?? b.licence ?? "unknown";
const hostingOf = (b) => b.scored?.hosting ?? b.hosting ?? "UNKNOWN";
const missingOf = (b) => {
  const maker = (b.tech_class || "UNKNOWN") === "UNKNOWN", operator = (b.operator_class || "UNKNOWN") === "UNKNOWN";
  return maker && operator ? "both" : maker ? "maker" : operator ? "operator" : null;
};

/**
 * A block's sides: { provisional, unscored, missing, unknownLicence, unknownHosting }. A level set by a missing
 * side is provisional (method 1.0's cap at 2); missing names that side ("maker", "operator", or "both" for a block
 * without a level).
 */
export function sides(block) {
  return {
    provisional: !!block.partly_unknown,
    unscored: !!block.unscored,
    missing: missingOf(block),
    unknownLicence: licenceOf(block) === "unknown",
    unknownHosting: hostingOf(block) === "UNKNOWN"
  };
}

/**
 * The weakest essential block, as the tile shows it: { level, engineLevel, covered, essential, provisional,
 * unscored, lower, noWeak }. covered: the scored essential blocks at the lowest level; essential: how many
 * essential blocks have a level; provisional: every covered block's level is set by a missing side; unscored:
 * the essential blocks without a level; lower: the scored blocks below that level, none of them essential.
 */
export function essentialTile(result) {
  const blocks = result?.blocks || [];
  const scored = blocks.filter(isScored);
  const essential = scored.filter((b) => b.criticality === "critical");
  const level = essential.length ? Math.min(...essential.map((b) => b.level)) : null;
  const covered = level === null ? [] : essential.filter((b) => b.level === level).sort(byLayer).map((b) => b.id);
  const provisional = covered.length > 0 && covered.every((id) => blocks.find((b) => b.id === id).partly_unknown);
  const lower = level === null ? [] : scored.filter((b) => b.criticality !== "critical" && b.level < level).sort(byLevel)
    .map((b) => ({ id: b.id, level: b.level, criticality: b.criticality, provisional: !!b.partly_unknown, missing: missingOf(b) }));
  const unscored = blocks.filter((b) => !isScored(b) && b.criticality === "critical").sort(byLayer).map((b) => b.id);
  return { level, engineLevel: result?.weakest ? result.weakest.level : null, covered, essential: essential.length, provisional, unscored, lower, noWeak: !lower.length && !unscored.length };
}

/**
 * Exclusive non-EU control with what it checked: { share, essential, checked, hits, notCheckable, outside }.
 * share: method 1.0's share as the engine computes it; checked: essential blocks with a level whose operator a
 * source names; hits: those at level 0 or 1; notCheckable: essential blocks whose operator no source names, never
 * counted as passed here; outside: blocks run from outside the EU that are not essential, with their levels.
 */
export function exclusiveBase(result) {
  const blocks = result?.blocks || [];
  const essential = blocks.filter((b) => b.criticality === "critical");
  const checked = essential.filter((b) => isScored(b) && (b.operator_class || "UNKNOWN") !== "UNKNOWN").sort(byLayer);
  return {
    share: result?.exclusive_non_eu ?? null,
    essential: essential.length,
    checked: checked.map((b) => b.id),
    hits: checked.filter((b) => b.level <= 1).map((b) => b.id),
    notCheckable: essential.filter((b) => (b.operator_class || "UNKNOWN") === "UNKNOWN").sort(byLayer).map((b) => ({ id: b.id, missing: missingOf(b) })),
    outside: blocks.filter((b) => b.criticality !== "critical" && isScored(b) && nonEu(b.operator_class)).sort(byLevel).map((b) => ({ id: b.id, level: b.level, criticality: b.criticality }))
  };
}

/** The evidence base in place of a coverage percentage: { layers, blocks, bothSides }. */
export function evidenceBase(result) {
  const blocks = result?.blocks || [];
  return {
    layers: LAYERS.filter((l) => result?.layers?.[l]?.score !== null && result?.layers?.[l]?.score !== undefined).length,
    blocks: blocks.length,
    bothSides: blocks.filter((b) => !missingOf(b)).length
  };
}

/** The blocks the engine scored, as inputs for score() and whatIf() on copies. */
export const inputsOf = (result) => (result?.blocks || []).map((b) => ({
  id: b.id, layer: b.layer, criticality: b.criticality,
  tech: b.scored?.tech ?? b.tech, operator: b.scored?.operator ?? b.operator, hosting: hostingOf(b), licence: licenceOf(b)
}));
const statusOf = (result) => Object.fromEntries(LAYERS.filter((l) => result?.layers?.[l] && result.layers[l].status !== "scored").map((l) => [l, result.layers[l].status]));
const lowestLevel = (r) => { const v = (r.blocks || []).filter((x) => !x.unscored && x.level !== null && x.level !== undefined).map((x) => x.level); return v.length ? Math.min(...v) : null; };
const keyFigures = (r) => ({ overall: r.overall, weakest: r.weakest ? r.weakest.level : null, exclusive: r.exclusive_non_eu, lowest: lowestLevel(r) });

/** Each field a lever change sets, and whether the assessment knows it now: [{ block_id, field, known }]. */
function leverFields(result, lever) {
  const out = [];
  for (const c of lever?.changes || []) {
    const b = (result?.blocks || []).find((x) => x.id === c.block_id);
    if (!b) continue;
    if (c.made_in) out.push({ block_id: b.id, field: "made_in", known: (b.tech_class || "UNKNOWN") !== "UNKNOWN" });
    if (c.run_by) out.push({ block_id: b.id, field: "run_by", known: (b.operator_class || "UNKNOWN") !== "UNKNOWN" });
    if (c.hosting) out.push({ block_id: b.id, field: "hosting", known: hostingOf(b) !== "UNKNOWN" });
    if (c.licence) out.push({ block_id: b.id, field: "licence", known: licenceOf(b) !== "unknown" });
  }
  return out;
}

/** A lever is a measure when it changes at least one field the assessment knows; one that only sets unknown fields is an open question. */
export const isMeasure = (result, lever) => leverFields(result, lever).some((f) => f.known);

/**
 * A measure's arithmetic, from whatIf() on a copy of the blocks: { lever_id, blocks, layers, overall, left,
 * figures, unknowns, unknownPart }. blocks: each changed block's level before and after, the sides that change
 * (from, to) and the side that stays, with the level each side gives; layers: each changed layer's sum before and
 * after; overall: the mean of the layer scores before and after; left: the layers the mean leaves out; figures:
 * the key figures before and after; unknowns: the unknown fields of the changed blocks that count by a rule;
 * unknownPart: how much of the change rests on fields the assessment does not know (0 when none).
 */
export function measureOf(result, lever) {
  const opts = { layerStatus: statusOf(result) };
  const inputs = inputsOf(result);
  const w = whatIf(inputs, lever.lever_id, lever.changes, opts).result;
  const fields = leverFields(result, lever);
  const known = (lever.changes || []).map((c) => {
    const keep = { block_id: c.block_id };
    for (const f of fields.filter((x) => x.block_id === c.block_id && x.known)) keep[f.field] = c[f.field];
    return keep;
  });
  const knownOnly = whatIf(inputs, lever.lever_id, known, opts).result;
  const ids = [...new Set((lever.changes || []).map((c) => c.block_id))].filter((id) => (result.blocks || []).some((b) => b.id === id));
  const blocks = ids.map((id) => {
    const b = result.blocks.find((x) => x.id === id), a = w.blocks.find((x) => x.id === id);
    const c = (lever.changes || []).find((x) => x.block_id === id) || {};
    const makeup0 = makeup(b), makeup1 = makeup({ ...a, scored: { licence: a.licence, hosting: a.hosting } });
    const changed = [];
    if (c.made_in) changed.push({ side: "maker", from: { party: b.tech, cls: b.tech_class || "UNKNOWN", level: makeup0.tech.level }, to: { cls: c.made_in, level: makeup1.tech.level } });
    if (c.run_by) changed.push({ side: "operator", from: { party: b.operator, cls: b.operator_class || "UNKNOWN", level: makeup0.op.level }, to: { cls: c.run_by, level: makeup1.op.level } });
    if (c.hosting) changed.push({ side: "hosting", from: hostingOf(b), to: c.hosting });
    if (c.licence) changed.push({ side: "licence", from: licenceOf(b), to: c.licence });
    const stays = [];
    if (!c.made_in) stays.push({ side: "maker", party: b.tech, cls: b.tech_class || "UNKNOWN", licence: makeup1.tech.licence, level: makeup1.tech.level });
    if (!c.run_by) stays.push({ side: "operator", party: b.operator, cls: b.operator_class || "UNKNOWN", hosting: makeup1.op.hosting, level: makeup1.op.level });
    return { id, before: b.level ?? null, beforeProvisional: !!b.partly_unknown, after: a.level ?? null, afterProvisional: !!a.partly_unknown, rule: makeup1.rule, tech: makeup1.tech.level, op: makeup1.op.level, changed, stays };
  });
  const layerIds = LAYERS.filter((l) => ids.some((id) => result.blocks.find((b) => b.id === id).layer === l));
  const unknowns = [];
  for (const id of ids) {
    const a = w.blocks.find((x) => x.id === id);
    if (nonEu(a.tech_class) && a.licence === "unknown") unknowns.push({ id, field: "licence", counts: "not_open_source" });
    if (nonEu(a.operator_class) && a.hosting === "UNKNOWN") unknowns.push({ id, field: "hosting", counts: "outside_eu" });
    if ((a.tech_class || "UNKNOWN") === "UNKNOWN" && (a.operator_class || "UNKNOWN") !== "UNKNOWN") unknowns.push({ id, field: "maker", counts: "at_most_2" });
    if ((a.operator_class || "UNKNOWN") === "UNKNOWN" && (a.tech_class || "UNKNOWN") !== "UNKNOWN") unknowns.push({ id, field: "operator", counts: "at_most_2" });
  }
  const B = keyFigures(result), A = keyFigures(w);
  // The lowest level of any block before and after: the tile's weakest block (V1's alternative, 2.2.0).
  const lowestOf = (list) => { const v = (list || []).filter((x) => !x.unscored && x.level !== null && x.level !== undefined).map((x) => x.level); return v.length ? Math.min(...v) : null; };
  const FIELD = { made_in: "maker", run_by: "operator", hosting: "hosting", licence: "licence" };
  return {
    lever_id: lever.lever_id,
    blocks,
    lowest: [lowestOf(result.blocks), lowestOf(w.blocks)],
    // The fields the action sets that the assessment does not know today: the part of the change they carry.
    assumed: fields.filter((f) => !f.known).map((f) => ({ id: f.block_id, field: FIELD[f.field] })),
    layers: layerIds.map((l) => ({ layer: l, before: layerSum(result, l), after: layerSum(w, l) })),
    overall: { before: overallSum(result), after: overallSum(w) },
    left: overallSum(result).left,
    figures: { overall: [B.overall, A.overall], weakest: [B.weakest, A.weakest], exclusive: [B.exclusive, A.exclusive] },
    // Whether the weakest essential block's level is provisional before and after (SA-11).
    provisional: [essentialTile(result).provisional, essentialTile(w).provisional],
    unknowns,
    unknownPart: A.overall !== null && knownOnly.overall !== null ? A.overall - knownOnly.overall : 0
  };
}

const RANK = { high: 0, medium: 1, minor: 2 };
/**
 * The open questions of an assessment, highest priority first: { questions, still }. Each question: { kind, ids,
 * layers, overall: [now, lowest, highest], weakest: [now, lowest, highest], exclusive: [now, lowest, highest],
 * each (layers only: one layer alone, [lowest, highest]), canLower, priority }. Kinds: "maker", "operator",
 * "licence" and "hosting" for an unknown field of a block with a level; "block" for a block without a level in a
 * layer with a score or an essential one; "layers" once for every layer without a score that applies (a layer
 * without evidence scores anywhere from 0 to 100, V4). Best means in the EU; worst means outside the EU, not open
 * source and hosted outside. Priority (V3): high when an answer could lower the overall by 5 points or more,
 * lower the weakest essential block or raise exclusive non-EU control; medium when it could otherwise move the
 * overall by 5 or more or raise the weakest essential block; minor otherwise. still: how many open fields move no figure;
 * stillItems: those fields, { kind, ids }, so the screen can name them.
 */
/**
 * What the layers left out could do to the overall (V4): { lo, hi, k } from the open question on them, the engine's
 * on copies, or null. Shown where scores are ranked: "88 on 4 of 6 layers" beside "76 on 6 of 6" read as like for
 * like, and the range stood only in the make-up (cold read, 2.2.0).
 */
export function rangeOf(result) {
  const q = result && result.overall !== null && result.overall !== undefined ? openQuestions(result).questions.find((x) => x.kind === "layers") : null;
  return q ? { lo: q.overall[1], hi: q.overall[2], k: q.layers.length } : null;
}

export function openQuestions(result) {
  if (!result || result.overall === null || result.overall === undefined) return { questions: [], still: 0, stillItems: [] };
  const opts = { layerStatus: statusOf(result) };
  const base = keyFigures(result);
  const questions = [];
  let still = 0;
  const stillItems = [];
  const outcome = (edit) => { const copy = structuredClone(inputsOf(result)); edit(copy); return keyFigures(score(copy, opts)); };
  const span = (xs) => { const v = xs.filter((x) => x !== null && x !== undefined); return v.length ? [Math.min(...v), Math.max(...v)] : [null, null]; };
  const consider = (kind, ids, layers, edits, extra = {}) => {
    const outs = edits.map(outcome);
    const moves = outs.some((o) => Math.abs(o.overall - base.overall) > 1e-9 || o.weakest !== base.weakest || (o.exclusive ?? -1) !== (base.exclusive ?? -1));
    if (!moves) { still += 1; stillItems.push({ kind, ids }); return; }
    const [lo, hi] = span(outs.map((o) => o.overall));
    const [wlo, whi] = span(outs.map((o) => o.weakest));
    const [xlo, xhi] = span(outs.map((o) => o.exclusive));
    const [llo, lhi] = span(outs.map((o) => o.lowest));
    const lowersWeakest = base.weakest !== null && wlo !== null && wlo < base.weakest;
    const raisesExclusive = xhi !== null && xhi > (base.exclusive ?? 0) + 1e-9;
    const canLower = base.overall - lo > 1e-9 || lowersWeakest || raisesExclusive;
    const priority = base.overall - lo >= 5 - 1e-9 || lowersWeakest || raisesExclusive ? "high"
      : hi - base.overall >= 5 - 1e-9 || (base.weakest !== null && whi !== null && whi > base.weakest) ? "medium" : "minor";
    questions.push({ kind, ids, layers, overall: [base.overall, lo, hi], weakest: [base.weakest, wlo, whi], exclusive: [base.exclusive, xlo, xhi], lowest: [base.lowest, llo, lhi], canLower, priority, ...extra });
  };
  // An answer as a class: in the EU ("DE"), or outside ("US") with the licence and hosting that go with it.
  const set = (id, patch) => (copy) => {
    const b = copy.find((x) => x.id === id);
    const o = { ...(b.class_override || {}) };
    if (patch.tech) o.tech = patch.tech;
    if (patch.operator) o.operator = patch.operator;
    b.class_override = o;
    if (patch.licence) b.licence = patch.licence;
    if (patch.hosting) b.hosting = patch.hosting;
  };
  const BEST = { tech: "DE", operator: "DE" };
  const WORST = { tech: "US", operator: "US", licence: "proprietary", hosting: "NON_EU" };
  const scoredLayer = (l) => result.layers?.[l]?.score !== null && result.layers?.[l]?.score !== undefined;
  for (const b of [...result.blocks].sort(byLayer)) {
    const m = missingOf(b);
    if (m === "both") {
      if (scoredLayer(b.layer) || b.criticality === "critical") consider("block", [b.id], [b.layer], [set(b.id, BEST), set(b.id, WORST)]);
      continue;
    }
    if (m === "maker") consider("maker", [b.id], [b.layer], [set(b.id, { tech: "DE" }), set(b.id, { tech: "US", licence: "open_source" }), set(b.id, { tech: "US", licence: "proprietary" })]);
    if (m === "operator") consider("operator", [b.id], [b.layer], [set(b.id, { operator: "DE" }), set(b.id, { operator: "US", hosting: "EU" }), set(b.id, { operator: "US", hosting: "NON_EU" })]);
    if (m !== "maker" && nonEu(b.tech_class) && licenceOf(b) === "unknown") consider("licence", [b.id], [b.layer], [set(b.id, { licence: "open_source" }), set(b.id, { licence: "proprietary" })]);
    if (m !== "operator" && nonEu(b.operator_class) && hostingOf(b) === "UNKNOWN") consider("hosting", [b.id], [b.layer], [set(b.id, { hosting: "EU" }), set(b.id, { hosting: "NON_EU" })]);
  }
  const open = LAYERS.filter((l) => !scoredLayer(l) && result.layers?.[l]?.status !== "not_applicable");
  if (open.length) {
    // A layer without a score at 100 or at 0: its recognised blocks in or outside the EU, or one important block if it has none.
    const fill = (answer, only) => (copy) => {
      for (const l of only) {
        const inLayer = copy.filter((x) => x.layer === l);
        if (!inLayer.length) copy.push({ id: `open-${l}`, layer: l, criticality: "important", tech: null, operator: null, licence: "proprietary", hosting: "NON_EU" });
        for (const x of copy.filter((y) => y.layer === l)) set(x.id, answer)(copy);
      }
    };
    const each = open.map((l) => [outcome(fill(WORST, [l])).overall, outcome(fill(BEST, [l])).overall]);
    const recognised = result.blocks.filter((b) => open.includes(b.layer)).sort(byLayer).map((b) => b.id);
    consider("layers", recognised, open, [fill(BEST, open), fill(WORST, open)], { each: [Math.min(...each.map((e) => e[0])), Math.max(...each.map((e) => e[1]))] });
  }
  questions.sort((a, b) => RANK[a.priority] - RANK[b.priority] || (b.overall[2] - b.overall[1]) - (a.overall[2] - a.overall[1]));
  return { questions, still, stillItems };
}
