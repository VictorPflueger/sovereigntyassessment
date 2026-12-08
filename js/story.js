// The five steps and the four key figures, built from a run (js/run.js). Every figure comes from the
// engine's results in the run (js/engine.js through the tools); this module only chooses and words them,
// in English or German. Pure module: the page renders what it returns, and the tests check its words and
// figures in Node.
//
// Model-written texts (the agent's sentences, block names, the levers) stay as the run recorded them, in
// the run's language. They reach the screen through plain(): the engine's placeholders filled in, block
// ids such as B-06 replaced by the block's name, lever ids by the lever's title.

import { t, tn, locale } from "./i18n/index.js";
import { renderFacts } from "./facts.js";
import { fmtScore, fmtInt, fmtDate } from "./format.js";
import { LAYERS, techLevel, opLevel } from "./engine.js";
import { STEP_IDS, scoredLayers } from "./run.js";
import { links, makeup, layerSum, overallSum, weakBlocks, comparable, essentialTile, exclusiveBase, evidenceBase, measureOf, openQuestions, rangeOf } from "./chain.js";

/**
 * A score at the end of its arithmetic: whole when it is whole, else to one decimal with the rounded figure the
 * screens show ("66.7, rounded to 67"), so "(100 + 100 + 0) ÷ 3 = 67" never reads as a slip (cold read, 2.2.0).
 */
function exactScore(x, lang) {
  const r = Math.round(x);
  if (Math.abs(x - r) < 1e-9) return fmtInt(r, lang);
  const one = new Intl.NumberFormat(locale(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);
  return `${one}, ${t("p.rounded", { v: fmtInt(r, lang) }, lang)}`;
}

const NBSP = " ";

/** A text in a language: a plain string as it is, { en, de } in that language. */
export function inLang(value, lang) {
  if (value && typeof value === "object") return value[lang] || value.en || value.de || "";
  return value == null ? "" : String(value);
}

/** A share as a whole percentage with a no-break space before the sign: "0 %", Vici's way in both languages. */
/** "59 to 92 with the 2 layers left out", or "" without one (V4). */
export function rangeWords(x, lang) {
  return x ? t(x.k === 1 ? "p.ov.range.one" : "p.ov.range.many", { lo: fmtScore(x.lo, lang), hi: fmtScore(x.hi, lang), k: fmtInt(x.k, lang) }, lang) : "";
}

export function pct(value, lang) {
  return value === null || value === undefined ? "" : `${fmtInt(Math.round(Number(value) * 100), lang)}${NBSP}%`;
}

/** Euros with cents: "€0.64" or "0,64 €". */
export function eur(value, lang) {
  return new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
}

/**
 * The weakest essential block as a list names it (comparable services, All services, Compare), from the tile's
 * reading { level, provisional, essential, covered: [{ id, name, side }] }: its block, or the count when several
 * share the level, and "provisional" with the side no source names (2.2.0, SA-11, SA-12).
 */
export function weakestWords(w, lang) {
  if (!w || w.level === null || w.level === undefined) return null;
  const n = w.covered.length;
  const name = n === 1 ? inLang(w.covered[0].name, lang)
    : n === w.essential ? t(n === 2 ? "p.list.weakest.both" : "p.list.weakest.all", { n: fmtInt(n, lang), level: fmtInt(w.level, lang) }, lang)
      : andList(w.covered.map((c) => inLang(c.name, lang)), lang);
  const sides = [...new Set(w.covered.map((c) => c.side).filter(Boolean))].map((x) => t(`p.side.${x}`, null, lang));
  const prov = w.provisional && sides.length ? t("p.list.prov", { sides: andList(sides, lang) }, lang) : "";
  const label = t(n === 1 ? "p.comp.weakest" : "p.comp.weakestMany", { name }, lang);
  return { level: w.level, provisional: !!w.provisional, name: name + prov, label: label + prov };
}

/** A sentence's first letter in capitals. */
const cap = (x) => (x ? x[0].toUpperCase() + x.slice(1) : x);

/** The origin class as words: "Germany", "the US", "unknown". */
const place = (cls, lang) => t(`p.class.${cls || "UNKNOWN"}`, null, lang);

/**
 * A party's name for the screen, with its parent, and its own country where the parent's differs, since the
 * parent's country is the one that counts: "Apple Distribution International Ltd. (Ireland), part of Apple Inc.".
 */
function partyName(p, lang) {
  const unknown = !p || !p.name || /^(unknown|unbekannt)$/i.test(String(p.name).trim());
  if (unknown && !p?.parent) return t("p.party.unknown", null, lang);
  // A name the research wrote in English with words around it ("… and Dataport AöR") reads in German in German
  // (data/translations.js); the names themselves stay as their sources write them.
  let own = unknown ? t("p.party.unknown", null, lang) : globalThis.window?.SA_TRANSLATIONS?.names?.[p.name]?.[lang] || p.name;
  if (!unknown && p.parent?.country && /^[A-Z]{2}$/.test(p.country || "") && p.country !== p.parent.country) own = `${own} (${country(p.country, lang)})`;
  return p.parent?.name ? t("p.party.parent", { party: own, parent: p.parent.name }, lang) : own;
}

/** A country's name in the page's language, from its ISO code: "Ireland", "Irland". */
function country(code, lang) {
  try { return new Intl.DisplayNames([locale(lang)], { type: "region" }).of(code) || code; } catch { return code; }
}

/**
 * A review card's quotes: the `show` it shows first are those that back the side setting the block's level,
 * the side's own quotes before its parent's or its hosting, and those naming its party before the rest; they
 * stand in the order recorded, so a sentence and the line it introduces read in turn (cold read, 2.1.0).
 */
function backing(list, b, show) {
  const tech = techLevel(b.tech_class, b.scored?.licence ?? b.licence);
  const op = opLevel(b.operator_class, b.scored?.hosting ?? b.hosting);
  const side = tech === null ? "operator" : op === null || tech < op ? "tech" : "operator";
  const related = side === "tech" ? ["tech.parent", "licence"] : ["operator.parent", "hosting"];
  const party = side === "tech" ? b.tech : b.operator;
  const names = [party?.name, party?.parent?.name].filter((n) => n && !/^(unknown|unbekannt)$/i.test(n)).map((n) => n.toLowerCase());
  const rank = (s) => {
    const own = (s.supports || []).includes(side);
    const near = (s.supports || []).some((x) => related.includes(x));
    const named = names.some((n) => s.quote.toLowerCase().includes(n));
    return (own ? 0 : near ? 2 : 4) + (named ? 0 : 1);
  };
  const ranked = list.map((s, i) => [rank(s), i, s]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const first = ranked.slice(0, show).sort((x, y) => x[1] - y[1]);
  return [...first, ...ranked.slice(show).sort((x, y) => x[1] - y[1])].map((x) => x[2]);
}

/** Why a block has its level, in words: who makes it, who runs it, and what that gives. */
function levelWhy(b, lang) {
  const tech = techLevel(b.tech_class, b.scored?.licence ?? b.licence);
  const op = opLevel(b.operator_class, b.scored?.hosting ?? b.hosting);
  // A party in a group from another country counts as its group's country: the words say so, beside its own
  // country ("Ireland") on the card (cold read, 2.1.0).
  const group = (p) => !!(p?.parent?.name && p.parent.country && p.country && p.country !== p.parent.country);
  // A side is worded from its data, not from the level (2.2.0, SA-11): an unknown licence or hosting says so
  // and how the method counts it.
  const lic = (b.scored?.licence ?? b.licence) === "unknown";
  const host = (b.scored?.hosting ?? b.hosting) === "UNKNOWN";
  // Level 4 names where: "made in Germany" or "made in the EU", not "in Germany or the EU" (cold read, 2.2.0).
  const made = tech === 4 ? (b.tech_class === "DE" ? "p.why.tech4.germany" : "p.why.tech4.otherEu") : tech === 3 ? (group(b.tech) ? "p.why.tech3.group" : "p.why.tech3")
    : tech === 2 ? (group(b.tech) ? (lic ? "p.why.tech2.group.unknown" : "p.why.tech2.group") : (lic ? "p.why.tech2.unknown" : "p.why.tech2")) : "p.why.techNone";
  const run = op === 4 ? (b.operator_class === "DE" ? "p.why.op4.germany" : "p.why.op4.otherEu") : op === 1 ? (group(b.operator) ? "p.why.op1.group" : "p.why.op1")
    : op === 0 ? (group(b.operator) ? (host ? "p.why.op0.group.unknown" : "p.why.op0.group") : (host ? "p.why.op0.unknown" : "p.why.op0")) : "p.why.opNone";
  // The rule that sets the level, as the make-up states it: the lower side, a cap of 2 naming the missing side, or no level.
  const rule = tech === null && op === null ? "p.why.unscored" : tech === null ? "p.why.capped.maker" : op === null ? "p.why.capped.operator" : "p.why";
  return t(rule, { made: t(made, null, lang), run: t(run, null, lang) }, lang);
}

/**
 * An open question in words (2.2.0, SA-15): what is unknown, what the sources do name, whether the answer can
 * make the figures worse, and its priority. q: one of the toolbox's open questions, with its blocks' names.
 */
export function questionWords(q, lang) {
  const b = q.blocks?.[0] || {};
  const block = inLang(b.name, lang) || b.id || "";
  const named = (p) => p && !/^(unknown|unbekannt)$/i.test(String(p).trim());
  const many = (q.layers || []).length > 1;
  const layers = q.kind === "layers" ? andList(q.layers.map((l) => (many ? `“${t(`p.layer.${l}`, null, lang)}”` : t(`p.layer.${l}`, null, lang))), lang) : "";
  const ask = q.kind === "layers" ? t(`p.q.ask.layers.${many ? "many" : "one"}`, { layers: lang === "de" ? layers.replace(/“([^”]*)”/g, "„$1“") : layers }, lang) : t(`p.q.ask.${q.kind}`, { block }, lang);
  const known = q.kind === "maker" && named(b.operator) ? t("p.q.known.maker", { operator: b.operator }, lang)
    : q.kind === "operator" && named(b.maker) ? t("p.q.known.operator", { maker: b.maker }, lang)
    : q.kind === "layers" ? t(`p.q.known.layers.${many ? "many" : "one"}`, null, lang)
    : t(`p.q.known.${q.kind === "maker" || q.kind === "operator" ? "block" : q.kind}`, null, lang);
  const [now, lo, hi] = q.overall || [];
  const risks = [];
  // A range that runs both ways says so: "could fall" beside "76 to 93" read as one-sided (cold read, 2.2.0).
  if (lo !== undefined && lo < now - 1e-9) risks.push(t(hi !== undefined && hi > now + 1e-9 ? "p.q.risk.overall.both" : "p.q.risk.overall", null, lang));
  if (q.weakest?.[1] !== null && q.weakest?.[0] !== null && q.weakest?.[1] < q.weakest?.[0]) risks.push(t("p.q.risk.weakest", null, lang));
  if (q.exclusive?.[2] !== null && q.exclusive?.[2] > (q.exclusive?.[0] ?? 0) + 1e-9) risks.push(t("p.q.risk.exclusive", null, lang));
  const risk = risks.length ? t("p.q.risk.down", { what: andList(risks, lang) }, lang) : t("p.q.risk.up", null, lang);
  // On the card, what could get worse is named outright; "can bring a risk to light" read as vague (cold read, 2.2.0).
  // Why it could fall, in a few words: an unknown operator may sit outside the EU; an unknown layer may hold weak
  // blocks ("could fall" without a reason read as arbitrary beside "cannot fall", cold read 2.2.0).
  const why = risks.length ? t(`p.q.risk.why.${q.kind === "layers" ? "layers" : q.kind === "operator" ? "operator" : q.kind === "maker" ? "maker" : "other"}`, null, lang) : "";
  // On the card the ranges beside it already say what could fall, so only the reason follows (2.2.0, 1280 × 720).
  const riskShort = risks.length ? t("p.q.risk.because", { why }, lang) : t("p.q.risk.short.up", null, lang);
  return { ask, known, risk, riskShort, priority: t(`p.q.priority.${q.priority}`, null, lang) };
}

/** A block in words with its criticality and level: "Sign-in page at id.bund.de (essential, level 4)". */
const blockWords = (name, criticality, level, lang) => t("p.sum.block", { name, crit: t(`p.crit.${criticality}`, null, lang), level: fmtInt(level, lang) }, lang);
/** Names in a list: "a and b", "a, b and c". */
export const andList = (items, lang) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ${t("p.and", null, lang)} ${items[items.length - 1]}`);
/** The catalogue's entries, as the page and the tests load them. */
const catalogueEntries = () => globalThis.window?.SA_CATALOGUE?.entries || [];

/**
 * story({ run, lang, mode, entry, others }) → { service, steps[5], kpis, log, ended, finished, decided }
 * run: digest(events) of js/run.js; entry: the catalogue entry, or null for a service typed in a live run;
 * others: every case's engine result as { [id]: { overall, layers } or { notService } }, once the page has
 * played them (comparable services wait for it).
 */
export function story({ run, lang = "en", mode = "simulation", entry = null, others = null }) {
  const result = run.score?.result || null;
  const facts = run.score?.facts || {};
  const blocks = new Map((result?.blocks || run.blockList || []).map((b) => [b.id, b]));
  for (const b of run.blockList || []) if (!blocks.has(b.id)) blocks.set(b.id, b);
  const levers = run.levers?.levers || [];
  const blockName = (id) => { const b = blocks.get(id); return b ? inLang(b.name, lang) : id; };
  const leverTitle = (id) => { const l = levers.find((x) => x.lever_id === id); return l ? inLang(l.title, lang) : id; };

  /** A figure before and after the lever; one that does not move reads "level 3, unchanged". */
  function change(from, to) { return from === to ? t("p.unchanged", { value: from }, lang) : `${from} → ${to}`; }

  /** A model-written text as the screen shows it: figures filled in, ids replaced by names. The coverage share
   * never stands bare (2.2.0, V7): its scope follows it, in the run's language. */
  const scope = () => t("p.coverage.scope", { layers: fmtInt(evidenceBase(result || {}).layers || 0, run.lang || lang) }, run.lang || lang);
  const plain = (text, values = facts) => renderFacts(inLang(text, lang).replace(/\{\{fact:coverage\}\}/g, (m) => `${m} ${scope()}`), { ...facts, ...(values || {}) }, run.lang || lang)
    .replace(/(?<![\p{L}\p{N}])B-\d{2}(?![\p{L}\p{N}])/gu, (id) => (blocks.has(id) ? `“${blockName(id)}”` : id))
    .replace(/(?<![\p{L}\p{N}])L[1-3](?![\p{L}\p{N}])/gu, (id) => (levers.some((l) => l.lever_id === id) ? `“${leverTitle(id)}”` : id));

  const service = {
    id: entry?.id || run.entryId || null,
    name: entry ? t(`p.case.${entry.id}`, null, lang) : run.query || "",
    short: entry ? t(`p.case.${entry.id}.short`, null, lang) : run.query || "",
    // The names the catalogue knows the service by ("ePayBL"), which its own steps name without explaining.
    names: entry ? [...new Set([entry.names?.en, entry.names?.de, ...(entry.aliases || [])].filter(Boolean))] : []
  };
  const S = service.short;
  const notService = run.notService;
  const scored = scoredLayers(result);
  const complete = !!result && run.scoredOnce;
  const weakest = result?.weakest ? { id: result.weakest.block_id, name: blockName(result.weakest.block_id), level: result.weakest.level, ties: result.weakest.ties } : null;
  const lowest = result ? result.blocks.filter((b) => !b.unscored).sort((a, b) => a.level - b.level || LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer))[0] || null : null;
  const chain = result ? links(result) : null;
  // 2.2.0: the weakest essential block with the blocks it covers and those lower outside it (SA-12), a missing
  // side named (SA-11), and a block's short name for the header's figures (V10).
  const tile = result ? essentialTile(result) : null;
  const covered = new Set(tile?.covered || []);
  const missingSide = (b) => (b?.partly_unknown ? ((b.tech_class || "UNKNOWN") === "UNKNOWN" ? "maker" : "operator") : null);
  const lowerSet = new Set((tile?.lower || []).map((x) => x.id));
  // V1's alternative (cold read, 2.2.0): the tile leads with the lowest block of all, the blocks at the lowest
  // level below the essential set that share its provisional side, and puts the essential set in its second line.
  const leadLow = (() => {
    const low = tile?.lower || [];
    if (!low.length) return [];
    const min = Math.min(...low.map((x) => x.level));
    const first = low.find((x) => x.level === min);
    const sideOf = (x) => (x.provisional ? missingSide(blocks.get(x.id)) : null);
    return low.filter((x) => x.level === min && x.provisional === first.provisional && sideOf(x) === sideOf(first));
  })();
  const leadSet = new Set(leadLow.map((x) => x.id));
  const shortName = (id) => { const b = blocks.get(id); return b ? inLang(b.short, lang) || inLang(b.name, lang) : id; };
  const pages = run.research.filter((s) => s.kind === "fetch" && s.ok).length;
  const quotes = new Set(run.evidence.filter((c) => c.verified && c.quote).map((c) => `${c.url}|${c.quote}`)).size;
  const sources = (list) => (list || []).filter((c) => c.verified && c.quote).map((c) => ({ quote: c.quote, url: c.url, title: c.title || c.url, read: c.read_on ? fmtDate(c.read_on, lang) : "", lang: c.lang || "", supports: c.supports || [] }));
  const ended = run.end && !["done", "not_a_service"].includes(run.end.status) ? { status: run.end.status } : null;
  const pending = ended ? { kind: "empty", text: t("p.stage.stopped", null, lang) } : { kind: "wait", text: t("p.stage.working", null, lang) };
  const agent = (i) => run.narration.filter((m) => m.step === i).map((m) => ({ text: plain(m.text, m.values), unchecked: m.audit === "unchecked" }));
  const steps = [];

  // 1 Understand: the service as its own pages describe it, with who offers and who runs it.
  const pr = run.profile;
  const operatorKnown = pr && pr.operator && !/^(unknown)$/i.test(String(pr.operator.name || "").trim()) && pr.operator.country !== "UNKNOWN";
  steps.push({
    title: !pr ? t("p.s1.title.wait", { service: S }, lang) : operatorKnown ? t("p.s1.title", { service: S, operator: partyName(pr.operator, lang) }, lang) : t("p.s1.title.noOperator", { service: S }, lang),
    // The claim's figure: who runs it, under the highlighter (Vici 2.0's claim); the other steps mark their number.
    mark: pr && operatorKnown ? partyName(pr.operator, lang) : null,
    // Only a title that states a result carries the "Main finding" tag: one that says what is under way, what is
    // missing or what the person did is a status (cold read, 2.2.0, SA-18).
    status: !pr || !operatorKnown,
    lead: t("p.s1.lead", null, lang),
    // What each panel shows, said once on screen (2.2.0, SA-18).
    relation: t("p.panel.relation", null, lang),
    // A replay says once what it is: what is real, what is replayed, and who works out the figures (cold read, 2.2.0).
    replayed: mode === "live" ? null : t("p.replay.what", null, lang),
    stage: pr ? {
      kind: "service", name: service.name, what: plain(pr.what), how: plain(pr.how), status: plain(pr.status),
      rows: [
        { label: t("p.s1.offered", null, lang), value: partyName(pr.owner, lang) },
        { label: t("p.s1.runBy", null, lang), value: partyName(pr.operator, lang) }
      ],
      sources: sources(pr.evidence),
      // A state's platform (2.1.0, brief SA-05): said once, where the case begins.
      note: entry?.scope === "state" ? t("p.s1.state", null, lang) : ""
    } : run.choice && !run.chosen ? { kind: "choice", question: plain(run.choice.question), candidates: run.choice.candidates.map((c, i) => ({ index: i, name: plain(c.name), text: plain(c.description) })) } : pending
  });

  // 2 Research: the six layers and the blocks the agent found in each, with who makes and who runs them.
  // As in any table an editor sets, a name with its short form in brackets is written out once and then
  // goes by the short form: "Informationstechnikzentrum Bund (ITZBund)", then "ITZBund".
  const seen = new Set();
  const once = (name) => {
    const m = /^(.+) \(([^()]{2,12})\)$/.exec(name || "");
    if (!m) return name;
    if (seen.has(name)) return m[2];
    seen.add(name);
    return name;
  };
  const rows = LAYERS.map((l) => {
    const inLayer = [...blocks.values()].filter((b) => b.layer === l);
    const st = run.layers[l];
    return {
      layer: l, name: t(`p.layer.${l}`, null, lang),
      // A layer whose blocks have neither maker nor operator determined says so in words (SA-16).
      status: inLayer.length ? (inLayer.every((b) => (b.tech_class || "UNKNOWN") === "UNKNOWN" && (b.operator_class || "UNKNOWN") === "UNKNOWN") ? "recognised" : "blocks") : st?.status || "open",
      reason: st ? plain(st.reason) : "",
      blocks: inLayer.map((b) => ({
        id: b.id, name: blockName(b.id), critical: b.criticality === "critical", criticality: t(`p.crit.${b.criticality}`, null, lang),
        made: { who: once(partyName(b.tech, lang)), where: place(b.tech_class, lang) },
        run: { who: once(partyName(b.operator, lang)), where: place(b.operator_class, lang) },
        sources: sources(b.evidence)
      }))
    };
  });
  const blockCount = blocks.size;
  const layersWithBlocks = rows.filter((r) => r.blocks.length).length;
  steps.push({
    title: notService ? t("p.s2.title.none", null, lang) : !blockCount ? t("p.s2.title.wait", null, lang)
      : blockCount === 1 ? t("p.s2.title.one", null, lang)
        : t("p.s2.title", { blocks: fmtInt(blockCount, lang), layers: fmtInt(layersWithBlocks, lang) }, lang),
    status: notService || !blockCount,
    lead: notService ? t("p.s2.lead.none", { pages: fmtInt(pages, lang) }, lang) : t("p.s2.lead", { pages: fmtInt(pages, lang), quotes: fmtInt(quotes, lang) }, lang),
    stage: notService ? { kind: "empty", text: t("p.stage.notService", null, lang) } : blockCount || Object.keys(run.layers).length ? { kind: "layers", rows } : pending
  });

  // 3 Score: code gives every block its level and every layer its score. Each block says its criticality in
  // words and carries the tile's marks; its make-up and its layer's arithmetic open where the eye is.
  const sumOf = (l) => {
    const s = result ? layerSum(result, l) : null;
    if (!s || s.value === null) return null;
    const expr = `(${s.terms.map((x) => `${fmtInt(x.level, lang)} × ${fmtInt(x.weight, lang)}`).join(" + ")}) ÷ ${fmtInt(s.weights, lang)} × 25 = ${exactScore(s.value, lang)}`;
    const named = s.terms.map((x) => blockWords(blockName(x.id), x.criticality, x.level, lang));
    return { expr, named, text: t("p.sum.layer", { expr, blocks: andList(named, lang) }, lang), terms: s.terms.length };
  };
  // The blocks the tile covers carry its mark, the lower ones the mark of its second line (2.2.0, SA-12); a
  // level a missing side sets says which side (SA-11).
  const marksOf = (b) => {
    const out = [];
    // Where the tile covers every essential block, their mark says so in the tile's own words, not "weakest"
    // beside a level no block falls below (cold read, 2.2.0).
    if (covered.has(b.id)) {
      const all = tile.covered.length === tile.essential && tile.essential > 1;
      // Where no block lies lower, the tile leads with the essential block itself: its mark is the tile's, "weakest
      // block"; "lowest essential block" beside it read as a second name for the same block (cold read, 2.2.0).
      out.push(all ? { kind: "weakest", even: true, text: t(tile.essential === 2 ? "p.flag.weakest.both" : "p.flag.weakest.all", { n: fmtInt(tile.essential, lang), level: fmtInt(tile.level, lang) }, lang) }
        : { kind: "weakest", text: t(leadLow.length ? "p.flag.weakest" : "p.flag.lowest.essential", null, lang) });
    }
    // "below the essential blocks" read as "among the essential blocks" (cold read, 2.2.0): the level says it.
    if (lowerSet.has(b.id)) out.push({ kind: "lower", lead: leadSet.has(b.id), text: t(leadSet.has(b.id) ? "p.flag.lowest" : "p.flag.lower", { level: fmtInt(tile.level, lang) }, lang) });
    if (b.unscored) out.push({ kind: "unknown", text: t("p.flag.unknown", null, lang) });
    if (missingSide(b)) out.push({ kind: "provisional", text: t(`p.flag.prov.${missingSide(b)}`, null, lang) });
    return out;
  };
  const makeupOf = (b) => {
    const m = makeup(b);
    const side = (party, cls, detail, level) => ({ who: partyName(party, lang), where: place(cls, lang), detail, level, levelText: level === null ? t("p.mk.noLevel", null, lang) : t("p.levelOf", { n: fmtInt(level, lang) }, lang) });
    const lic = m.tech.licence === "unknown" && m.tech.level === 2 ? "p.mk.licence.unknown.counts" : `p.mk.licence.${m.tech.licence}`;
    const host = m.op.hosting === "UNKNOWN" && m.op.level === 0 ? "p.mk.hosting.UNKNOWN.counts" : `p.mk.hosting.${m.op.hosting}`;
    return {
      made: side(b.tech, m.tech.cls, t(lic, null, lang), m.tech.level),
      run: side(b.operator, m.op.cls, t(host, null, lang), m.op.level),
      rule: t(m.rule === "capped" ? `p.mk.rule.capped.${m.tech.level === null ? "maker" : "operator"}` : `p.mk.rule.${m.rule}`, { n: m.level === null ? "" : fmtInt(m.level, lang) }, lang),
      crit: t(`p.mk.crit.${b.criticality}`, null, lang),
      sources: sources(b.evidence)
    };
  };
  // A layer whose score sits below the tile's level says why beside its score: the block that holds it down,
  // never essential (2.2.0, SA-12).
  const whyLow = (l, lay) => {
    if (!tile || tile.level === null || !lay || lay.score === null || lay.score >= 25 * tile.level - 1e-9) return "";
    const terms = layerSum(result, l).terms;
    const min = Math.min(...terms.map((x) => x.level));
    const low = terms.filter((x) => x.level === min);
    if (low[0].criticality === "critical") return "";
    const prov = low.every((x) => blocks.get(x.id)?.partly_unknown) ? t("p.layer.why.prov", null, lang) : "";
    return tn(`p.layer.why.${low[0].criticality}`, low.length, { n: fmtInt(low.length, lang), level: fmtInt(min, lang), prov }, lang);
  };
  const levelRows = LAYERS.map((l) => {
    const lay = result?.layers?.[l] || null;
    const inLayer = (result?.blocks || []).filter((b) => b.layer === l);
    return {
      layer: l, name: t(`p.layer.${l}`, null, lang), score: lay && lay.score !== null ? fmtScore(lay.score, lang) : null,
      status: lay ? (lay.score !== null ? "scored" : inLayer.length ? "recognised" : lay.status) : run.layers[l]?.status || "open",
      why: whyLow(l, lay),
      sum: sumOf(l),
      blocks: inLayer.map((b) => ({
        id: b.id, name: blockName(b.id), level: b.unscored ? null : b.level, partly: !!b.partly_unknown, critical: b.criticality === "critical",
        crit: b.criticality, criticality: t(`p.crit.${b.criticality}`, null, lang), marks: marksOf(b), makeup: makeupOf(b),
        weakest: weakest?.id === b.id, lowest: chain?.lower?.[0]?.id === b.id
      }))
    };
  });
  // The overall score in one line, and its arithmetic one click away.
  const overallLine = (() => {
    if (!result || result.overall === null) return null;
    const o = overallSum(result);
    const all = o.layers.map((x) => fmtScore(x.score, lang));
    const detail = `(${all.join(" + ")}) ÷ ${fmtInt(o.layers.length, lang)} = ${exactScore(o.score, lang)}`;
    // "Blocks recognised" for one block read as a miscount (cold read, 2.2.0).
    const one = (l) => result.blocks.filter((b) => b.layer === l).length === 1;
    const left = o.left.map((x) => t("p.sum.left", { layer: t(`p.layer.${x.layer}`, null, lang), why: t(`p.layer.${x.status === "scored" ? "open" : x.status}${x.status === "recognised" && one(x.layer) ? ".one" : ""}`, null, lang) }, lang));
    const low = [...o.layers].sort((a, b) => a.score - b.score || LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer))[0];
    const vars = { score: fmtScore(o.score, lang), n: fmtInt(o.layers.length, lang) };
    let text;
    if (o.layers.every((x) => Math.round(x.score) === Math.round(o.layers[0].score))) text = t("p.sum.overall.even", { ...vars, each: fmtScore(o.layers[0].score, lang) }, lang);
    else {
      const s = layerSum(result, low.layer);
      const lowBlock = [...s.terms].sort((a, b) => a.level - b.level)[0];
      const layerName = t(`p.layer.${low.layer}.in`, null, lang);
      text = t(s.terms.length === 1 ? "p.sum.overall.one" : "p.sum.overall.many", { ...vars, layer: layerName, s: fmtScore(low.score, lang), level: fmtInt(lowBlock.level, lang) }, lang);
    }
    // The evidence base replaces the coverage percentage (2.2.0, V7): layers with evidence, blocks with both sides.
    const eb = evidenceBase(result);
    const na = LAYERS.filter((l) => result.layers[l]?.status === "not_applicable").length;
    const base = t("p.sum.base", { layers: fmtInt(eb.layers, lang), na: na ? t("p.sum.base.na", { n: fmtInt(na, lang) }, lang) : "", both: fmtInt(eb.bothSides, lang), blocks: fmtInt(eb.blocks, lang) }, lang);
    // What the layers left out could do to the overall, where the mean is formed (2.2.0, V4): each scores 0 to
    // 100 once its blocks are known; the range is the open question's, from the engine on copies.
    const lq = o.left.length ? openQuestions(result).questions.find((q) => q.kind === "layers") : null;
    const range = lq ? t(lq.layers.length === 1 ? "p.sum.range.one" : "p.sum.range.many", { k: fmtInt(lq.layers.length, lang), lo: fmtScore(lq.overall[1], lang), hi: fmtScore(lq.overall[2], lang) }, lang) : "";
    return { text, detail, left, range, base, open: t("p.sum.open", { score: fmtScore(o.score, lang) }, lang) };
  })();
  // Every make-up the page can open, by its opener's key, at any step: a block (the Score step's and the
  // tiles'), a layer's score and the overall score.
  const makeups = {};
  for (const r of levelRows) {
    if (r.sum) makeups[`layer:${r.layer}`] = { kind: "layer", title: t("p.mk.layerOpen", { layer: r.name, score: r.score }, lang), expr: r.sum.expr, blocks: r.sum.named };
    for (const b of r.blocks) makeups[`block:${b.id}`] = { kind: "block", title: b.name, level: b.level, ...b.makeup, layer: r.sum ? { name: r.name, expr: r.sum.expr } : null };
  }
  if (overallLine) makeups.overall = { kind: "overall", title: t("p.sum.title", null, lang), detail: overallLine.detail, left: overallLine.left, range: overallLine.range, base: overallLine.base };
  // The level key stands under the layers; what criticality, the points and exclusive non-EU control mean stands
  // in the story column (2.2.0, V9); the marks on Score are words, the tile's own. A provisional 2 has its own
  // line in the key (SA-11).
  const key = {
    // The provisional line comes last and spans the key's width: 4 to 0 and "?" read down two columns above it.
    levels: [[4], [3], [2], [1], [0], [null], [2, true]].map(([n, prov]) => ({ level: n, provisional: !!prov, text: t(prov ? "p.legend.prov" : `p.legend.${n ?? "gap"}`, null, lang) })),
    crit: ["critical", "important", "supporting"].map((c) => ({ term: t(`p.key.${c}.term`, null, lang), text: t(`p.key.${c}`, null, lang) })),
    points: t("p.key.points", null, lang),
    exclusive: { term: t("p.key.exclusive.term", null, lang), text: t("p.key.exclusive", null, lang) }
  };
  const score = result?.overall;
  steps.push({
    title: notService ? t("p.s3.title.none", null, lang) : !complete ? t("p.s3.title.wait", null, lang)
      : score === null ? t("p.s3.title.noScore", null, lang)
        // On all six layers the count adds nothing to the tile's; on fewer it is part of the finding.
        : t(scored === 6 ? "p.s3.title.all" : "p.s3.title", { score: fmtScore(score, lang), scored: fmtInt(scored, lang) }, lang),
    status: notService || !complete || score === null,
    lead: notService ? t("p.s3.lead.none", null, lang) : t("p.s3.lead", null, lang),
    stage: notService ? { kind: "empty", text: t("p.stage.notNeeded", null, lang) } : complete ? { kind: "levels", rows: levelRows, weakest, lowest: lowest ? { id: lowest.id, name: blockName(lowest.id), level: lowest.level } : null, key } : pending,
    sum: complete && !notService ? overallLine : null,
    key: complete && !notService ? key : null
  });

  // 4 Your review: the agent asks a person to check its findings before it recommends anything.
  const rv = run.review;
  const focus = rv ? (rv.block_ids || []).map((id) => blocks.get(id)).filter(Boolean) : [];
  const reviewOpen = !!rv && !run.reviewed;
  const one = focus.length === 1 ? focus[0] : null;
  steps.push({
    title: notService ? t("p.s4.title.none", null, lang) : !rv ? t("p.s4.title.wait", null, lang)
      : run.reviewed ? t(run.reviewed.action === "skip" ? "p.s4.title.skipped" : "p.s4.title.confirmed", null, lang)
        // A provisional level says so in the title too: "level 2" alone read as a finding (cold read, 2.2.0, SA-11).
        : one && one.level !== null ? t(blocks.get(one.id)?.partly_unknown ? "p.s4.title.prov" : "p.s4.title", { block: blockName(one.id), level: fmtInt(one.level, lang) }, lang) : t("p.s4.title.many", { n: fmtInt(focus.length, lang) }, lang),
    lead: notService ? t("p.s4.lead.none", null, lang) : t(run.reviewed ? "p.s4.lead.done" : "p.s4.lead", null, lang),
    // A title that reports what the person did is a status, not a finding: it carries no "Main finding" tag; nor does
    // a provisional level, which is a gap in the sources, not a finding (SA-11).
    status: notService || !rv || !!run.reviewed || !!(one && blocks.get(one.id)?.partly_unknown),
    agent: rv ? [{ text: plain(rv.summary, rv.values), unchecked: false }] : [],
    stage: notService ? { kind: "empty", text: t("p.stage.notNeeded", null, lang) } : rv ? {
      kind: "review", status: run.reviewed ? run.reviewed.action : "open",
      blocks: focus.map((b) => ({
        id: b.id, name: blockName(b.id), layer: t(`p.layer.${b.layer}`, null, lang), criticality: t(`p.crit.${b.criticality}`, null, lang),
        level: b.unscored ? null : b.level, partly: !!b.partly_unknown, side: missingSide(b) ? t(`p.side.${missingSide(b)}`, null, lang) : "", why: levelWhy(b, lang),
        made: { who: partyName(b.tech, lang), where: place(b.tech_class, lang) },
        run: { who: partyName(b.operator, lang), where: place(b.operator_class, lang) },
        sources: backing(sources(b.evidence), b, focus.length > 1 ? 1 : 2), show: focus.length > 1 ? 1 : 2
      }))
    } : pending
  });

  // 5 Recommend: actions priced on a copy of the blocks, each with its arithmetic, then the open questions code
  // derives, ranked by what their answers could change (2.2.0, SA-14, SA-15); the person approves one or keeps
  // things as they are, and the agent drafts the memo.
  const decided = run.decision?.lever_id || null;
  const memo = run.memo;
  const keepScore = run.levers?.keep?.facts?.["score.overall"] ?? score;
  const measures = result ? Object.fromEntries(levers.map((l) => [l.lever_id, measureOf(result, l)])) : {};
  const leverCards = levers.map((l) => {
    const p = `whatif.${l.lever_id}`;
    const f = l.whatif?.facts || {};
    const M = measures[l.lever_id];
    const zero = !!M && Object.values(M.figures).every(([a, b]) => (a ?? -1) === (b ?? -1) || (a !== null && b !== null && Math.abs(a - b) < 1e-9));
    return {
      id: l.lever_id, title: plain(l.title), assumption: l.assumption ? plain(l.assumption) : "", rationale: plain(l.rationale, { ...(run.levers?.values || {}), ...f }),
      overall: f[`${p}.overall`] ?? null, delta: f[`${p}.delta`] ?? null,
      weakest: f[`${p}.weakest.level`] ?? null, exclusive: f[`${p}.exclusive_non_eu`] ?? null,
      text: {
        overall: f[`${p}.overall`] === null || f[`${p}.overall`] === undefined ? t("p.noScore", null, lang) : fmtScore(f[`${p}.overall`], lang),
        delta: f[`${p}.delta`] === null || f[`${p}.delta`] === undefined ? "" : (f[`${p}.delta`] > 0.5 ? "+" : f[`${p}.delta`] < -0.5 ? "−" : "±") + fmtScore(Math.abs(f[`${p}.delta`]), lang),
        weakest: f[`${p}.weakest.level`] === null || f[`${p}.weakest.level`] === undefined ? t("p.noScore", null, lang) : t(M?.provisional?.[1] ? "p.levelOf.prov" : "p.levelOf", { n: fmtInt(f[`${p}.weakest.level`], lang) }, lang),
        exclusive: pct(f[`${p}.exclusive_non_eu`], lang),
        // The level the changed block would reach, beside the overall: "the weakest essential block, level 4" beside
        // "75 (+8)" read as the new level of the block that only rises to 2 (cold read, 2.2.0; SA-14).
        block: M?.blocks?.[0] && M.blocks[0].after !== null ? {
          name: shortName(M.blocks[0].id),
          level: t("p.lever.blockLevel", { from: fmtInt(M.blocks[0].before, lang) + (M.blocks[0].beforeProvisional ? ` ${t("p.kpi.prov", null, lang)}` : ""), to: fmtInt(M.blocks[0].after, lang) + (M.blocks[0].afterProvisional ? ` ${t("p.kpi.prov", null, lang)}` : "") }, lang)
        } : null
      },
      zero, open: M ? `measure:${l.lever_id}` : null,
      sources: sources(l.evidence),
      status: decided ? (decided === l.lever_id ? "approved" : "closed") : "open"
    };
  });
  for (const c of leverCards) if (c.open) makeups[c.open] = arithmetic(measures[c.id], c);
  const chosen = leverCards.find((c) => c.id === decided) || null;
  const questions = (run.levers?.questions || []).map((q) => questionCard(q));
  const asked = questions.find((q) => q.id === decided) || null;
  const effective = leverCards.filter((c) => !c.zero);
  const first = effective[0]?.id || questions[0]?.id || null;
  // What could take the weak blocks' place: the actions above, and starting points for research that public
  // sources name, alphabetical and never ranked, only under blocks whose level the evidence sets; a
  // provisional block shows its open question instead (2.2.0, SA-15).
  const collator = new Intl.Collator(lang === "de" ? "de-DE" : "en-GB", { sensitivity: "base" });
  const points = run.levers?.starting_points || [];
  const scoreOf = (id) => (others?.[id] && !others[id].notService && others[id].overall !== null && others[id].overall !== undefined ? others[id] : null);
  // Starting points stand only under evidenced weak blocks; a provisional block's open question stands on the
  // stage instead (2.2.0, SA-15).
  const alternatives = run.levers && result ? weakBlocks(result).filter((id) => !(blocks.get(id)?.partly_unknown || blocks.get(id)?.unscored)).map((id) => {
    const b = blocks.get(id);
    const starting = points.filter((p) => p.block_id === id).map((p) => {
      const src = sources(p.evidence)[0] || null;
      const cat = p.catalogue_id ? scoreOf(p.catalogue_id) : null;
      return {
        // A service of the catalogue goes by the name it has here; any other by the name its source gives.
        key: `alt:${id}:${inLang(p.name, "en")}`, name: p.catalogue_id ? t(`p.case.${p.catalogue_id}.short`, null, lang) : inLang(p.name, lang), note: p.note ? plain(p.note) : "",
        level: p.level ?? null,
        levelText: p.level === null || p.level === undefined ? t("p.alt.noLevel", null, lang) : t("p.alt.level", { n: fmtInt(p.level, lang) }, lang),
        source: src,
        catalogue: p.catalogue_id ? { id: p.catalogue_id, name: t(`p.case.${p.catalogue_id}.short`, null, lang), text: cat ? t("p.alt.catalogue", { score: fmtScore(cat.overall, lang), n: fmtInt(cat.layers, lang) }, lang) : "" } : null
      };
    }).sort((x, y) => collator.compare(x.name, y.name));
    // The block by its short name, as the tiles call it: the story's column has room for few words (2.2.0).
    return { block: { id, name: shortName(id), level: b?.level ?? null, provisional: false, criticality: t(`p.crit.${b?.criticality || "supporting"}`, null, lang) }, starting, none: !starting.length };
  }) : [];
  // Each starting point opens its source and, where the source shows it, the level the method would give.
  for (const a of alternatives) {
    for (const p of a.starting) makeups[p.key] = { kind: "alt", title: p.name, level: p.level ?? undefined, levelText: p.levelText, note: p.note, catalogue: p.catalogue?.text ? `${p.catalogue.name}: ${p.catalogue.text}` : "", source: p.source, block: a.block.name };
  }
  // Comparable services: the other assessed services of the function group, best first, with this case among them.
  const group = entry?.group && entry.group !== "self" ? entry.group : null;
  const comparableView = group && result ? (() => {
    if (!others) return { group: t(`p.group.${group}`, null, lang), pending: true, items: [] };
    const list = comparable(catalogueEntries(), others, entry.id);
    const mine = { id: entry.id, overall: result.overall, layers: scored, na: LAYERS.filter((l) => result.layers[l]?.status === "not_applicable").length, current: true, range: rangeOf(result), weakest: tile && tile.level !== null
      ? { level: tile.level, provisional: tile.provisional, essential: tile.essential, covered: tile.covered.map((id) => ({ id, name: blocks.get(id)?.short || blocks.get(id)?.name || id, side: missingSide(blocks.get(id)) })) } : null };
    const items = [...list, mine].filter((x) => x.overall !== null).sort((a, b) => b.overall - a.overall || (a.current ? -1 : b.current ? 1 : a.id.localeCompare(b.id)))
      .map((x) => ({ id: x.id, name: t(`p.case.${x.id}.short`, null, lang), what: t(`p.case.${x.id}.tip`, null, lang), score: fmtScore(x.overall, lang),
        of: t("p.kpi.layers", { n: fmtInt(x.layers, lang) }, lang),
        // A layer that does not apply says so, as in All services: "4 of 6 layers" beside "the layer left out" did not add up (cold read, 2.2.0).
        na: x.na ? tn("p.ov.na", x.na, { n: fmtInt(x.na, lang) }, lang) : "", range: rangeWords(x.range, lang), current: !!x.current,
        weakest: weakestWords(x.weakest, lang) }));
    // Which scores higher, on each of the two figures the list shows: "better" read as either, and the list alone
    // ranks by one (cold read, 2.2.0). Rounded as shown, so a 90 never "scores higher" than another 90.
    const rivals = [...list].filter((x) => x.overall !== null);
    const name = (x) => t(`p.case.${x.id}.short`, null, lang);
    const up = rivals.filter((x) => Math.round(x.overall) > Math.round(result.overall)).sort((a, b) => b.overall - a.overall);
    const mineW = mine.weakest?.level ?? null;
    const upW = mineW === null ? [] : rivals.filter((x) => x.weakest && x.weakest.level !== null && x.weakest.level > mineW).sort((a, b) => b.weakest.level - a.weakest.level);
    const verdict = list.length ? [
      up.length ? t("p.comp.higher", { list: andList(up.map((x) => t("p.comp.withScore", { name: name(x), score: fmtScore(x.overall, lang) }, lang)), lang) }, lang) : t("p.comp.higher.none", null, lang),
      mineW === null ? "" : upW.length ? t("p.comp.higherWeakest", { list: andList(upW.map((x) => t("p.comp.withLevel", { name: name(x), level: fmtInt(x.weakest.level, lang) }, lang)), lang) }, lang) : t("p.comp.higherWeakest.none", null, lang)
    ].filter(Boolean).join(" ") : "";
    return { group: t(`p.group.${group}`, null, lang), pending: false, items, none: !list.length, verdict };
  })() : null;
  let s5title;
  // An action's claim marks the score it would reach, not the one it leaves (review, 3.0.0).
  let s5mark = null;
  if (notService) s5title = t("p.s5.title.none", null, lang);
  else if (!run.levers) s5title = t("p.s5.title.wait", null, lang);
  else if (memo && memo.status !== "pending") s5title = t(memo.status === "approved" ? "p.s5.title.approved" : "p.s5.title.rejected", null, lang);
  else if (decided) s5title = memo ? t("p.s5.title.memo", null, lang) : t("p.s5.title.drafting", null, lang);
  // The title never presents an open question's best case as a rise, nor an action that moves nothing.
  else if (effective.length === 1 && effective[0].overall !== null && keepScore !== null && keepScore !== undefined) {
    s5title = Math.round(effective[0].overall) > Math.round(keepScore)
      ? t("p.s5.title.one", { from: fmtScore(keepScore, lang), to: (s5mark = fmtScore(effective[0].overall, lang)) }, lang)
      : t("p.s5.title.oneSame", { score: fmtScore(keepScore, lang) }, lang);
  } else if (effective.length > 1) s5title = t("p.s5.title.many", { n: fmtInt(effective.length, lang) }, lang);
  else if (questions.length === 1) s5title = t("p.s5.title.questions.one", { priority: questions[0].priorityWord }, lang);
  else if (questions.length) s5title = t("p.s5.title.questions.other", { n: fmtInt(questions.length, lang) }, lang);
  else s5title = t("p.s5.title.none", null, lang);
  const memoStage = memo ? {
    kind: "memo", status: memo.status, decision: decided, lever: chosen ? chosen.title : asked ? asked.ask : null,
    subject: plain(memo.subject, memo.values), body: plain(memo.body, memo.values).split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
    figures: asked
      ? [{ label: t("p.memo.range", null, lang), value: asked.range }, { label: t("p.memo.keys", null, lang), value: asked.keys }, { label: t("p.memo.priority", null, lang), value: asked.priorityWord }]
      : [
        { label: t("p.memo.score", null, lang), value: chosen ? change(fmtScore(keepScore, lang), chosen.overall === null ? t("p.noScore", null, lang) : chosen.text.overall) : fmtScore(keepScore, lang) },
        // The block the action changes, with the level it would reach, as the action's card shows it (cold read, 2.2.0).
        ...(chosen?.text.block ? [{ label: chosen.text.block.name, value: chosen.text.block.level }] : []),
        ...(chosen ? [{ label: t("p.memo.weakest", null, lang), value: change(tile && tile.level !== null ? t(tile.provisional ? "p.levelOf.prov" : "p.levelOf", { n: fmtInt(tile.level, lang) }, lang) : t("p.noScore", null, lang), chosen.text.weakest) }] : [])
      ],
    meta: t("p.memo.meta", { service: S, date: fmtDate(memo.date || run.asOf || new Date().toISOString().slice(0, 10), lang) }, lang)
  } : null;
  steps.push({
    title: s5title,
    mark: s5mark,
    // Only an action's effect is a finding here; open questions, a memo and nothing to change are statuses.
    status: !!decided || notService || !run.levers || !effective.length,
    lead: notService ? t("p.s5.lead.none", null, lang) : t(decided ? "p.s5.lead.decided" : "p.s5.lead", null, lang),
    agent: agent(4),
    // The starting points stand beside the decision; once it is taken, the step is about the memo.
    alternatives: decided ? [] : alternatives,
    comparable: decided ? null : comparableView,
    stage: notService ? { kind: "empty", text: t("p.stage.notNeeded", null, lang) }
      : memoStage && decided ? memoStage
        : run.levers ? {
          kind: "levers", levers: [...effective, ...leverCards.filter((c) => c.zero)], questions, first,
          // The open details that would change no figure, by name where code finds the same ones (cold read, 2.2.0).
          still: run.levers.questions_still ? (() => {
            const items = result ? openQuestions(result).stillItems : [];
            const n = run.levers.questions_still;
            if (items.length !== n) return tn("p.q.still", n, { n: fmtInt(n, lang) }, lang);
            const what = items.map((x) => t(`p.q.stillItem.${x.kind === "block" ? "block" : x.kind}`, { name: blockName(x.ids[0]) }, lang));
            return tn("p.q.still.list", n, { n: fmtInt(n, lang), list: andList(what, lang) }, lang);
          })() : "",
          keep: { overall: keepScore === null || keepScore === undefined ? t("p.noScore", null, lang) : fmtScore(keepScore, lang), status: decided === "keep" ? "approved" : decided ? "closed" : "open" }
        }
          : decided ? { kind: "wait", text: t("p.stage.drafting", null, lang) } : pending
  });

  /** An open question as Recommend shows it: what is unknown, what the answer could change, the risk, its priority. */
  function questionCard(q) {
    const w = questionWords(q, lang);
    const [now, lo, hi] = q.overall;
    const f = (x) => fmtScore(x, lang);
    const range = Math.abs(lo - now) < 1e-9 ? t("p.q.range.up", { now: f(now), hi: f(hi) }, lang)
      : Math.abs(hi - now) < 1e-9 ? t("p.q.range.down", { now: f(now), lo: f(lo) }, lang) : t("p.q.range.both", { now: f(now), lo: f(lo), hi: f(hi) }, lang);
    const keys = [];
    const [wn, wlo, whi] = q.weakest || [];
    if (wn !== null && wn !== undefined && (wlo < wn || whi > wn)) {
      const v = { now: fmtInt(wn, lang), lo: fmtInt(wlo, lang), hi: fmtInt(whi, lang) };
      keys.push(t(wlo < wn && whi > wn ? "p.q.weakest.both" : whi > wn ? "p.q.weakest.up" : "p.q.weakest.down", v, lang));
    }
    // The weakest block of all, where it is not essential and the answer moves it: "no other key figure moves" beside
    // a question on the very block the tile leads with read as wrong (cold read, 2.2.0). Its priority stays V3's.
    const [ln, llo, lhi] = q.lowest || [];
    if (leadLow.length && ln !== null && ln !== undefined && llo !== null && (llo < ln || lhi > ln)) {
      const v = { now: fmtInt(ln, lang), lo: fmtInt(llo, lang), hi: fmtInt(lhi, lang) };
      keys.push(t(llo < ln && lhi > ln ? "p.q.lowest.both" : lhi > ln ? "p.q.lowest.up" : "p.q.lowest.down", v, lang));
    }
    const [xn, , xhi] = q.exclusive || [];
    if (xhi !== null && xhi !== undefined && xhi > (xn ?? 0) + 1e-9) keys.push(t("p.q.exclusive", { now: pct(xn ?? 0, lang), hi: pct(xhi, lang) }, lang));
    return {
      id: q.question_id, kind: q.kind, priority: q.priority, priorityWord: w.priority, priorityText: t("p.q.priority.label", { p: w.priority }, lang),
      ask: w.ask, known: w.known, risk: w.riskShort, canLower: !!q.canLower,
      // One layer's own range only where there are several; for the layers the other key figures depend on the
      // blocks found there, which no range can say (V4).
      range: q.each && (q.layers || []).length > 1 ? `${range} (${t("p.q.each", { lo: f(q.each[0]), hi: f(q.each[1]) }, lang)})` : range,
      keys: keys.length ? keys.join("; ") : t(q.kind === "layers" ? "p.q.noKey.layers" : "p.q.noKey", null, lang),
      status: decided ? (decided === q.question_id ? "approved" : "closed") : "open"
    };
  }

  /**
   * An action's arithmetic as words (2.2.0, SA-14): each block it changes, each layer, the overall with the layers
   * it leaves out, the unknown fields and how they count, and which key figures move. M: js/chain.js's measureOf.
   */
  function arithmetic(M, card) {
    const all = [...M.overall.before.layers, ...M.overall.after.layers].map((x) => x.score);
    const dec = all.some((x) => Math.abs(x - Math.round(x)) > 1e-9) ? 1 : 0;
    const num = (x) => new Intl.NumberFormat(locale(lang), { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(x);
    const mean = (o) => `(${o.layers.map((x) => num(x.score)).join(" + ")}) ÷ ${fmtInt(o.layers.length, lang)} = ${exactScore(o.score, lang)}`;
    const layerExpr = (x) => (x.value === null ? t("p.noScore", null, lang) : `(${x.terms.map((y) => `${fmtInt(y.level, lang)} × ${fmtInt(y.weight, lang)}`).join(" + ")}) ÷ ${fmtInt(x.weights, lang)} × 25 = ${exactScore(x.value, lang)}`);
    const sideOf = (party, cls, level) => t("p.ar.side", { who: partyName(party, lang) === t("p.party.unknown", null, lang) ? place(cls, lang) : partyName(party, lang), level: level === null ? "–" : fmtInt(level, lang) }, lang);
    const lines = M.blocks.map((B) => {
      const b = blocks.get(B.id);
      // The new party is one in a place, not the place: "an operator in another EU state (level 4)" (cold read, 2.2.0).
      const to = (c) => t(`p.ar.to.${c.side}`, { place: t(`p.in.${c.to.cls}`, null, lang), level: c.to.level === null ? "–" : fmtInt(c.to.level, lang) }, lang);
      // A side no source names is set, not changed: "the operator, not determined today, would be …" (SA-11).
      const changed = B.changed.map((c) => (c.side === "maker" || c.side === "operator"
        ? (c.from.cls === "UNKNOWN" ? t(`p.ar.set.${c.side}`, { to: to(c) }, lang) : t(`p.ar.change.${c.side}`, { from: sideOf(c.from.party, c.from.cls, c.from.level), to: to(c) }, lang))
        : t(`p.ar.change.${c.side}`, { from: t(c.side === "hosting" ? `p.mk.hosting.${c.from}` : `p.mk.licence.${c.from}`, null, lang), to: t(c.side === "hosting" ? `p.mk.hosting.${c.to}` : `p.mk.licence.${c.to}`, null, lang) }, lang)));
      const stays = B.stays.map((x) => t(`p.ar.stays.${x.side}`, { who: partyName(x.party, lang), level: x.level === null ? "–" : fmtInt(x.level, lang) }, lang));
      const lvl = (n, prov) => (n === null ? "–" : prov ? t("p.ar.prov", { level: fmtInt(n, lang), side: t(`p.side.${missingSide(b) || "maker"}`, null, lang) }, lang) : fmtInt(n, lang));
      return t("p.ar.block", { name: blockName(B.id), from: lvl(B.before, B.beforeProvisional), to: B.after === null ? "–" : fmtInt(B.after, lang) + (B.afterProvisional ? t("p.layer.why.prov", null, lang) : ""), changed: cap(andList(changed, lang)), stays: andList(stays, lang) || "", crit: t(`p.crit.${b?.criticality || "supporting"}`, null, lang) }, lang).replace(/; ;/, ";");
    });
    const layers = M.layers.map((L) => t("p.ar.layer", { layer: t(`p.layer.${L.layer}`, null, lang), before: layerExpr(L.before), after: layerExpr(L.after) }, lang));
    const leftOut = M.left.filter((x) => x.status !== "not_applicable").map((x) => t(`p.layer.${x.layer}`, null, lang));
    const na = M.left.filter((x) => x.status === "not_applicable").map((x) => t("p.sum.left", { layer: t(`p.layer.${x.layer}`, null, lang), why: t("p.layer.not_applicable", null, lang) }, lang));
    const names = { overall: "p.ar.fig.overall", weakest: "p.ar.fig.weakest", exclusive: "p.ar.fig.exclusive" };
    const moved = Object.entries(M.figures).filter(([, [a, b]]) => !((a ?? -1) === (b ?? -1) || (a !== null && b !== null && Math.abs(a - b) < 1e-9))).map(([k]) => t(names[k], null, lang));
    const stayed = Object.entries(M.figures).filter(([k]) => !moved.includes(t(names[k], null, lang))).map(([k]) => t(names[k], null, lang));
    const unknowns = M.unknowns.map((u) => t(`p.ar.unknown.${u.field}`, { name: blockName(u.id) }, lang));
    return {
      kind: "measure", title: card.title, assumption: card.assumption,
      blocks: lines, layers,
      overall: t("p.ar.overall", { before: mean(M.overall.before), after: mean(M.overall.after) }, lang),
      left: [...(leftOut.length ? [t("p.ar.left", { layers: andList(leftOut, lang) }, lang)] : []), ...na],
      unknowns,
      part: Math.abs(M.unknownPart) > 0.05 && M.assumed.length ? t("p.lever.unknownPart", { fields: andList(M.assumed.map((u) => t(`p.ar.assumed.${u.field}`, { name: blockName(u.id) }, lang)), lang) }, lang) : "",
      figures: moved.length ? [t("p.ar.moves", { list: andList(moved, lang) }, lang), ...(stayed.length ? [t("p.ar.stays", { list: andList(stayed, lang) }, lang)] : [])] : [t("p.ar.zero", null, lang)]
    };
  }

  // The agent's words for steps 1 to 3 come from its sentences; step 4 shows its review summary above.
  for (const i of [0, 1, 2]) steps[i].agent = agent(i);
  if (rv) steps[3].agent = [...agent(3), { text: plain(rv.summary, rv.values), unchecked: false }].filter((x, i, a) => a.findIndex((y) => y.text === x.text) === i);

  // Where the page waits for the person, and what it asks.
  const memoOpen = !!memo && memo.status === "pending";
  const leversOpen = !!run.levers && !decided;
  const choiceOpen = !!run.choice && !run.chosen;
  const waits = [choiceOpen, false, false, reviewOpen, leversOpen || memoOpen];
  const turns = [
    choiceOpen ? { text: t("p.turn.choice", null, lang), act: "choose", primary: t("p.act.choose", { name: plain(run.choice.candidates[0]?.name || "") }, lang) } : null,
    null, null,
    reviewOpen ? { text: t("p.turn.review", null, lang), act: "confirm", primary: t("p.act.confirm", null, lang) } : null,
    leversOpen ? (recommendTurn())
      : memoOpen ? { text: t("p.turn.memo", null, lang), act: "memo-approve", primary: t("p.act.memoApprove", null, lang), secondary: t("p.act.memoReject", null, lang), secondaryAct: "memo-reject" } : null
  ];
  /** What Recommend asks: approve the first action, or the first open question when there is no action, or keep. */
  function recommendTurn() {
    const stage = steps[4].stage;
    const acts = (stage.levers || []).filter((c) => !c.zero).length;
    const options = acts + (stage.questions || []).length;
    if (!stage.first) return { text: t("p.turn.keep", null, lang), act: "keep", primary: t("p.act.keep", null, lang) };
    // With one open question and no action, the button names that question, not "the first" (cold read, 2.2.0).
    return { text: t(acts ? (options > 1 ? "p.turn.levers.many" : "p.turn.levers") : "p.turn.questions", null, lang), act: "approve", primary: t(acts ? "p.act.approve" : (stage.questions || []).length === 1 ? "p.act.askOne" : "p.act.ask", null, lang), secondary: t("p.act.keep", null, lang), secondaryAct: "keep" };
  }
  const finished = !!run.end && !run.end.status?.match?.(/^(aborted)$/);
  steps.forEach((s, i) => Object.assign(s, {
    id: STEP_IDS[i], label: t(`p.step.${STEP_IDS[i]}`, null, lang),
    ready: notService ? i <= 1 : i <= run.reached || (!!run.end && i <= Math.max(run.reached, 1)),
    needed: !notService || i <= 1,
    waits: waits[i], turn: waits[i] ? turns[i] : null,
    person: i === 3 || i === 4
  }));

  return { service, steps, kpis: kpis(), log: log(), ended, finished, decided: !!decided, complete, makeups, unknownCritical: chain?.unknownCritical.length ?? null };

  function kpis() {
    const k = {};
    const waiting = mode === "live" && !complete && !notService ? t(run.end ? "p.kpi.stopped" : "p.kpi.waiting", null, lang) : null;
    // Overall score: its value always says on how many of the six layers it rests.
    if (notService) k.score = { value: t("p.kpi.none", null, lang), of: "", note: t("p.kpi.score.none", null, lang) };
    else if (!result || facts["score.overall"] === null || facts["score.overall"] === undefined) k.score = { value: "…", of: "", note: waiting || t("p.kpi.score.empty", null, lang) };
    else {
      const of = t("p.kpi.layers", { n: fmtInt(scored, lang) }, lang);
      // An approved lever is a proposal: the figures stay as assessed, and a note says what it would give, since
      // a struck-through 77 beside 81 read as a change already made (cold read, 2.1.0).
      if (chosen && chosen.overall !== null && Math.round(chosen.overall) !== Math.round(keepScore)) k.score = { value: fmtScore(keepScore, lang), of, note: t("p.kpi.score.lever", { value: chosen.text.overall }, lang), tone: "done" };
      // An open question approved for clarifying changes no figure: the tile stays as assessed (cold read, 2.2.0).
      else if (decided && (decided === "keep" || chosen)) k.score = { value: fmtScore(keepScore, lang), of, note: t(decided === "keep" ? "p.kpi.score.kept" : "p.kpi.score.same", null, lang), tone: "done" };
      else k.score = { value: fmtScore(facts["score.overall"], lang), of, note: complete ? t("p.kpi.score.note", null, lang) : t("p.kpi.score.partial", null, lang) };
    }
    // The weakest essential block and exclusive non-EU control wait until every layer has blocks or a status.
    if (notService) {
      k.weakest = { value: t("p.kpi.none", null, lang), of: "", note: t("p.kpi.noBlocks", null, lang) };
      k.exclusive = { value: t("p.kpi.none", null, lang), note: t("p.kpi.noBlocks", null, lang) };
    } else if (!complete) {
      k.weakest = { value: "…", of: "", note: waiting || t("p.kpi.score.empty", null, lang) };
      k.exclusive = { value: "…", note: waiting || t("p.kpi.score.empty", null, lang) };
    } else {
      // The weakest essential block: its level, provisional where a missing side sets it, the block it covers or
      // their count, then what lies lower outside that set and the essential blocks without a level (2.2.0, SA-12).
      if (!tile || tile.level === null) k.weakest = { value: t("p.kpi.none", null, lang), of: "", note: t("p.kpi.noCritical", null, lang), also: tileLines() };
      else {
        const one = tile.covered.length === 1 ? tile.covered[0] : null;
        const sideOne = one ? missingSide(blocks.get(one)) : null;
        // Several blocks at a provisional level: the side no source names, once (SA-11).
        const sidesMany = one ? [] : [...new Set(tile.covered.map((id) => (blocks.get(id)?.partly_unknown ? missingSide(blocks.get(id)) : null)).filter(Boolean))];
        // Every essential block at one level reads as that, not as "the weakest is at level 4" (cold read, 2.2.0).
        const even = !one && tile.essential > 1 && tile.covered.length === tile.essential;
        // "Level 0 of 4" read as "0 of 4 blocks", and "of 4" hid that the scale starts at 0 (cold read, 2.2.0): the
        // level stands alone; Score's key gives the scale.
        const of = (prov) => (prov ? t("p.kpi.prov", null, lang) : "");
        if (leadLow.length) {
          // The lowest block of all leads; it is not essential, or the essential set would be no higher (V1's alternative).
          // Its criticality in Score's word ("not essential" beside "important" read as two names for one thing, and
          // as "doesn't matter", cold read 2.2.0).
          const L = leadLow[0];
          const side = L.provisional ? missingSide(blocks.get(L.id)) : null;
          const ids = leadLow.map((x) => x.id);
          k.weakest = {
            value: t("p.kpi.level", { n: fmtInt(L.level, lang) }, lang),
            of: of(L.provisional),
            provisional: L.provisional,
            // Once an action is approved, the note says what it would do to the figure, as the score's does (2.2.0).
            // A level that an unknown hosting or licence sets says so too, as a missing side does: "Level 0" alone read as
            // a finding (cold read, 2.2.0; SA-11).
            note: leadLever(ids) || [...(ids.length <= 3 ? critNames(ids) : [t("p.kpi.weakest.some.low", { n: fmtInt(ids.length, lang) }, lang)]), ...(side ? [` · ${t(`p.side.${side}`, null, lang)}`] : rulesOf(ids).map((x) => ` · ${t(`p.side.${x}`, null, lang)}`))],
            tone: saysAction(ids) ? "done" : "",
            also: tileLines()
          };
        } else {
          k.weakest = {
            value: t(even ? "p.kpi.level.all" : "p.kpi.level", { n: fmtInt(tile.level, lang) }, lang),
            of: of(tile.provisional),
            provisional: tile.provisional,
            // Once an action is approved, the note says what it would do to the figure, as the score's does (2.2.0).
            note: leadLever(tile.covered) || (one ? [{ open: `block:${one}`, text: shortName(one) }, t("p.kpi.essential", null, lang), ...(sideOne ? [` · ${t(`p.side.${sideOne}`, null, lang)}`] : [])]
              : [...(tile.covered.length === tile.essential ? [t(tile.essential === 2 ? "p.kpi.weakest.both" : "p.kpi.weakest.all", { n: fmtInt(tile.essential, lang), level: fmtInt(tile.level, lang) }, lang)]
                // Two or three blocks by name, each opening its make-up; more by their count.
                : tile.covered.length <= 3 ? [...names(tile.covered), t("p.kpi.essential", null, lang)] : [t("p.kpi.weakest.some", { n: fmtInt(tile.covered.length, lang) }, lang)]),
              ...(sidesMany.length ? [` · ${sidesMany.map((x) => t(`p.side.${x}`, null, lang)).join("; ")}`] : [])]),
            tone: saysAction(tile.covered) ? "done" : "",
            also: tileLines()
          };
        }
      }
      // Exclusive non-EU control: method 1.0's share, the essential blocks it checked and those it could not,
      // and the blocks outside the essential set run from outside the EU (2.2.0, SA-13).
      const X = exclusiveBase(result);
      const exAfter = chosen && chosen.exclusive !== null && Math.round(chosen.exclusive * 100) !== Math.round((result.exclusive_non_eu ?? 0) * 100) ? chosen.exclusive : null;
      const nc = X.notCheckable.length;
      k.exclusive = result.exclusive_non_eu === null
        ? { value: t("p.kpi.none", null, lang), note: t("p.kpi.noCritical", null, lang), also: [] }
        : {
          value: pct(result.exclusive_non_eu, lang),
          // What the share counts, in words, on one line beside it: how many essential blocks it checked ("checked: 5 of
          // 5 essential blocks"), and by name those run from outside the EU ("0 %" alone read as "no dependence outside
          // the EU", cold read 2.2.0).
          // "of the essential blocks" beside the share: "0 %" beside a block run from the US read as a contradiction
          // until the reader found that the share counts essential blocks only; ", none" after the count read as a
          // riddle (cold read, 2.2.0). The blocks run from outside the EU are named.
          note: [t("p.kpi.excl.of", null, lang), ...(X.hits.length ? [": ", ...names(X.hits)] : []),
          // "checked: 2 of 2" read as "2 of 2 under non-EU control" (cold read, 2.2.0): "both checked", "4 of 5 checked".
          " · " + (X.checked.length === X.essential ? t(X.essential === 1 ? "p.kpi.excl.all.one" : X.essential === 2 ? "p.kpi.excl.all.two" : "p.kpi.excl.all", { n: fmtInt(X.essential, lang) }, lang) : t("p.kpi.excl.checked", { n: fmtInt(X.essential, lang), checked: fmtInt(X.checked.length, lang) }, lang)),
          ...(exAfter !== null ? [`; ${t("p.kpi.exclusive.lever", { pct: pct(exAfter, lang) }, lang)}`] : [])],
          tone: X.hits.length ? "risk" : exAfter !== null ? "done" : "",
          also: [
            ...(nc ? [{ kind: "unknown", segs: [t("p.kpi.excl.names", { nc: fmtInt(nc, lang) }, lang), ...names(X.notCheckable.map((x) => x.id))] }] : []),
            ...(X.outside.length ? [{ kind: "outside", segs: [t("p.kpi.excl.outside", null, lang), ...grouped(X.outside.map((x) => ({ ...x, provisional: !!blocks.get(x.id)?.partly_unknown })))] }] : [])
          ]
        };
    }
    // A level's hexagon in the tiles' lines read as a count ("Other blocks run from outside the EU: [0]", "[4] all 5 at
    // level 4", cold read 2.2.0): the lines say each level in words.
    for (const x of [k.weakest, k.exclusive]) if (x?.also) x.also = x.also.map((a) => ({ ...a, segs: a.segs.filter((s) => !(s && typeof s === "object" && "lvl" in s)) }));
    return k;
  }

  /** The unknown fields that set these blocks' level, as All services says them: "hosting", "licence" (SA-11). */
  function rulesOf(ids) {
    const out = new Set();
    for (const id of ids) {
      const b = blocks.get(id);
      if (!b || b.partly_unknown || b.unscored) continue;
      const m = makeup(b);
      if (m.op.hosting === "UNKNOWN" && m.op.level === 0 && b.level === 0) out.add("hosting");
      if (m.tech.licence === "unknown" && m.tech.level === 2 && b.level === 2) out.add("licence");
    }
    return [...out];
  }

  /** Block names as openers of their make-ups, in a list: "A, B and C". */
  function names(ids) {
    const out = [];
    ids.forEach((id, i) => {
      if (i) out.push(i === ids.length - 1 ? ` ${t("p.and", null, lang)} ` : ", ");
      out.push({ open: `block:${id}`, text: shortName(id) });
    });
    return out;
  }

  /** Block names with their criticality in Score's words: "A and B, important", or "A, important, and C, supporting". */
  function critNames(ids) {
    const crit = (id) => t(`p.crit.${blocks.get(id)?.criticality || "supporting"}`, null, lang);
    if (new Set(ids.map(crit)).size === 1) return [...names(ids), `, ${crit(ids[0])}`];
    const out = [];
    ids.forEach((id, i) => {
      if (i) out.push(i === ids.length - 1 ? `, ${t("p.and", null, lang)} ` : "; ");
      out.push({ open: `block:${id}`, text: shortName(id) }, `, ${crit(id)}`);
    });
    return out;
  }

  /**
   * The weakest block once the approved action is carried out, in the tile's note, as the score tile says it: "would be
   * level 2 if carried out", or that the action leaves it. Short, so the header keeps its height; the memo and the
   * action's card name the block's own level.
   */
  function leadLever(ids) {
    const M = chosen ? measures[chosen.id] : null;
    if (!M || !M.lowest || M.lowest[0] === null) return null;
    const [now, then] = M.lowest;
    // An action that leaves the weakest block where it is leaves the note as it is, too (the header keeps its height).
    // The blocks keep their name: "Level 0 would be level 2" without it read as a different figure (2.2.0 reviews).
    return then !== null && then !== now ? [...(ids.length <= 3 ? names(ids) : [t("p.kpi.weakest.some.low", { n: fmtInt(ids.length, lang) }, lang)]), ": ", t("p.kpi.weakest.lever", { n: fmtInt(then, lang) }, lang)] : null;
  }

  /**
   * Whether the tile says what the approved action would do: its lead (ids) or a line names a changed block. Only
   * then is it outlined as the person's decision; an outline over unchanged words read as a change (2.2.0 reviews).
   */
  function saysAction(ids) {
    if (leadLever(ids)) return true;
    const ch = approved().map((x) => x.id);
    const rest = tile ? tile.lower.filter((x) => !leadSet.has(x.id)).map((x) => x.id) : [];
    return ch.some((id) => (leadLow.length && tile.covered.includes(id)) || rest.includes(id));
  }

  /** The blocks the approved action changes, with the level each would reach: [{ id, to, provisional }]. */
  function approved() {
    const M = chosen ? measures[chosen.id] : null;
    return (M?.blocks || []).filter((m) => m.after !== null && (m.after !== m.before || m.afterProvisional !== m.beforeProvisional))
      .map((m) => ({ id: m.id, to: m.after, provisional: m.afterProvisional }));
  }

  /**
   * Under a tile line, the level the approved action would give a block it names, and what stays: "would be level 4
   * if carried out" under the lowest block read as that block's level when the action changed another (cold read,
   * 2.2.0). ids: the blocks the line names; level: their level today.
   */
  function leverInline(ids, level) {
    const changed = approved().filter((x) => ids.includes(x.id));
    if (!changed.length) return null;
    // In the line that names the block, not a line of its own, so the header keeps its height (2.2.0).
    const stay = ids.filter((id) => !changed.some((x) => x.id === id));
    return [...changed.flatMap((x, i) => [...(i ? ["; "] : []), ...names([x.id]), t(x.provisional ? "p.kpi.block.lever.prov" : "p.kpi.block.lever", { n: fmtInt(x.to, lang) }, lang)]),
      ...(stay.length ? ["; ", ...(stay.length <= 2 ? names(stay) : [t("p.kpi.block.others", { n: fmtInt(stay.length, lang) }, lang)]),
        t(stay.length === 1 ? "p.kpi.block.stays" : "p.kpi.block.stay", { n: fmtInt(level, lang) }, lang)] : [])];
  }

  /** Blocks grouped by criticality, level and provisional mark: "A and B, important, level 2 provisional; C, …". */
  function grouped(list) {
    const groups = [];
    for (const x of list) {
      // A provisional level names the side no source names (SA-11): blocks group by it too.
      const side = x.provisional ? missingSide(blocks.get(x.id)) : null;
      // The lines name what lies outside the essential set by level alone: "important" beside "not essential" read
      // as a contradiction (cold read, 2.2.0); Score says each block's criticality.
      const g = groups.find((y) => y.level === x.level && y.provisional === x.provisional && y.side === side);
      if (g) g.ids.push(x.id); else groups.push({ level: x.level, provisional: x.provisional, side, ids: [x.id] });
    }
    return groups.flatMap((g, i) => {
      const item = t(g.provisional ? "p.kpi.item.prov" : "p.kpi.item", { level: fmtInt(g.level, lang), side: g.side ? t(`p.side.${g.side}`, null, lang) : "" }, lang);
      return [...(i ? ["; "] : []), { lvl: g.level, provisional: g.provisional }, ...names(g.ids), ", " + item];
    });
  }

  /**
   * The lines under the weakest essential block's tile: what lies lower outside the essential set, with its
   * criticality, level and provisional mark; the essential blocks without a level; or in words that nothing is.
   */
  function tileLines() {
    if (!tile) return [];
    const out = [];
    if (leadLow.length && tile.level !== null) {
      // The essential set, in the tile's second line (V1's alternative): its level and its blocks, or that all share it.
      const all = tile.covered.length === tile.essential && tile.essential > 1;
      // A provisional level names the side no source names, once for the set (SA-11).
      const side = [...new Set(tile.covered.map((id) => missingSide(blocks.get(id))).filter(Boolean))].map((x) => t(`p.side.${x}`, null, lang)).join("; ");
      const item = t(tile.provisional ? "p.kpi.item.prov" : "p.kpi.item", { level: fmtInt(tile.level, lang), side }, lang);
      out.push({ kind: "essential", segs: all
        ? [t("p.kpi.ess.label", null, lang), { lvl: tile.level, provisional: tile.provisional }, t(tile.essential === 2 ? "p.kpi.ess.both" : "p.kpi.ess.all", { n: fmtInt(tile.essential, lang), level: fmtInt(tile.level, lang) }, lang) + (tile.provisional ? `\u00a0${t("p.kpi.prov", null, lang)}, ${side}` : "")]
        : [t("p.kpi.ess.weakest", null, lang), { lvl: tile.level, provisional: tile.provisional }, ...(tile.covered.length <= 3 ? names(tile.covered) : [t("p.kpi.weakest.some", { n: fmtInt(tile.covered.length, lang) }, lang)]), ", " + item] });
      // An approved action on the essential set: the level once carried out, in the same line.
      const essLever = leverInline(tile.covered, tile.level);
      if (essLever) {
        const line = out[out.length - 1];
        line.segs.push("; ", ...essLever);
        // The lowest essential block once the action is carried out, where another essential block then sets it.
        const ess = approved().find((x) => tile.covered.includes(x.id));
        const after = chosen?.weakest ?? null;
        if (ess && tile.covered.length === 1 && after !== null && after !== ess.to) line.segs.push(t("p.kpi.ess.then", { n: fmtInt(after, lang) }, lang));
      }
      const rest = tile.lower.filter((x) => !leadSet.has(x.id));
      if (rest.length) {
        const ch = approved().filter((y) => rest.some((r) => r.id === y.id));
        out.push({ kind: "lower", segs: [t("p.kpi.alsoBelow", { level: fmtInt(tile.level, lang) }, lang), ...grouped(rest),
          ...ch.flatMap((x) => ["; ", ...leverInline([x.id], rest.find((r) => r.id === x.id).level)])] });
      }
    }
    if (tile.unscored.length) out.push({ kind: "unknown", segs: [t("p.kpi.unscored", null, lang), { lvl: null }, ...names(tile.unscored), t("p.kpi.unscored.why", null, lang)] });
    if (!out.length && tile.level !== null) {
      out.push({ kind: "none", segs: [tile.level === 4 ? (scored === 6 ? t("p.kpi.also.noneAll", null, lang) : t("p.kpi.also.noneOn", { n: fmtInt(scored, lang) }, lang)) : t("p.kpi.also.noneLower", null, lang)] });
    }
    return out;
  }

  function log() {
    return (run.log || []).map((e) => {
      let what;
      if (e.kind === "review") what = t(e.action === "skip" ? "p.log.skipped" : "p.log.confirmed", null, lang);
      else if (e.kind === "lever") {
        const q = (run.levers?.questions || []).find((x) => x.question_id === e.lever_id);
        what = e.lever_id === "keep" ? t("p.log.kept", null, lang) : q ? t("p.log.question", { ask: questionWords(q, lang).ask }, lang) : t("p.log.lever", { title: leverTitle(e.lever_id) }, lang);
      }
      else if (e.kind === "memo") what = t(e.decision === "approved" ? "p.log.memoApproved" : "p.log.memoRejected", null, lang);
      else if (e.kind === "choice") what = t("p.log.chose", { name: Number.isInteger(e.chosen) ? plain(run.choice?.candidates?.[e.chosen]?.name || "") : "" }, lang);
      else if (e.kind === "report") what = t("p.log.report", null, lang);
      return { at: e.at, who: e.by === "agent" ? t("p.log.agent", null, lang) : t("p.log.you", null, lang), what };
    }).filter((e) => e.what);
  }
}
