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
const SKIP = "q, blockquote, .src-title, .src-meta, .sf, code, kbd, input, textarea, .lvl, h1, h2, h3, svg, [hidden], .vc-visually-hidden, [data-sf='off']";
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

/** What follows a short form's first use: its long form, and for a few a brief gloss; a name's few words. */
export function expansion(e, lang, { inside = false, named = false, brief = true, form = e.term } = {}) {
  const pick = (v) => (v && typeof v === "object" ? v[lang] ?? v.en : v || "");
  // Several glosses together name each one as the text spells it ("StackIT"), not as the glossary does.
  const head = named ? `${form}: ` : "";
  if (e.kind === "short") {
    const long = pick(e.long);
    // A block on Score has one small line: there a short form is written out without its explanation.
    const more = e.brief && brief ? pick(e.brief) : "";
    return `${head}${long}${more ? (inside || named ? ` – ${more}` : `: ${more}`) : ""}`;
  }
  return `${head}${pick(e.explain)}`;
}

/**
 * Writes the step's short forms out at their first use, in the elements given (in reading order), in `lang`.
 * Returns the terms it wrote out, for tests.
 */
export function expandShortForms(roots, lang) {
  const g = glossary();
  const list = formsOf(g);
  const re = formsPattern(list);
  const byForm = new Map(list.map((x) => [x.form, x.e]));
  const wrote = [];
  if (!re) return wrote;
  roots = roots.filter(Boolean);
  // A short form already written out near its first use on this step needs nothing more.
  const all = roots.map((r) => textOf(r)).join("\n");
  const done = new Set();
  for (const e of g.entries) {
    if (e.kind === "name" && e.inline === false) { done.add(e.term); continue; }
    if (e.kind !== "short") continue;
    const long = e.long?.[lang] || e.long?.en || "";
    const first = firstIndex(all, e);
    if (first >= 0 && long && near(all, long, first)) done.add(e.term);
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
          if (!e || done.has(e.term)) continue;
          done.add(e.term);
          wrote.push(e.term);
          after.set(host, [...(after.get(host) || []), { e, form: m[0] }]);
        }
        continue;
      }
      let rest = node;
      for (;;) {
        re.lastIndex = 0;
        let m, hit = null;
        while ((m = re.exec(rest.data))) { const e = byForm.get(m[0]); if (e && !done.has(e.term)) { hit = { m, e }; break; } }
        if (!hit) break;
        done.add(hit.e.term);
        wrote.push(hit.e.term);
        // The words follow the whole word ("Java-SDK", "eID-Server"), inside brackets already there.
        let end = hit.m.index + hit.m[0].length;
        while (end < rest.data.length && /[\p{L}\p{N}-]/u.test(rest.data[end])) end += 1;
        const tail = rest.splitText(end);
        const inside = tail.data.startsWith(")");
        const span = document.createElement("span");
        span.className = "sf";
        span.textContent = inside ? `: ${expansion(hit.e, lang, { inside: true })}` : ` (${expansion(hit.e, lang)})`;
        rest.after(span);
        rest = tail;
      }
    }
  }
  for (const [host, entries] of after) {
    const span = document.createElement("span");
    span.className = "sf";
    // One gloss right after the name it explains needs no label; several say which is which.
    // A block on Score takes it into the small line under its name, with its criticality and marks.
    const meta = host.closest(".cell")?.querySelector(".cell-meta");
    span.textContent = ` (${entries.map(({ e, form }) => expansion(e, lang, { named: entries.length > 1, brief: !meta, form })).join("; ")})`;
    if (meta) { span.textContent = `${span.textContent.trim()} `; meta.prepend(span); continue; }
    // A host that is itself an item of a grid or flex row keeps its place: host and gloss share one item.
    const shown = host.parentElement ? getComputedStyle(host.parentElement).display : "";
    if (/grid|flex/.test(shown)) {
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
