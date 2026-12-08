// Draws one step of js/story.js into the page: the stage on the left (what to look at) and the story on
// the right (what it means, the agent's words, the decision log). Every number comes in as text. Lilac
// marks what the agent wrote or suggested: its words, its lever, its memo. From 2.1.0 the story also holds
// how the score is made and the key to the levels (Score), and the starting points for research and the
// comparable services (Recommend); a block, a layer's score or the overall score opens its make-up. From 2.2.0 a
// level a missing side sets is drawn provisional, Recommend lists the open questions after the actions and each
// action opens its arithmetic, and both panels say what they are.

import { t, tn, getLang } from "./i18n/index.js";
import { expandShortForms } from "./glossary.js";
import { STEP_IDS } from "./run.js";

/** A tiny element builder: h("p", { class: "x" }, "text", child). */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "dataset") { for (const [dk, dv] of Object.entries(v)) if (dv !== null && dv !== undefined) el.dataset[dk] = dv; }
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const icon = (name) => h("span", { class: `vc-icon vc-icon--${name}`, "aria-hidden": "true" });
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** The page never links to its own repository; a source there is named without a link. */
const OWN = /^https:\/\/github\.com\/VictorPflueger\/sovereigntyassessment(\/|$)/i;

let drawn = "";

/** Draws a step; a step that reads as it did is left as it is, so focus and selection stay put. */
export function renderStep(step, view, act) {
  const lang = getLang();
  const key = JSON.stringify([lang, step, view.mode, view.asOf, view.model]);
  if (key === drawn) return;
  drawn = key;
  const kind = step.stage.kind;
  const no = STEP_IDS.indexOf(step.id) + 1;
  const service = view.service.short;
  // The claim: the step's one sentence, its figure under Vici's highlighter (vc-claim).
  document.getElementById("claim").replaceChildren(...claim(step.title, step.mark));
  // Two numbered exhibits with a source line each (Vici 2.0's exhibit): the result, then what the agent did.
  document.getElementById("stage-no").textContent = t("p.exhibit.no", { step: no, n: 1 });
  document.getElementById("story-no").textContent = t("p.exhibit.no", { step: no, n: 2 });
  const title = document.getElementById("stage-title");
  title.textContent = ["wait", "empty"].includes(kind) ? step.label : t(`p.stage.${kind}`, { service });
  document.getElementById("stage-source").textContent = t(`p.src.${SOURCES[kind] || "run"}`, { service, date: view.asOf });
  document.getElementById("story-source").textContent = view.mode === "live" ? t("p.src.live", { model: view.model }) : t("p.src.sim", { date: view.asOf });
  const relation = document.getElementById("relation");
  relation.textContent = step.relation ? [step.relation, step.replayed].filter(Boolean).join(" ") : "";
  relation.hidden = !step.relation;
  const stage = document.getElementById("stage-body");
  stage.replaceChildren(...(STAGES[kind] || STAGES.empty)(step.stage, act).filter(Boolean), ...(step.comparable ? [comparableList(step.comparable)] : []));
  stage.dataset.kind = kind;
  for (const el of stage.querySelectorAll(".memo-body")) { el.addEventListener("scroll", () => more(el), { passive: true }); requestAnimationFrame(() => more(el)); }

  document.getElementById("story-title").textContent = t(`p.cap.${step.id}`, { service });
  document.getElementById("story-lead").textContent = step.lead;
  const extra = document.getElementById("story-extra");
  const parts = storyExtra(step);
  extra.replaceChildren(...parts);
  extra.hidden = !parts.length;
  extra.dataset.kind = parts.length ? kind : "";
  const said = step.agent || [];
  document.getElementById("agent").hidden = !said.length;
  const words = document.getElementById("agent-text");
  words.replaceChildren(...said.map((s) => h("p", { lang: view.runLang && view.runLang !== lang ? view.runLang : null }, s.text,
    s.unchecked ? h("span", { class: "vc-tag vc-tag--sm vc-tag--warning unchecked", lang }, t("p.unchecked")) : null)));
  words.scrollTop = 0;
  // Each short form is written out at its first use on the step, in reading order: the stage, then the story. The
  // service a case assesses is named, not explained, once Understand has said what it is.
  const known = step.id === "understand" ? [] : [view.service.name, view.service.short, ...(view.service.names || [])];
  expandShortForms([document.getElementById("claim"), stage, document.getElementById("story-lead"), extra, words], lang, { known });
  more(words);
}

/** Which source line the result's exhibit carries, by what it shows. */
const SOURCES = { service: "service", choice: "service", layers: "layers", levels: "levels", review: "review", levers: "levers", memo: "memo" };

/**
 * The claim's words with its figure in a mark: the part the story names (an operator), else the first figure
 * with what it is out of ("77 of 100", "11 building blocks"); a claim without a figure has no mark.
 */
/**
 * German names in an English page: a word of sixteen letters or more is set lang="de", so the browser breaks
 * it at a German syllable ("Informationstechnik-zentrum") rather than one letter from its end (3.0.0).
 */
function deWords(x) {
  if (typeof x !== "string" || document.documentElement.lang === "de" || !/\p{L}{16,}/u.test(x)) return x;
  const out = [];
  let last = 0;
  for (const m of x.matchAll(/\p{L}{16,}/gu)) { out.push(x.slice(last, m.index), h("span", { lang: "de" }, m[0])); last = m.index + m[0].length; }
  out.push(x.slice(last));
  return out.filter((y) => y !== "");
}

export function claim(text, mark) {
  const at = mark ? text.indexOf(mark) : -1;
  const m = at >= 0 ? { index: at, 0: mark } : /(?:(?:level|Stufe)\s)?\d+(?:[.,]\d+)*(?:\s(?:of|von)\s\d+)?/.exec(text);
  if (!m) return [text];
  return [text.slice(0, m.index), h("mark", {}, deWords(m[0])), text.slice(m.index + m[0].length)].filter((x) => x !== "");
}

/** The agent's words fade at the bottom while there is more to scroll to. */
export function more(el) {
  el.dataset.more = String(el.scrollHeight - el.scrollTop - el.clientHeight > 4);
}

/** Forgets what was drawn, so the next render draws again (after a language switch). */
export function redraw() { drawn = ""; }

/**
 * A key figure's tile: its value with what it rests on, its old value struck through when the decision moved
 * it, its note, and (the weakest link's) the block it names, which opens its make-up, and what the figure
 * leaves out in words (vc-stat__also).
 */
export function renderTile(el, v) {
  const was = el.querySelector(".vc-stat__was");
  const to = el.querySelector(".kpi-to");
  if (was) { was.hidden = !v.was; was.textContent = v.was || ""; }
  if (to) { to.hidden = !v.was; to.textContent = v.was ? t("p.kpi.now") : ""; }
  el.querySelector(".kpi-main").textContent = v.value;
  const of = el.querySelector(".kpi-of");
  if (of) { of.hidden = !v.of; of.textContent = v.of ? ` ${v.of}` : ""; }
  el.querySelector(".kpi-note").replaceChildren(...segments(v.note));
  const also = el.querySelector(".kpi-also");
  if (also) {
    // Empty, it keeps its room, so the header keeps its height through a case.
    also.dataset.empty = String(!v.also?.length);
    also.replaceChildren(...(v.also || []).map((a) => h("span", { class: "kpi-also-line", dataset: { kind: a.kind } }, ...segments(a.segs))));
  }
  el.dataset.tone = v.tone || "";
  el.dataset.provisional = String(!!v.provisional);
}

/**
 * Text and openers in a row: a string stays text, { open, text } opens a make-up (a block's, from a tile), and
 * { lvl } is a small hexagon with that level ("?" for none), dashed where it is provisional.
 */
function segments(list) {
  const out = [];
  for (const x of Array.isArray(list) ? list : [list || ""]) {
    if (!x || typeof x !== "object") {
      // Punctuation after a name stays on the name's line; the words after it wrap ("…ELSTER, unverzichtbar" ran out
      // of the tile when the first word was kept with the name, 2.2.0).
      const m = typeof x === "string" && out.length && out.at(-1)?.classList?.contains("kpi-open") ? /^([,;])(.*)$/s.exec(x) : null;
      if (m) out.push(h("span", { class: "kpi-keep" }, out.pop(), m[1]), m[2]); else out.push(x);
    } else if ("lvl" in x) out.push(level(x.lvl, { size: "xs", provisional: !!x.provisional }));
    else out.push(opener(x.open, "kpi-open", x.text));
  }
  return out;
}

/** The decision log under the agent's words: who approved what, and when. Closed until opened. */
export function renderLog(entries) {
  const log = document.getElementById("log");
  log.hidden = !entries.length;
  if (!entries.length) return;
  const lang = getLang();
  // Date and time: clock times alone left a reader unsure when a decision was taken (cold read, 2.2.0).
  const time = (at) => (at ? new Date(at).toLocaleString(lang === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "medium" }) : "");
  document.getElementById("log-summary").textContent = tn("p.log.summary", entries.length);
  document.getElementById("log-list").replaceChildren(...entries.map((e) => h("li", {}, e.at ? h("time", { datetime: e.at }, time(e.at)) : null, ` ${e.who} ${e.what}`)));
}

/** A source as the stage lists it: the quote, then its page and the date it was read. */
function source(s) {
  const link = OWN.test(s.url) ? h("span", { class: "src-title" }, s.title) : h("a", { class: "src-title", href: s.url, rel: "noopener", target: "_blank" }, s.title);
  // A quote in the other language keeps its words and gets its translation under it; a title gets its own after
  // it (data/translations.js). An English reader met German quotes, a German reader English ones (cold read, 2.2.0).
  const lang = getLang();
  const tr = globalThis.window?.SA_TRANSLATIONS || {};
  const quoteIn = tr.quotes?.[s.quote]?.[lang];
  const titleIn = tr.titles?.[s.title]?.[lang];
  return h("li", { class: "src" },
    // A quote that opens with the source's own quotation mark gets no second one ("„„Serviceportal.NRW“" read as a typo).
    h("q", { class: `src-quote${/^[„“"‚‘']/.test(s.quote || "") ? " src-quote--own" : ""}`, lang: s.lang || null }, s.quote),
    quoteIn ? h("span", { class: "src-tr", lang }, h("span", { class: "src-tr-label" }, t("p.src.tr")), quoteIn) : null,
    h("span", { class: "src-meta" }, link, titleIn ? h("span", { class: "src-title-tr", lang }, ` (${titleIn})`) : null, s.read ? ` · ${t("p.src.read", { date: s.read })}` : ""));
}

/**
 * A list of sources that shows its first few and keeps the rest one click away ("4 more quotes"), so the
 * finding they back stays in view at 1280 × 720.
 */
function sourceList(list, show = 2) {
  const items = list.map(source);
  const ol = h("ol", { class: "src-list" }, items);
  if (list.length <= show + 1) return ol;
  for (const li of items.slice(show)) li.hidden = true;
  const more = h("button", { type: "button", class: "src-more", onclick: (e) => {
    for (const li of items.slice(show)) li.hidden = false;
    e.currentTarget.remove();
  } }, tn("p.src.more", list.length - show));
  return h("div", { class: "src-block" }, ol, more);
}

/**
 * A level in a hexagon on Vici's diverging scale, with its number, so it never reads by colour alone. A
 * level with one side unknown keeps its plain number; the words beside it say which side is unknown.
 */
export function level(n, { size = "", provisional = false } = {}) {
  const v = n === null || n === undefined ? "gap" : String(n);
  // A provisional level keeps its number in a dashed outline, and the word "provisional" stands beside it (V2):
  // "≤2" read as "could be lower", where the level can only rise for most such blocks (cold read, 2.2.0).
  return h("span", { class: `lvl${size ? ` lvl--${size}` : ""}`, dataset: { level: v, provisional: provisional ? "true" : null } }, h("span", { class: "lvl-n" }, v === "gap" ? "?" : v));
}

/** A button that opens a make-up (js/app.js fills and places the popover): a block, a layer or the score. */
export function opener(key, cls, text, label = null) {
  return h("button", { type: "button", class: `${cls} mk-open`, "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "makeup", "aria-label": label, dataset: { makeup: key } }, text);
}

/** What the story shows under its lead: at Score how the overall score is made; at Recommend the starting
 * points for research, each name opening its source. */
function storyExtra(step) {
  const out = [];
  if (step.sum) out.push(h("p", { class: "sum-line" }, step.sum.text, " ", opener("overall", "sum-open", step.sum.open)));
  if (step.key) out.push(h("section", { class: "key-words", "aria-label": t("p.key.title") },
    h("p", { class: "key-crit" }, step.key.crit.map((c, i) => [h("strong", {}, c.term), `: ${c.text}`, i < step.key.crit.length - 1 ? "; " : ". "]),
      h("span", { class: "key-points" }, step.key.points)),
    h("p", { class: "key-exclusive" }, h("strong", {}, step.key.exclusive.term), `: ${step.key.exclusive.text}`)));
  const all = step.alternatives || [];
  // Blocks with no alternative found share one line, so the list keeps to the story's room (2.2.0).
  const none = all.filter((a) => a.none);
  const alts = none.length > 1 ? all.filter((a) => !a.none) : all;
  if (all.length) {
    out.push(h("section", { class: "alts", "aria-labelledby": "alts-title" },
      h("h3", { class: "alts-title", id: "alts-title" }, t("p.alt.label")),
      h("ul", { class: "alt-blocks" }, none.length > 1 ? h("li", { class: "alt-block alt-block--none", dataset: { blocks: none.map((a) => a.block.id).join(" ") } },
        h("p", { class: "alt-text" }, h("span", { class: "alt-none" }, t("p.alt.noneFor", { blocks: new Intl.ListFormat(getLang() === "en" ? "en-GB" : "de", { type: "conjunction" }).format(none.map((a) => a.block.name)) })))) : null,
      // The block's level in words after its name: a hexagon before the starting points read as their level (cold read).
      alts.map((a) => h("li", { class: "alt-block", dataset: { block: a.block.id } },
        h("p", { class: "alt-text" }, h("span", { class: "alt-head" }, t(a.block.level === null ? "p.alt.block" : "p.alt.blockAt", { block: a.block.name, level: a.block.level })), " ",
          a.none ? h("span", { class: "alt-none" }, t("p.alt.none"))
            : a.starting.map((p, i) => [i ? h("span", { class: "alt-sep", "aria-hidden": "true" }, " · ") : null, opener(p.key, "alt-open", p.name, t("p.alt.open", { name: p.name }))])))))));
  }
  return out;
}

/** The other assessed services of the case's function group, best first, each to open or to compare. */
function comparableList(c) {
  return h("section", { class: "comp panel", "aria-labelledby": "comp-title" },
    h("h3", { class: "comp-title", id: "comp-title" }, t("p.comp.title", { group: c.group })),
    c.verdict ? h("p", { class: "comp-verdict" }, c.verdict) : null,
    c.pending ? h("p", { class: "comp-note" }, t("p.comp.pending"))
      : c.none ? h("p", { class: "comp-note" }, t("p.comp.none"))
        : h("ol", { class: "comp-list" },
          h("li", { class: "comp-item comp-head", "aria-hidden": "true" }, h("span", {}, t("p.comp.head.service")), h("span", {}, t("p.kpi.score.label")), h("span", {}, t("p.kpi.weakest.label")), h("span", {})),
          c.items.map((x) => h("li", { class: `comp-item${x.current ? " comp-item--current" : ""}`, dataset: { case: x.id } },
          // Each other service with its one line, so a name like "Business account" says what it is (cold read,
          // 2.2.0); that line explains the name, which takes no words of the glossary's beside it.
          h("span", { class: "comp-who" },
            x.current ? h("span", { class: "comp-name" }, x.name, h("span", { class: "comp-this" }, ` (${t("p.comp.this")})`))
              : h("button", { type: "button", class: "comp-name comp-open", dataset: { openCase: x.id, sf: x.what ? "off" : null }, "aria-label": t("p.ov.openCase.label", { name: x.name }) }, x.name),
            x.what && !x.current ? h("span", { class: "comp-what" }, x.what) : null),
          h("span", { class: "comp-score" }, h("span", { class: "comp-score-main" }, h("strong", {}, x.score), ` ${x.of}`), x.na ? h("span", { class: "ov-range" }, x.na) : "", x.range ? h("span", { class: "ov-range" }, x.range) : ""),
          x.weakest ? h("span", { class: "comp-weak", "aria-label": x.weakest.label }, level(x.weakest.level, { size: "sm", provisional: x.weakest.provisional }), h("span", { "aria-hidden": "true" }, x.weakest.name)) : h("span", {}),
          x.current ? h("span", { class: "comp-gap" }) : h("button", { type: "button", class: "vc-button vc-button--outline vc-button--sm comp-cmp", dataset: { cmpWith: x.id }, "aria-label": t("p.cmp.with", { name: x.name }) }, t("p.comp.compare"))))));
}

/**
 * The make-up of a block, a layer's score or the overall score, as js/story.js words it (m), into the
 * popover. Every figure is text from the story; nothing here computes.
 */
export function renderMakeup(pop, m) {
  const title = h("p", { class: "mk-title", id: "makeup-title" }, m.level !== undefined ? level(m.level, { provisional: m.provisional }) : null, h("span", {}, m.title));
  const kids = [title];
  if (m.kind === "block") {
    const side = (label, x) => h("div", {}, h("dt", {}, label), h("dd", {}, h("span", {}, x.who, x.where && x.who !== t("p.party.unknown") ? ` · ${x.where}` : "", ` · ${x.detail}`), level(x.level, { size: "sm" })));
    kids.push(h("dl", { class: "mk-sides" }, side(t("p.made"), m.made), side(t("p.run"), m.run)));
    kids.push(h("p", { class: "mk-rule" }, m.rule, " ", m.crit));
    if (m.layer) kids.push(h("p", { class: "mk-layer" }, h("span", {}, t("p.mk.layer", { layer: m.layer.name })), " ", h("code", {}, m.layer.expr)));
    if (m.sources?.length) kids.push(h("details", { class: "mk-sources" }, h("summary", {}, tn("p.src.quotes", m.sources.length)), h("ol", { class: "src-list src-list--short" }, m.sources.map(source))));
  } else if (m.kind === "alt") {
    kids.push(h("p", { class: "mk-rule" }, m.levelText, m.catalogue ? ` · ${m.catalogue}` : ""));
    if (m.note) kids.push(h("p", { class: "mk-layer" }, m.note));
    if (m.source) kids.push(h("ol", { class: "src-list src-list--short" }, source(m.source)));
    kids.push(h("p", { class: "mk-rule muted" }, t("p.alt.label")));
  } else if (m.kind === "layer") {
    kids.push(h("p", { class: "mk-expr" }, h("code", {}, m.expr)));
    kids.push(h("ul", { class: "mk-terms" }, m.blocks.map((b) => h("li", {}, b))));
    kids.push(h("p", { class: "mk-rule" }, t("p.key.points")));
  } else if (m.kind === "measure") {
    if (m.assumption) kids.push(h("p", { class: "mk-rule" }, h("strong", {}, t("p.lever.assume")), m.assumption));
    kids.push(h("ul", { class: "mk-terms mk-blocks" }, m.blocks.map((x) => h("li", {}, x))));
    // Each layer's sum and the overall, one formula a line, none behind a bullet (cold read, 2.2.0).
    for (const x of m.layers) kids.push(h("p", { class: "mk-expr" }, h("code", {}, x)));
    // What × 2, ÷ 4 and × 25 stand for: unlabelled weights had to be worked out (cold read, 2.2.0; SA-14).
    kids.push(h("p", { class: "mk-rule" }, t("p.ar.weights")));
    kids.push(h("p", { class: "mk-expr" }, h("code", {}, m.overall)));
    if (m.left.length || m.unknowns.length) kids.push(h("ul", { class: "mk-terms" }, [...m.left, ...m.unknowns].map((x) => h("li", {}, x))));
    if (m.part) kids.push(h("p", { class: "mk-rule" }, m.part));
    kids.push(h("p", { class: "mk-rule" }, m.figures.join(" ")));
  } else {
    kids.push(h("p", { class: "mk-expr" }, h("code", {}, m.detail)));
    if (m.left?.length) kids.push(h("ul", { class: "mk-terms" }, m.left.map((x) => h("li", {}, x))));
    if (m.range) kids.push(h("p", { class: "mk-rule" }, m.range));
    if (m.base) kids.push(h("p", { class: "mk-rule" }, m.base));
    kids.push(h("p", { class: "mk-rule" }, t("p.key.points")));
  }
  kids.push(h("p", { class: "mk-esc" }, t("p.mk.esc")));
  pop.replaceChildren(...kids);
  expandShortForms([pop], getLang());
}

/** "2 quotes": opens and closes the list of sources with the given id. */
/** A small button that shows or hides the element `id` below it: what an option rests on, folded (3.0.0). */
function moreToggle(id, label) {
  return h("button", { type: "button", class: "src-toggle more-toggle", "aria-expanded": "false", "aria-controls": id, onclick: (e) => {
    const open = e.currentTarget.getAttribute("aria-expanded") !== "true";
    e.currentTarget.setAttribute("aria-expanded", String(open));
    document.getElementById(id).hidden = !open;
  } }, label);
}

function quotesToggle(id, list) {
  return h("button", { type: "button", class: "src-toggle", "aria-expanded": "false", "aria-controls": id, onclick: (e) => {
    const open = e.currentTarget.getAttribute("aria-expanded") !== "true";
    e.currentTarget.setAttribute("aria-expanded", String(open));
    document.getElementById(id).hidden = !open;
  } }, tn("p.src.quotes", list.length));
}

/** A party in a table cell: the name, and where it belongs underneath. */
function party(o) {
  return h("td", { class: "party" }, deWords(o.who), o.where && o.who !== t("p.party.unknown") ? h("span", { class: "where" }, o.where) : null);
}

/** Made by and run by, as two short lines. */
function origin(b) {
  const line = (label, o) => h("div", {}, h("dt", {}, label), h("dd", {}, o.who, o.where && o.who !== t("p.party.unknown") ? h("span", { class: "where" }, ` · ${o.where}`) : null));
  return h("dl", { class: "origin" }, line(t("p.made"), b.made), line(t("p.run"), b.run));
}

const STAGES = {
  wait: (s) => [h("p", { class: "stage-empty" }, h("span", { class: "vc-spinner vc-spinner--sm", "aria-hidden": "true" }), ` ${s.text || ""}`)],
  empty: (s) => [h("p", { class: "stage-empty" }, s.text || "")],

  choice: (s, act) => [h("p", {}, s.question), h("ul", { class: "choices" }, s.candidates.map((c) => h("li", { class: "choice" },
    h("div", {}, h("p", { class: "choice-name" }, c.name), h("p", { class: "choice-text" }, c.text)),
    h("button", { type: "button", class: "vc-button vc-button--outline", onclick: () => act.choose(c.index) }, t("p.act.chooseThis")))))],

  service: (s) => [h("article", { class: "svc" },
    // The case's name carries its own words ("BundID, the federal user account"): a gloss in it repeated them (2.2.0 reviews).
    h("header", { class: "svc-head" }, h("p", { class: "svc-name", dataset: { sf: "off" } }, s.name), h("span", { class: "vc-tag vc-tag--feature vc-tag--sm" }, icon("sparkle"), t("p.recorded"))),
    h("p", { class: "svc-what" }, s.what),
    // The note's words in one element, so a gloss written into them stays in the line (2.2.0).
    s.note ? h("p", { class: "svc-note" }, icon("info"), h("span", {}, s.note)) : null,
    h("dl", { class: "svc-facts" }, s.rows.map((r) => h("div", {}, h("dt", {}, r.label), h("dd", {}, deWords(r.value)))))),
  // The first quote shows, with its translation where it has one; the rest stay one click away (2.2.0).
  s.sources.length ? h("section", { class: "sources", "aria-label": t("p.sources") }, h("p", { class: "sources-head" }, t("p.sources.n", { n: s.sources.length })), sourceList(s.sources, 1)) : null],

  layers: (s) => [h("div", { class: "vc-table-wrap panel" }, h("table", { class: "vc-table vc-table--compact research" },
    h("caption", { class: "vc-visually-hidden" }, t("p.stage.layers")),
    h("colgroup", {}, h("col", { class: "c-layer" }), h("col", { class: "c-block" }), h("col", {}), h("col", {})),
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("p.col.layer")), h("th", { scope: "col" }, t("p.col.block")), h("th", { scope: "col" }, t("p.made")), h("th", { scope: "col" }, t("p.run")))),
    h("tbody", {}, s.rows.flatMap((r) => (r.blocks.length
      ? r.blocks.flatMap((b, i) => {
        // Each block's quotes open under its row: the quote, its page and the date it was read.
        const id = `src-${b.id}`;
        const more = b.sources.length ? quotesToggle(id, b.sources) : null;
        return [
          h("tr", { dataset: { layer: r.layer, critical: String(b.critical), status: i === 0 ? r.status : null } },
            i === 0 ? h("th", { scope: "row" }, r.name, r.status === "recognised" ? h("span", { class: "layer-state" }, t(r.blocks.length === 1 ? "p.layer.recognised.one" : "p.layer.recognised")) : null) : h("th", { scope: "row", class: "same-layer" }, h("span", { class: "vc-visually-hidden" }, r.name)),
            // Research says who makes and runs each block; Score says how much each counts. Tagging only the essential
            // ones here read as a gap (cold read, 2.2.0), and tagging all of them cost the table its fit at 1280 × 720.
            h("td", { class: "block-name" }, b.name, more),
            party(b.made), party(b.run)),
          b.sources.length ? h("tr", { class: "src-row", id, hidden: true }, h("td", {}), h("td", { colspan: "3" }, h("ol", { class: "src-list src-list--short" }, b.sources.map(source)))) : null
        ];
      })
      // A layer without blocks says which state it is in, then why (SA-16).
      : [h("tr", { dataset: { layer: r.layer, status: r.status } }, h("th", { scope: "row" }, r.name), h("td", { class: "layer-none", colspan: "3" }, r.status === "open" ? t("p.layer.open") : [h("span", { class: "layer-state" }, `${t(`p.layer.${r.status}`)}.`), r.reason ? ` ${r.reason}` : ""]))]))))),
  ],

  // Each block says its criticality in words and carries the marks the weakest-link tile uses; its name
  // opens how its level is made, a layer's score how that score is made. The key stands in the story.
  // The ring marks one point: where blocks tie for lowest, the words carry it and no ring is drawn (3.0.0).
  levels: (s) => { const one = (k) => s.rows.flatMap((r) => r.blocks).filter((b) => b.marks.some((m) => m.kind === k)).length === 1; const ring = ["weakest", "lowest"].filter(one); return [h("ol", { class: "layers layers--levels" }, s.rows.map((r) => h("li", { class: "layer", dataset: { layer: r.layer, status: r.status } },
    h("p", { class: "layer-name" }, r.name),
    r.blocks.length
      ? h("ul", { class: "cells" }, r.blocks.map((b) => h("li", { class: "cell", dataset: { block: b.id, critical: String(b.critical), marks: b.marks.map((m) => m.kind).join(" "), ring: String(b.marks.some((m) => ring.includes(m.kind))) } },
        level(b.level, { provisional: b.partly }),
        h("span", { class: "cell-text" },
          opener(`block:${b.id}`, "cell-name", b.name),
          h("span", { class: "cell-meta" }, h("span", { class: `cell-crit${b.marks.some((m) => m.kind === "weakest") ? " vc-visually-hidden" : ""}` }, b.criticality),
            b.marks.map((m) => h("span", { class: `cell-flag cell-flag--${m.kind}${m.even ? " cell-flag--even" : ""}` }, m.text)))))))
      : h("p", { class: "layer-none" }, t(`p.layer.${r.status === "scored" ? "open" : r.status}`)),
    h("div", { class: "layer-end" },
      r.score !== null
        ? opener(`layer:${r.layer}`, "layer-score", r.score, t("p.mk.layerOpen", { layer: r.name, score: r.score }))
        : h("p", { class: "layer-score" }, h("span", { class: "muted" }, t("p.noScore"))),
      r.why ? h("p", { class: "layer-why" }, r.why) : r.status === "recognised" ? h("p", { class: "layer-why" }, t(r.blocks.length === 1 ? "p.layer.recognised.one" : "p.layer.recognised")) : null)))),
  s.key ? h("section", { class: "key", "aria-label": t("p.key.title") },
    h("ul", { class: "key-levels" }, s.key.levels.map((l) => h("li", {}, level(l.level, { size: "sm", provisional: l.provisional }), h("span", {}, l.text))))) : null]; },

  review: (s) => [h("ul", { class: "review" }, s.blocks.map((b) => h("li", { class: "review-block", dataset: { block: b.id } },
    h("div", { class: "review-head" }, level(b.level, { size: "lg", provisional: b.partly }),
      h("div", {}, h("p", { class: "review-name" }, b.name), h("p", { class: "review-meta" }, `${b.layer} · ${b.criticality}${b.partly ? ` · ${t("p.kpi.prov")}: ${b.side}` : ""}`))),
    origin(b),
    h("p", { class: "review-why" }, cap(b.why)),
    b.sources.length ? h("section", { class: "sources", "aria-label": t("p.sources") }, h("p", { class: "sources-head" }, t("p.sources.n", { n: b.sources.length })), sourceList(b.sources, b.show)) : null))),
  // The story's title says the person confirmed or skipped; the stage keeps its room for the findings (1280 × 720).
  null],

  levers: (s, act) => {
    const card = (l) => h("li", { class: "lever", dataset: { status: l.status, zero: String(l.zero) } },
      h("div", { class: "lever-text" },
        h("p", { class: "lever-title" }, l.title, h("span", { class: "vc-tag vc-tag--sm vc-tag--feature" }, icon("sparkle"), t("p.suggested")), moreToggle(`more-${l.id}`, t(l.assumption ? "p.lever.why" : "p.lever.whyOnly"))),
        // The assumption carries the action's sources; the agent's reasons follow where there is room.
        l.zero ? h("p", { class: "lever-zero" }, t("p.lever.zero")) : null,
        // What the action assumes, the agent's reasons and their sources fold under the title, so every option
        // stands in full above the bar on a laptop (Vici 2.0, 3.0.0).
        h("div", { class: "lever-detail", id: `more-${l.id}`, hidden: true },
          l.assumption ? h("p", { class: "lever-assume" }, h("strong", {}, t("p.lever.assume")), l.assumption) : null,
          h("p", { class: "lever-why" }, l.rationale, l.sources.length ? quotesToggle(`src-${l.id}`, l.sources) : null),
          l.sources.length ? h("ol", { class: "src-list src-list--short", id: `src-${l.id}`, hidden: true }, l.sources.map(source)) : null)),
      h("div", { class: "lever-side" },
        h("dl", { class: "lever-figures" },
          // What the figure would be if the action were carried out, never as if it already were (cold read, 2.2.0).
          h("div", {}, h("dt", {}, t("p.lever.scoreIf")), h("dd", {}, l.text.overall, l.text.delta ? h("span", { class: "delta" }, ` (${l.text.delta})`) : null)),
          l.text.block ? h("div", {}, h("dt", {}, l.text.block.name), h("dd", {}, l.text.block.level)) : h("div", {}, h("dt", {}, t("p.lever.weakest")), h("dd", {}, l.text.weakest))),
        l.open ? opener(l.open, "lever-sum", t("p.act.howAdds")) : null,
        l.status === "approved" ? h("p", { class: "lever-state" }, icon("check"), t("p.lever.approved"))
          : l.status === "open" && l.id !== s.first ? h("button", { type: "button", class: "vc-button vc-button--outline vc-button--sm", onclick: () => act.approve(l.id) }, t("p.act.approveThis")) : null));
    const question = (q) => h("li", { class: "question", dataset: { status: q.status, priority: q.priority, question: q.id } },
      h("div", { class: "q-text" },
        // What is unknown, then what its answer could change: the overall's range, the key figures, the risk.
        // What the sources do say folds under the question (3.0.0), so the options stand above the bar.
        h("p", { class: "q-ask" }, h("span", { class: `vc-tag vc-tag--sm q-prio q-prio--${q.priority}` }, q.priorityText), " ", h("strong", {}, q.ask)),
        h("p", { class: "q-effect" }, h("strong", {}, q.range), moreToggle(`said-${q.id}`, t("p.q.said"))),
        h("p", { class: "q-known", id: `said-${q.id}`, hidden: true }, `${q.keys} · `, h("span", { class: `q-risk${q.canLower ? " q-risk--down" : ""}` }, q.risk), `. ${q.known}`)),
      q.status === "approved" ? h("span", { class: "lever-state q-state" }, icon("check"), t("p.q.approved"))
        : q.status === "open" && q.id !== s.first ? h("button", { type: "button", class: "vc-button vc-button--outline vc-button--sm q-ask-btn", onclick: () => act.approve(q.id) }, t("p.act.askThis")) : null);
    // Beside an action the open questions fold behind their count; without one the highest ranked stands open
    // and the rest fold, so every option shown stands in full above the bar at 1280 × 720 (Vici 2.0, 3.0.0).
    const ranked = s.questions.filter((q) => q.priority !== "minor");
    const shown = s.levers.some((l) => !l.zero) ? 0 : 1;
    const major = ranked.slice(0, shown);
    const minor = [...ranked.slice(shown), ...s.questions.filter((q) => q.priority === "minor")];
    const moreRanked = ranked.length > shown;
    const zero = s.levers.filter((l) => l.zero);
    return [
      s.levers.filter((l) => !l.zero).length ? h("ul", { class: "levers" }, s.levers.filter((l) => !l.zero).map(card)) : null,
      s.questions.length || zero.length ? h("section", { class: "questions", "aria-labelledby": "q-title" },
        h("div", { class: "q-head" }, h("h3", { class: "q-title", id: "q-title" }, t("p.q.title")), moreToggle("q-lead", t("p.q.legend"))),
        h("p", { class: "q-lead", id: "q-lead", hidden: true }, t("p.q.lead")),
        major.length ? h("ul", { class: "q-list" }, major.map(question)) : null,
        minor.length || zero.length ? h("details", { class: "q-minor", open: !major.length && !s.levers.some((l) => !l.zero) ? true : null },
          h("summary", {}, tn(!shown ? "p.q.all" : moreRanked ? "p.q.more" : "p.q.minor", minor.length + zero.length)),
          zero.length ? h("ul", { class: "levers" }, zero.map(card)) : null,
          minor.length ? h("ul", { class: "q-list" }, minor.map(question)) : null,
          s.still ? h("p", { class: "q-still" }, s.still) : null) : null,
        s.still && !(minor.length || zero.length) ? h("p", { class: "q-still" }, s.still) : null) : null,
      h("ul", { class: "levers" }, h("li", { class: "lever lever--keep", dataset: { status: s.keep.status } },
        h("div", { class: "lever-text" }, h("p", { class: "lever-title" }, t("p.lever.keep"), " ", h("span", { class: "lever-why" }, t("p.lever.keepWhy")))),
        h("dl", { class: "lever-figures" }, h("div", {}, h("dt", {}, t("p.lever.score")), h("dd", {}, s.keep.overall))),
        s.keep.status === "approved" ? h("p", { class: "lever-state" }, icon("check"), t("p.lever.kept")) : null))
    ];
  },

  memo: (s) => [h("article", { class: "memo", dataset: { status: s.status } },
    h("header", { class: "memo-head" },
      // Once decided, the memo says so in its tag too: "Draft" beside "approved, not sent" read as unchanged (cold read, 2.2.0).
      h("span", { class: "vc-tag vc-tag--sm vc-tag--feature" }, icon("sparkle"), t(s.status === "approved" ? "p.memo.tag.approved" : s.status === "rejected" ? "p.memo.tag.rejected" : "p.memo.draft")),
      h("span", { class: "memo-meta" }, s.meta),
      h("span", { class: "memo-state" }, t(`p.memo.${s.status}`))),
    h("p", { class: "memo-subject" }, s.subject),
    h("div", { class: "memo-body" }, s.body.map((p) => h("p", {}, p))),
    h("dl", { class: "memo-figures" }, s.figures.map((f) => h("div", {}, h("dt", {}, f.label), h("dd", {}, f.value))))),
  h("p", { class: "outcome outcome--quiet" }, icon("shield"), t("p.memo.nothingSent"))]
};
