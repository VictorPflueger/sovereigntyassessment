// Every case side by side (2.1.0, brief SA-04): the overview of all services and Compare, as text for
// js/overview.js to draw. The figures come from the engine's results of the pre-runs, which js/app.js plays
// once in this tab with nothing stored, and from a live run of this tab; the derived figures (the blocks
// below the weakest critical link, the critical blocks left unscored, each layer's lowest block) come from
// js/chain.js. This module words them; it decides no level and no score.

import { t, tn } from "./i18n/index.js";
import { fmtScore, fmtInt, fmtDateShort } from "./format.js";
import { LAYERS } from "./engine.js";
import { links, layerSum, byLevel, essentialTile, exclusiveBase, makeup, rangeOf } from "./chain.js";
import { pct, inLang, andList, rangeWords } from "./story.js";

const caseName = (id, lang) => t(`p.case.${id}.short`, null, lang);
/** A case's short block names, as the tiles name its blocks (2.2.0, V10). */
const shortNamer = (c, lang) => {
  const names = c.live ? {} : blockNames(c.def, { short: true });
  return (id) => (names[id] ? inLang(names[id], lang) : id);
};
const keyOf = (c) => (c.live ? `live:${c.entry.id}` : c.entry.id);

/**
 * Each block's name in both languages, by the id the toolbox gives it (B-01 for the first rec_block); with
 * short: true, its short name where it has one (2.2.0, V10), as the tiles name it.
 */
export function blockNames(def, { short = false } = {}) {
  const out = {};
  const hasShort = new Set();
  let n = 0;
  for (const st of def?.steps || []) {
    if (st.tool === "rec_block") {
      const id = `B-${String(++n).padStart(2, "0")}`;
      if (short && st.input?.short) { out[id] = st.input.short; hasShort.add(id); } else out[id] = st.input?.name;
    }
    if (st.tool === "rec_block_update") {
      const id = st.input?.block_id, ch = st.input?.changes || {};
      if (short && ch.short) { out[id] = ch.short; hasShort.add(id); } else if (ch.name && !hasShort.has(id)) out[id] = ch.name;
    }
  }
  return out;
}

/** A block's name in a case: a pre-run's in the language asked for, a live run's as the agent wrote it. */
function namer(c, lang) {
  const names = c.live ? {} : blockNames(c.def);
  return (id) => (names[id] ? inLang(names[id], lang) : inLang((c.run?.blockList || []).find((b) => b.id === id)?.name, lang) || id);
}

/**
 * Each case's overall score, the number of layers it rests on and its weakest essential block as its tile reads
 * it (2.2.0, SA-12): the level, whether it is provisional, the blocks it covers with their short names in both
 * languages and the missing side of each, and how many essential blocks there are. js/story.js's comparable
 * services take them.
 */
export function scoresOf(list) {
  const out = {};
  for (const c of list) {
    if (!c.run) continue;
    if (c.run.notService) { out[c.entry.id] = { notService: true }; continue; }
    const r = c.run.score?.result;
    if (!r) continue;
    out[c.entry.id] = { overall: r.overall, layers: LAYERS.filter((l) => r.layers[l].score !== null).length, na: LAYERS.filter((l) => r.layers[l]?.status === "not_applicable").length, weakest: weakestOf(r, c.live ? {} : blockNames(c.def, { short: true })), range: rangeOf(r) };
  }
  return out;
}



/** The weakest essential block of a result as the tile reads it, with names from `names` (id → { en, de }). */
export function weakestOf(r, names = {}) {
  const tile = essentialTile(r);
  if (tile.level === null) return null;
  const side = (id) => { const b = r.blocks.find((x) => x.id === id); return !b?.partly_unknown ? null : (b.tech_class || "UNKNOWN") === "UNKNOWN" ? "maker" : "operator"; };
  return {
    level: tile.level, provisional: tile.provisional, essential: tile.essential,
    covered: tile.covered.map((id) => ({ id, name: names[id] || r.blocks.find((b) => b.id === id)?.short || r.blocks.find((b) => b.id === id)?.name || id, side: side(id) }))
  };
}

/**
 * The figures of one case from its run's digest (js/run.js): { notService }, { pending } or { overall,
 * scored, weakest, lower, unknownCritical, exclusive, layers }, where each layer has its score or status
 * and its lowest block (the one that holds the weighted mean down), with how many share that level.
 */
/**
 * A level that an unknown licence or hosting sets, as method 1.0 counts it ("licence", "hosting" or null): GitLab's
 * 2 read as a finding about a known open-source product (cold read, 2.2.0, SA-11).
 */
const ruleOf = (r) => (id) => {
  const b = r.blocks.find((x) => x.id === id);
  if (!b || b.unscored || b.partly_unknown) return null;
  const m = makeup(b);
  // Only where the rule sets the level: an unknown licence counts for a maker from outside the EU (level 2), an
  // unknown hosting for an operator from outside the EU (level 0). Under "all 5 essential blocks at level 4", a
  // licence note read as a contradiction (cold read, 2.2.0; SA-19).
  if (m.tech.licence === "unknown" && m.tech.level === 2 && b.level === 2) return "licence";
  if (m.op.hosting === "UNKNOWN" && m.op.level === 0 && b.level === 0) return "hosting";
  return null;
};

export function caseFigures(run) {
  if (!run || run.notService) return { notService: true };
  const r = run.score?.result;
  if (!r) return { pending: true };
  const L = links(r);
  const layers = {};
  for (const l of LAYERS) {
    const lay = r.layers[l];
    const terms = [...layerSum(r, l).terms].sort((a, b) => a.level - b.level || (a.criticality === "critical" ? 0 : 1) - (b.criticality === "critical" ? 0 : 1) || byLevel(a, b));
    const low = terms[0] || null;
    layers[l] = {
      score: lay?.score ?? null,
      status: lay?.score !== null && lay?.score !== undefined ? "scored" : lay?.status || "open",
      low: low ? { id: low.id, level: low.level, provisional: !!r.blocks.find((b) => b.id === low.id)?.partly_unknown, same: terms.filter((x) => x.level === low.level).length - 1, blocks: terms.length } : null
    };
  }
  const side = (id) => { const b = r.blocks.find((x) => x.id === id); return !b?.partly_unknown ? null : (b.tech_class || "UNKNOWN") === "UNKNOWN" ? "maker" : "operator"; };
  return {
    overall: r.overall, scored: LAYERS.filter((l) => r.layers[l].score !== null).length,
    weakest: L.weakest, lower: L.lower, unknownCritical: L.unknownCritical, exclusive: r.exclusive_non_eu,
    critical: r.blocks.filter((b) => !b.unscored && b.criticality === "critical").length, layers,
    // As the tiles read them (2.2.0): the weakest essential block's covered set, what lies lower outside the
    // essential set, and the base exclusive non-EU control was checked on.
    tile: essentialTile(r), base: exclusiveBase(r), side, rule: ruleOf(r), range: rangeOf(r),
    na: LAYERS.filter((l) => r.layers[l]?.status === "not_applicable").length
  };
}

/**
 * The cells both views share, as the tiles read them (2.2.0, SA-11 to SA-13): the score; the weakest essential
 * block with the blocks it covers, provisional with the side no source names, and the essential blocks without
 * a level; the lowest block outside the essential set below it; exclusive non-EU control with its checked base.
 */
function cells(c, f, lang) {
  // The key figures name blocks as the tiles do, by their short names (V10): "Portal platform" here and "Software
  // platform of the portal" in the comparable services read as two blocks (cold read, 2.2.0).
  const short = shortNamer(c, lang), long = namer(c, lang);
  const blockName = (id) => { const s = short(id); return s && s !== id ? s : long(id); };
  const T = f.tile, X = f.base;
  const unknown = T.unscored.length ? tn("p.ov.unknown", T.unscored.length, { n: fmtInt(T.unscored.length, lang) }, lang) : "";
  const sides = (ids) => [...new Set(ids.map(f.side).filter(Boolean))].map((x) => t(`p.side.${x}`, null, lang));
  const prov = (ids, on) => (on && sides(ids).length ? t("p.ov.prov", { sides: sides(ids).join("; ") }, lang) : "");
  // The unknown licence or hosting a level rests on, in the words Score uses (SA-11).
  const counts = (ids) => [...new Set(ids.map(f.rule).filter(Boolean))].map((x) => t(x === "licence" ? "p.mk.licence.unknown.counts" : "p.mk.hosting.UNKNOWN.counts", null, lang)).join("; ");
  const n = T.covered.length;
  const lower = T.lower[0] || null;
  const nc = X.notCheckable.length;
  return {
    score: f.overall === null ? t("p.noScore", null, lang) : fmtScore(f.overall, lang),
    // A layer that does not apply says so: "88 on 4 of 6 layers" beside "with the layer left out" did not add up (cold
    // read, 2.2.0).
    of: t("p.kpi.layers", { n: fmtInt(f.scored, lang) }, lang) + (f.na ? "; " + tn("p.ov.na", f.na, { n: fmtInt(f.na, lang) }, lang) : ""),
    range: rangeWords(f.range, lang),
    weakest: T.level !== null
      ? { level: T.level, provisional: T.provisional,
        name: n === 1 ? blockName(T.covered[0]) : n === T.essential ? t(n === 2 ? "p.list.weakest.both" : "p.list.weakest.all", { n: fmtInt(n, lang), level: fmtInt(T.level, lang) }, lang)
          : n <= 3 ? andList(T.covered.map(shortNamer(c, lang)), lang) : tn("p.ov.some", n, { n: fmtInt(n, lang) }, lang),
        more: [prov(T.covered, T.provisional), counts(T.covered), unknown].filter(Boolean).join("; ") }
      : { none: [t("p.kpi.noCritical", null, lang), unknown].filter(Boolean).join("; ") },
    lower: lower
      ? { level: lower.level, provisional: lower.provisional, name: blockName(lower.id),
        more: [prov([lower.id], lower.provisional), counts([lower.id]), T.lower.length > 1 ? tn("p.ov.below", T.lower.length - 1, { n: fmtInt(T.lower.length - 1, lang), level: fmtInt(T.level, lang) }, lang) : ""].filter(Boolean).join("; ") }
      : { none: t("p.ov.noneLower", null, lang) },
    exclusive: f.exclusive === null ? t("p.kpi.none", null, lang)
      // "60 %: 3 of 5 essential blocks; 2 not checkable" says what the share counts ("60 % of 5 …; 3 checked" read
      // as a share of the 3, cold read 2.2.0); "0 %: none of 5 …; all checked" says it was checked (SA-13).
      // "0 %: none of 5 essential blocks; 3 of them not checkable" read as five passed (cold read, 2.2.0): where no
      // checked block is run from outside the EU, the base is the checked ones (SA-13's "0 von 2 geprüften").
      : !X.hits.length && nc ? t(X.checked.length ? "p.ov.exclusive.part" : "p.ov.exclusive.noneCheckable", { pct: pct(f.exclusive, lang), checked: fmtInt(X.checked.length, lang), nc: fmtInt(nc, lang) }, lang)
      : [t(X.hits.length ? "p.ov.exclusive" : "p.ov.exclusive.none", { pct: pct(f.exclusive, lang), hits: fmtInt(X.hits.length, lang), n: fmtInt(X.essential, lang) }, lang),
        nc ? t("p.ov.exclusive.nc", { nc: fmtInt(nc, lang), n: fmtInt(X.essential, lang) }, lang) : X.checked.length === X.essential ? t("p.ov.exclusive.all", null, lang) : ""].filter(Boolean).join("; ")
  };
}

/**
 * The overview: { rows, ended, self }. cases: [{ entry, def, run, live }] in the catalogue's order, a live
 * run of this tab after its pre-run; viewed: the case ids opened in this tab. Rows go best first, equal
 * scores by name; the cases that ended without an assessment and this prototype stand apart.
 */
export function overviewModel({ cases, lang, viewed = new Set() }) {
  const rows = [];
  const ended = [];
  let self = null;
  for (const c of cases) {
    const f = caseFigures(c.run);
    const base = {
      id: c.entry.id, key: keyOf(c), name: caseName(c.entry.id, lang), live: !!c.live, viewed: !c.live && viewed.has(c.entry.id),
      group: c.entry.group && c.entry.group !== "self" ? t(`p.group.${c.entry.group}`, null, lang) : "",
      asOf: fmtDateShort(c.live ? c.run?.asOf || c.asOf : c.def.as_of, lang)
    };
    if (f.notService) { if (!c.live) ended.push({ ...base, reason: t(`p.ov.reason.${c.entry.id}`, null, lang) }); continue; }
    if (f.pending) continue;
    const row = { ...base, overall: f.overall, ...cells(c, f, lang) };
    if (c.entry.category === "self_assessment") self = row; else rows.push(row);
  }
  const collator = new Intl.Collator(lang === "de" ? "de-DE" : "en-GB", { sensitivity: "base" });
  rows.sort((a, b) => (b.overall ?? -1) - (a.overall ?? -1) || collator.compare(a.name, b.name) || (a.live ? 1 : 0) - (b.live ? 1 : 0));
  return { rows, ended, self };
}

/** Compare of two or three cases, by the keys overviewModel gives them: the four figures, then the six layers. */
export function compareModel({ cases, keys, lang }) {
  const cols = keys.map((k) => cases.find((c) => keyOf(c) === k)).filter(Boolean).map((c) => {
    const f = caseFigures(c.run);
    if (f.notService || f.pending) return null;
    const blockName = namer(c, lang);
    const name = caseName(c.entry.id, lang);
    return {
      key: keyOf(c), id: c.entry.id, live: !!c.live, name: c.live ? t("p.cmp.liveName", { name }, lang) : name,
      overall: f.overall, scored: f.scored,
      ...cells(c, f, lang),
      layers: Object.fromEntries(LAYERS.map((l) => {
        const x = f.layers[l];
        if (x.score === null) return [l, { none: t(`p.layer.${x.status === "scored" ? "open" : x.status}`, null, lang) }];
        return [l, { score: fmtScore(x.score, lang), level: x.low.level, provisional: x.low.provisional, name: blockName(x.low.id), more: [x.low.provisional ? t("p.ov.prov", { sides: t(`p.side.${f.side(x.low.id)}`, null, lang) }, lang) : "", ""].filter(Boolean).join("; "),
          // "the lowest of 2 blocks, and 1 more at the same level" read as three blocks (cold read, 2.2.0).
          blocks: !x.low.same ? tn("p.cmp.blocks", x.low.blocks, { n: fmtInt(x.low.blocks, lang) }, lang)
            : x.low.same + 1 === x.low.blocks ? t(x.low.blocks === 2 ? "p.cmp.blocks.tiedBoth" : "p.cmp.blocks.tiedAll", { n: fmtInt(x.low.blocks, lang) }, lang)
              : t("p.cmp.blocks.tied", { k: fmtInt(x.low.same + 1, lang), n: fmtInt(x.low.blocks, lang) }, lang) }];
      }))
    };
  }).filter(Boolean);
  // Which scores higher, in words above the table: two columns side by side named no winner (cold read, 2.2.0).
  const ranked = cols.filter((c) => c.overall !== null && c.overall !== undefined).sort((a, b) => b.overall - a.overall);
  const top = ranked[0];
  const tie = !!top && ranked.filter((c) => Math.round(c.overall) === Math.round(top.overall)).length > 1;
  const fewer = new Set(ranked.map((c) => c.scored)).size > 1 ? ` ${t("p.cmp.fewer", null, lang)}` : "";
  const verdict = !top || ranked.length < 2 ? ""
    : tie ? t("p.cmp.tie", { score: fmtScore(top.overall, lang) }, lang) + fewer
      : ranked.length === 2 ? t("p.cmp.higher", { name: top.name, score: fmtScore(top.overall, lang), n: fmtInt(top.scored, lang), score2: fmtScore(ranked[1].overall, lang), name2: ranked[1].name, n2: fmtInt(ranked[1].scored, lang) }, lang) + fewer
        : t("p.cmp.highest", { name: top.name, score: fmtScore(top.overall, lang), n: fmtInt(top.scored, lang) }, lang) + fewer;
  return {
    title: t("p.cmp.title", { names: cols.map((c) => c.name).join(" · ") }, lang),
    verdict,
    cols,
    four: [
      { key: "score", label: t("p.kpi.score.label", null, lang) },
      { key: "weakest", label: t("p.kpi.weakest.label", null, lang) },
      { key: "lower", label: t("p.ov.col.lower", null, lang) },
      { key: "exclusive", label: t("p.kpi.exclusive.label", null, lang) }
    ],
    layers: LAYERS.map((l) => ({ layer: l, label: t(`p.layer.${l}`, null, lang) }))
  };
}
