// Plain words for short forms and unfamiliar names (2.2.0, SA-17). After a step is drawn, its first use of each
// short form in data/glossary.js gets its long form beside it, inline ("SDK (Software Development Kit: …)"), and a
// name a stranger won't know gets a few plain words; a short form already written out near its first use is left
// as it is. Quotes and page titles stay exactly as the source wrote them, and headings stay short: neither is
// touched. tests/shortforms.mjs checks every rendered step against the same list. Nothing here computes a figure.

/** The glossary as data/glossary.js defines it. */
export function glossary() {
  return (typeof window !== "undefined" && window.SA_GLOSSARY) || { entries: [], allow: [], verbatim: [] };
}

// Text in these stays as it is: a source's own words, what a person types, headings, hidden text and the hexagons.
// A quote's translation renders the source's words, so it stays as it is too (2.2.0).
const SKIP = "q, blockquote, .src-title, .src-meta, .src-tr, .sf, code, kbd, input, textarea, .lvl, h1, h2, h3, svg, [hidden], .vc-visually-hidden, [data-sf='off']";
const INTERACTIVE = "button, a, summary, label";
// How far from a short form's first use its long form may stand and still count as written out there.
export const NEAR = 120;

const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Every spelling on screen with its entry, longest first, so "Serviceportal.NRW" wins over "NRW". */
export function formsOf(g = glossary()) {
  return g.entries.flatMap((e) => (e.forms || [e.term]).map((form) => ({ form, e }))).sort((a, b) => b.form.length - a.form.length);
}
/** One expression for every spelling, bounded by anything but a letter or a digit (a hyphen joins: "Java-SDK"). */
export function formsPattern(list = formsOf()) {
  return list.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.map((x) => esc(x.form)).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null;
}

/**
 * A long form that stays German on an English screen ("Föderale IT-Kooperation") needs its few words too. A German
 * reader reads it as it is, and an English long form ("Cloud Native Computing Foundation", marked `english`) reads
 * in both: those take none, so a narrow column keeps its lines (2.2.0, 1280 × 720).
 */
export const untranslated = (e, lang = "en") => lang === "en" && e.kind === "short" && !e.english && !!e.long && typeof e.long === "object" && e.long.en === e.long.de;

/**
 * What follows a short form's first use: its long form, and for a few a brief gloss; a name's few words. A long
 * form that stays German in English gets its explanation too, since "FITKO (Föderale IT-Kooperation)" left a
 * stranger without the body's role (cold read, 2.2.0). `bare`: the long form already stands beside it, so only the
 * explanation follows.
 */
export function expansion(e, lang, { inside = false, named = false, brief = true, form = e.term, bare = false } = {}) {
  const pick = (v) => (v && typeof v === "object" ? v[lang] ?? v.en : v || "");
  // Several glosses together name each one as the text spells it ("StackIT"), not as the glossary does.
  const head = named ? `${form}: ` : "";
  if (e.kind === "short") {
    const long = pick(e.long);
    // A block on Score has one small line: there a short form is written out without its explanation.
    // There a German long form on an English screen keeps a few English words, its `line`, so the line stays one
    // line: "(Elektronische Steuererklärung)" alone explained nothing (cold read, 2.2.0).
    const more = !brief ? (untranslated(e, lang) && e.line ? pick(e.line) : "")
      : e.brief && pick(e.brief) ? pick(e.brief) : untranslated(e, lang) ? pick(e.explain) : "";
    if (bare) return `${head}${more}`;
    return `${head}${long}${more ? (inside || named ? ` – ${more}` : `: ${more}`) : ""}`;
  }
  // A name on Score's small line may keep a shorter gloss, `scoreLine`, so the line stays one line (2.2.0).
  return `${head}${!brief && e.scoreLine ? pick(e.scoreLine) : pick(e.explain)}`;
}

/** An entry that only one language needs ("Zustelldienst" is plain German): the other passes it as it is. */
const outOfLang = (e, lang) => !!e.only && e.only !== lang;

/**
 * Writes the step's short forms out at their first use, in the elements given (in reading order), in `lang`.
 * `known`: names the reader already met with their words (the assessed service), which keep none here.
 * Returns the terms it wrote out, for tests.
 */
export function expandShortForms(roots, lang, { known = [] } = {}) {
  const g = glossary();
  // An entry for the other language only leaves its words to the shorter forms inside them: in German,
  // "Verwaltungs-PKI" is written out as PKI.
  const list = formsOf(g).filter((x) => !outOfLang(x.e, lang));
  const re = formsPattern(list);
  const byForm = new Map(list.map((x) => [x.form, x.e]));
  const wrote = [];
  if (!re) return wrote;
  roots = roots.filter(Boolean);
  // A short form already written out near its first use on this step needs nothing more.
  const all = roots.map((r) => textOf(r)).join("\n");
  const done = new Set();
  // A proper long form already beside its short form still owes its explanation: "(FITKO: the joint IT body …)".
  const bare = new Set();
  const plain = new Set();
  for (const e of g.entries) {
    const met = (e.forms || [e.term]).some((f) => known.includes(f));
    if ((e.kind === "name" && (e.inline === false || met)) || outOfLang(e, lang)) { done.add(e.term); continue; }
    if (e.kind !== "short") continue;
    // The assessed service's own short form is still written out, without its explanation.
    if (met) plain.add(e.term);
    const long = e.long?.[lang] || e.long?.en || "";
    const first = firstIndex(all, e);
    // A product's long form says its name, not what it is ("Government Site Builder (GSB) 11"): `always` entries keep
    // their few words beside it (cold read, 2.2.0).
    if (first >= 0 && long && near(all, long, first)) { if ((untranslated(e, lang) || e.always) && e.explain && !plain.has(e.term)) bare.add(e.term); else done.add(e.term); }
  }
  // Expansions that land after the same element share one pair of brackets.
  const after = new Map();
  for (const root of roots) {
    for (const node of textNodes(root)) {
      const host = node.parentElement.closest(INTERACTIVE);
      if (host && root.contains(host)) {
        // Inside a button or a link the name stays whole; the words follow the element.
        re.lastIndex = 0;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          const e = byForm.get(m[0]);
          if (!e || done.has(e.term) || e.quotes === "only") continue;
          // A name whose line beside it already says what it is (All services) keeps no words of its own.
          if (e.kind === "name" && host.closest("[data-sf-names='off']")) continue;
          done.add(e.term);
          wrote.push(e.term);
          after.set(host, [...(after.get(host) || []), { e, form: m[0] }]);
        }
        continue;
      }
      let rest = node;
      // A name in a row that its own line already explains (the comparable services) keeps no words of its own;
      // its short forms are still written out.
      const namesOff = !!node.parentElement.closest("[data-sf-names='off']");
      for (;;) {
        re.lastIndex = 0;
        let m, hit = null;
        while ((m = re.exec(rest.data))) { const e = byForm.get(m[0]); if (e && !done.has(e.term) && e.quotes !== "only" && !(namesOff && e.kind === "name")) { hit = { m, e }; break; } }
        if (!hit) break;
        done.add(hit.e.term);
        wrote.push(hit.e.term);
        // The words follow the whole word ("Java-SDK", "eID-Server"), inside brackets already there, and after a
        // closing quotation mark, so a quoted name stays whole: “Software platform under ELSTER” (…).
        let end = hit.m.index + hit.m[0].length;
        while (end < rest.data.length && /[\p{L}\p{N}-]/u.test(rest.data[end])) end += 1;
        // A possessive stays with its name: "the Deutschland-Stack's" (…), not "Deutschland-Stack (…)'s".
        if (/^['’]s\b/.test(rest.data.slice(end))) end += 2;
        if (/^[^“”„"«»]{0,60}[”“"»]/.test(rest.data.slice(end)) && /[“„"«][^“”„"«»]*$/.test(rest.data.slice(0, hit.m.index))) end += rest.data.slice(end).search(/[”“"»]/) + 1;
        const tail = rest.splitText(end);
        const inside = tail.data.startsWith(")");
        const span = document.createElement("span");
        span.className = "sf";
        const words = expansion(hit.e, lang, { inside, bare: bare.has(hit.e.term), brief: !plain.has(hit.e.term) });
        if (!words.trim()) { rest = tail; continue; }
        span.textContent = inside ? `: ${words}` : ` (${words})`;
        rest.after(span);
        rest = tail;
      }
    }
  }
  // A name inside a quote or a page title stays as the source wrote it; its few words follow the quote or the
  // title, outside it ("501(c)(3)", "GV. NRW."), for the entries that allow it.
  const quoted = g.entries.filter((e) => e.quotes && !done.has(e.term) && !outOfLang(e, lang));
  if (quoted.length) {
    const qre = formsPattern(quoted.flatMap((e) => (e.forms || [e.term]).map((form) => ({ form, e }))));
    const qby = new Map(quoted.flatMap((e) => (e.forms || [e.term]).map((form) => [form, e])));
    for (const root of roots) {
      for (const el of root.querySelectorAll("q, blockquote, .src-title, .src-tr")) {
        if (el.closest("[hidden], .vc-visually-hidden")) continue;
        const found = [];
        qre.lastIndex = 0;
        for (let m = qre.exec(el.textContent); m; m = qre.exec(el.textContent)) {
          const e = qby.get(m[0]);
          if (e && !done.has(e.term)) { done.add(e.term); wrote.push(e.term); found.push({ e, form: m[0] }); }
        }
        if (!found.length) continue;
        const span = document.createElement("span");
        span.className = "sf sf-after";
        span.textContent = ` (${found.map(({ e, form }) => expansion(e, lang, { named: true, form })).join("; ")})`;
        el.after(span);
      }
    }
  }
  for (const [host, entries] of after) {
    const span = document.createElement("span");
    span.className = "sf";
    // One gloss right after the name it explains needs no label; several say which is which.
    // A block on Score takes it into the small line under its name, with its criticality and marks.
    const meta = host.closest(".cell")?.querySelector(".cell-meta");
    // There a name keeps no words: Research, the step before, gave them, and the line stays one line. A name that
    // holds a short form ("Verwaltungs-PKI", marked `score`) keeps them, so the short form is written out there too.
    const shown = meta ? entries.filter(({ e }) => e.kind === "short" || e.score) : entries;
    if (!shown.length) continue;
    span.textContent = ` (${shown.map(({ e, form }) => expansion(e, lang, { named: shown.length > 1, brief: !meta && !plain.has(e.term), form, bare: bare.has(e.term) })).join("; ")})`;
    if (meta) { span.textContent = `${span.textContent.trim()} `; meta.prepend(span); continue; }
    // A host that is itself an item of a grid or flex row keeps its place: host and gloss share one item.
    const display = host.parentElement ? getComputedStyle(host.parentElement).display : "";
    if (/grid|flex/.test(display)) {
      const item = document.createElement("span");
      item.className = "sf-item";
      host.replaceWith(item);
      item.append(host, span);
    } else host.after(span);
  }
  return wrote;
}

/** The text a person reads in an element, in order, without what stays untouched. */
function textOf(root) {
  return textNodes(root).map((n) => n.data).join(" ");
}
function textNodes(root) {
  const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n);
  return out;
}
function firstIndex(text, e) {
  const re = formsPattern((e.forms || [e.term]).map((form) => ({ form, e })));
  re.lastIndex = 0;
  const m = re.exec(text);
  return m ? m.index : -1;
}
function near(text, long, at) {
  const from = Math.max(0, at - NEAR);
  return text.slice(from, at + NEAR + long.length).includes(long);
}
