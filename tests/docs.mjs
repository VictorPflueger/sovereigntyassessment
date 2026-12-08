// The documentation set is lean and consistent with the code. Cases, each runnable alone:
//   docs         README has at most 900 words, DEMO_SCRIPT.md at most 2,000 (its English and German halves),
//                DESIGN.md at most 1,000 and DATA_SOURCES.md at most 750; a word is anything between spaces,
//                table bars included; each carries its sections and names the version js/config.js does.
//                PLAN.md is only in the git history; REVIEW.md is this version's cold read and reviews
//                (1.0.0's is in the history at 1dc145e). Every section the code cites ("TECH_NOTES §3")
//                exists, every repository path a document names exists, and every pre-run's sources are
//                accounted for: a heading in research/<id>.md for every page it cites, no quote a note
//                lists that the pre-run does not cite unless marked "Not cited", and research/sources.md
//                with each pre-run's counts, its note and exactly its pages.
//   talk-track   DEMO_SCRIPT.md's five minutes are the guide's last chapter, step by step, in English and
//                in German: three to seven timed steps of about five minutes that show FIT-Connect's tile and
//                its five essential blocks, Mein Unternehmenskonto's provisional level and open question, the
//                d-you action's arithmetic with the layers left out and FIT-Connect's base services, every
//                figure the engine's; the guide's How it works explains the provisional level, essential
//                blocks, the checked base and the evidence base, and the guide holds the glossary; and
//                DEMO_SCRIPT.md still answers 2.1.0's six questions in both languages (prints the version)
//   review-questions  DEMO_SCRIPT.md answers the second review's six questions in English and German
//   nrw-sources  research/sources.md and DATA_SOURCES.md list every page the Serviceportal.NRW's pre-run
//                cites, each with the date it was read.
//   pinned       TECH_NOTES.md §25 gives a reason for every file whose hash 2.1.0 changed against 1.0.0, and
//                §26 for every file 2.2.0 changed against 2.1.0 (tests/lib/baseline.mjs); the engine's rules
//                are among neither; D1 to D8 and V1 to V11 stand there with the choice in force (prints the
//                version)
//   cold-read    REVIEW.md's cold read: for FIT-Connect, Mein Unternehmenskonto, the d-you wallet and the
//                Serviceportal.NRW in English and German, 2.1.0's eight questions, the one on short forms and
//                the second review's questions on their cases, q3 for BundID too, and q6 and q14 from All
//                services: every row has an expected and a given answer, the given one names what the
//                expected one must (the "Must name" column) and the engine's figures, with high confidence,
//                every row says "yes", and no person is named. Narrow it with question ids: q1 to q15.
//   wordlist     DESIGN.md's word list holds the words for what a source shows and how an unknown counts, in
//                both languages, and the dictionaries and the guide use them
//   glossary     data/glossary.js: every entry has its term, its long form or explanation in both languages
//                and a primary source with the date it was checked; the guide's glossary table lists every
//                entry, in both languages, with its long form
//   terms        DESIGN.md's term list, and one word per thing on the screens, in the guides, DEMO_SCRIPT.md
//                and README.md: no lever or Hebel, no weakest link or Glied, no "a side" for a maker or an
//                operator, and the package registry and the administration's directory named as listed
// Each case first catches a planted fault. Prints DOCS OK <case> per case that passed (for the cold read,
// DOCS OK cold-read <q> <version> per question asked, or "all"), and DOCS OK when every case ran and passed.
// Usage: node tests/docs.mjs [case …] [q3 …]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { APP_ROOT } from "./lib/harness.mjs";

const Q_ARG = /^q(?:[1-9]|1[0-5])$/;
const CASES = ["docs", "talk-track", "review-questions", "nrw-sources", "pinned", "cold-read", "wordlist", "glossary", "terms"];
const ARGS = process.argv.slice(2);
const askedCases = ARGS.filter((a) => !Q_ARG.test(a));
const askedQs = ARGS.filter((a) => Q_ARG.test(a));
for (const a of askedCases) if (!CASES.includes(a)) { console.log(`Unknown case "${a}"; the cases are ${CASES.join(", ")}.`); process.exit(2); }
const runs = (c) => !askedCases.length || askedCases.includes(c);

const { APP } = await import(pathToFileURL(path.join(APP_ROOT, "js/config.js")).href);
const RELEASE_1 = "1dc145e";
const DOCS = {
  "README.md": { max: 900, sections: ["The four figures", "The talk track", "Run it live", "What is real", "How it works", "Run it", "Tests", "History", "Author"], version: `version ${APP.version}` },
  "DEMO_SCRIPT.md": { max: 2000, sections: ["The four figures at the top", "Before the call", "The five minutes", "Questions you will get", "If something goes wrong", "Auf Deutsch", "Die fünf Minuten", "Fragen, die kommen"], version: `Version ${APP.version}` },
  "DESIGN.md": { max: 1000, sections: ["The screen", "Colour", "Steps, words and languages", "The word list", "The term list", "The figures", "What stayed and what went"], version: `Version ${APP.version}` },
  "DATA_SOURCES.md": { max: 750, numbered: 5, version: `Version ${APP.version}` },
  // Version 1.0.0's record, with 2.1.0's §25 and 2.2.0's §26: the code that stayed still cites its sections,
  // and its first paragraph says which parts 2.0.0 removed, so the paths and citations inside it are not held
  // to the tree.
  "TECH_NOTES.md": { numbered: 27, history: true },
  "tests/README.md": { sections: ["What runs", "Setup for the browser suites", "The private term list"] },
  "research/sources.md": { sections: ["The catalogue", "The reference facts", "The pre-runs"] },
  "REVIEW.md": { sections: ["Cold read", "Partner review", "Design review", "Usability audit", "Critique of every changed screen"], version: `version ${APP.version}` }
};
const LIVE_URL = "https://victorpflueger.github.io/sovereigntyassessment/";

const problems = new Map(CASES.map((c) => [c, []]));
const fail = (c, msg) => problems.get(c).push(msg);
const text = {};
for (const f of Object.keys(DOCS)) {
  const p = path.join(APP_ROOT, f);
  if (fs.existsSync(p)) text[f] = fs.readFileSync(p, "utf8");
}
const counts = [];
const norm = (s) => String(s || "").replace(/[   ]/g, " ").replace(/[“”„‟"«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
/** A section of a Markdown text, from its heading to the next heading of the same or a higher level. */
const section = (md, heading, level = 2) => {
  const lines = (md || "").split("\n");
  const at = lines.findIndex((l) => new RegExp(`^#{${level}} ${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(l));
  if (at < 0) return "";
  const end = lines.findIndex((l, i) => i > at && new RegExp(`^#{1,${level}} `).test(l));
  return lines.slice(at, end < 0 ? undefined : end).join("\n");
};
/** The rows of the first Markdown table in a text, as arrays of trimmed cells, header and rule left out. */
const tableRows = (md) => {
  const rows = [];
  let inTable = false;
  for (const line of (md || "").split("\n")) {
    if (!/^\|.*\|\s*$/.test(line)) { if (inTable) break; continue; }
    inTable = true;
    rows.push(line.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|")));
  }
  return rows.slice(2);
};

// ---- docs ------------------------------------------------------------------------------------------------------
if (runs("docs")) {
  const C = "docs";
  // A negative control: the counting and the section check catch a planted fault.
  {
    const planted = "## 1. A\n" + "word ".repeat(950);
    if (!(planted.split(/\s+/).filter(Boolean).length > 900)) fail(C, "self-test: the word count missed a planted long document");
    if (/^## 2\. /m.test(planted)) fail(C, "self-test: the section check missed a planted missing section");
  }
  for (const [f, rule] of Object.entries(DOCS)) {
    const t = text[f];
    if (t === undefined) { fail(C, `${f} is missing`); continue; }
    const tokens = t.split(/\s+/).filter(Boolean).length;
    const words = t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    if (rule.max) {
      counts.push(`${f} ${words} words (${tokens} with table bars) of ${rule.max}`);
      if (tokens > rule.max) fail(C, `${f} has ${tokens} words, counting table bars (${words} without); at most ${rule.max}`);
    }
    const heads = [...t.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim());
    for (const s of rule.sections || []) if (!heads.some((h) => h.startsWith(s))) fail(C, `${f} lacks the section "${s}"`);
    if (rule.numbered) for (let n = 1; n <= rule.numbered; n++) if (!heads.some((h) => h.startsWith(`${n}. `))) fail(C, `${f} lacks section ${n}`);
    if (rule.version && !t.includes(rule.version)) fail(C, `${f} does not name "${rule.version}"`);
  }
  if (text["README.md"] && !text["README.md"].includes(LIVE_URL)) fail(C, `README.md does not link the live site (${LIVE_URL})`);

  // PLAN.md in the history only; REVIEW.md in the tree, 1.0.0's in the history.
  const git = (...args) => execFileSync("git", args, { cwd: APP_ROOT, encoding: "utf8" });
  const tracked = git("ls-files", "--cached", "--others", "--exclude-standard").split("\n").filter(Boolean);
  if (fs.existsSync(path.join(APP_ROOT, "PLAN.md")) || tracked.includes("PLAN.md")) fail(C, "PLAN.md is still in the tree; it belongs to the git history");
  for (const f of ["PLAN.md", "REVIEW.md"]) {
    try { git("cat-file", "-e", `${RELEASE_1}:${f}`); } catch { fail(C, `${f} is not in the git history at ${RELEASE_1}`); }
  }

  // Sections the code and the documents cite.
  const sources = tracked.filter((f) => /\.(m?js|css|html|yml)$/.test(f) && fs.existsSync(path.join(APP_ROOT, f)));
  const DOC_OF = { TECH_NOTES: "TECH_NOTES.md", DATA_SOURCES: "DATA_SOURCES.md" };
  let cited = 0;
  for (const f of [...sources, ...Object.keys(text).filter((d) => !DOCS[d].history)]) {
    const t = fs.readFileSync(path.join(APP_ROOT, f), "utf8");
    for (const m of t.matchAll(/\b(TECH_NOTES|DATA_SOURCES)(?:\.md)? ?§ ?(\d+)(?:[–-](\d+))?(?:(?:,| and) §(\d+))?/g)) {
      const doc = DOC_OF[m[1]];
      const all = m[3] ? Array.from({ length: Number(m[3]) - Number(m[2]) + 1 }, (_, i) => Number(m[2]) + i) : [Number(m[2]), m[4] ? Number(m[4]) : null].filter((x) => x !== null);
      for (const n of all) {
        cited += 1;
        if (text[doc] && !new RegExp(`^#{2,3} ${n}\\. `, "m").test(text[doc])) fail(C, `${f} cites ${doc} §${n}, which does not exist`);
      }
    }
    if (/\bDESIGN(?:\.md)? ?§ ?\d/.test(t)) fail(C, `${f} cites DESIGN.md by section number; its sections have names`);
  }

  // Paths the documents name.
  const EXT = /\.(m?js|css|html|md|json|svg|yml|txt|jpg|woff2)$/;
  const FOLDERS = ["", "js", "js/i18n", "css", "data", "data/runs", "research", "tests", "tests/lib", "tests/fixtures", "tools", "vici", "vici/dist", ".github/workflows"];
  let named = 0;
  for (const [f, t] of Object.entries(text)) {
    if (DOCS[f].history) continue;
    const base = path.dirname(path.join(APP_ROOT, f));
    const names = new Set();
    for (const m of t.matchAll(/`([^`\s]+)`/g)) names.add(m[1]);
    for (const m of t.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) if (!/^[a-z]+:/i.test(m[1])) names.add(m[1]);
    for (const n of names) {
      const clean = n.replace(/[.,;:]$/, "");
      if (/[<>*{}$]|^~|^\/|^https?:|^-/.test(clean)) continue;
      if (/^[\w-]+(\.[\w-]+)*\.(io|com|org|net|de|dev|ai|eu)(\/|$)/i.test(clean)) continue; // a web address, not a path
      if (!clean.includes("/") && !EXT.test(clean)) continue;
      if (!/^[\w./ -]+$/.test(clean) || !(EXT.test(clean) || clean.endsWith("/") || /^(\.\.\/)?(js|css|data|research|tests|tools|vici|fixtures|lib)(\/|$)/.test(clean))) continue;
      const candidates = clean.includes("/") ? [path.join(APP_ROOT, clean), path.join(base, clean)] : FOLDERS.map((d) => path.join(APP_ROOT, d, clean));
      named += 1;
      if (!candidates.some((c) => fs.existsSync(c))) fail(C, `${f} names ${clean}, which does not exist`);
    }
  }

  // The pre-runs' sources: research notes and research/sources.md.
  const { readRunFile, runIds } = await import(pathToFileURL(path.join(APP_ROOT, "tools/check-runs.mjs")).href);
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/ref_facts.js"), "utf8"), sandbox);
  const refUrls = new Set(JSON.stringify(sandbox.window.SA_REF_FACTS).match(/https?:\/\/[^"\s]+/g) || []);
  const table = new Map();
  const runsPart = (text["research/sources.md"] || "").split(/^## The pre-runs/m)[1] || "";
  for (const m of runsPart.split(/^### /m)[0].matchAll(/^\| ([^|]+) \| (\d+) \| (\d+) \| \[([\w.-]+)\]\(([\w.-]+)\) \|$/gm)) table.set(m[5].replace(/\.md$/, ""), { pages: +m[2], quotes: +m[3], label: m[4] });
  const sections = (text["research/sources.md"] || "").split(/^### /m);
  const refPart = (text["research/sources.md"] || "").split(/^## The reference facts/m)[1]?.split(/^## /m)[0] || "";
  for (const u of refUrls) if (!refPart.includes(u)) fail(C, `research/sources.md does not list the reference facts' page ${u}`);
  let entries = 0;
  for (const id of runIds()) {
    const def = readRunFile(path.join(APP_ROOT, "data/runs", `${id}.js`));
    const pages = new Set();
    const quotes = new Set();
    const cites = new Set();
    const walk = (v) => {
      if (Array.isArray(v)) return v.forEach(walk);
      if (!v || typeof v !== "object") return;
      if (typeof v.url === "string" && typeof v.quote === "string") {
        cites.add(`${v.url}\n${v.quote.replace(/\s+/g, " ").trim()}`);
        if (!refUrls.has(v.url)) { pages.add(v.url); quotes.add(`${v.url}\n${v.quote}`); }
      }
      Object.values(v).forEach(walk);
    };
    walk(def.steps);
    entries += 1;
    const row = table.get(id);
    if (!row) fail(C, `research/sources.md has no row for ${id} linking ${id}.md`);
    else if (row.pages !== pages.size || row.quotes !== quotes.size) fail(C, `research/sources.md says ${id} cites ${row.pages} pages with ${row.quotes} quotes; it cites ${pages.size} with ${quotes.size}`);
    const sec = sections.find((x) => x.includes(`(\`data/runs/${id}.js\`)`));
    if (!sec) fail(C, `research/sources.md has no entry for data/runs/${id}.js`);
    else {
      const listed = new Set([...sec.matchAll(/^\| \[[^\]]*\]\((\S+?)\) \|/gm)].map((m) => m[1]));
      for (const u of pages) if (!listed.has(u)) fail(C, `research/sources.md does not list ${u} under ${id}, which cites it`);
      const fetched = new Set(def.steps.filter((st) => st.fetch).map((st) => st.fetch.url));
      for (const u of listed) if (!pages.has(u) && !fetched.has(u)) fail(C, `research/sources.md lists ${u} under ${id}, which neither cites nor reads it`);
    }
    const notePath = path.join(APP_ROOT, "research", `${id}.md`);
    if (!fs.existsSync(notePath)) { fail(C, `research/${id}.md is missing`); continue; }
    const note = fs.readFileSync(notePath, "utf8");
    const heads = new Set([...note.matchAll(/^###\s+\[.*\]\((https?:\/\/[^\s)]+)\)\s*$/gm)].map((m) => m[1]));
    for (const u of pages) if (!heads.has(u)) fail(C, `research/${id}.md has no heading for ${u}, which its pre-run cites`);
    let url = null;
    let marked = false;
    for (const line of note.split("\n")) {
      const head = line.match(/^###\s+\[.*\]\((https?:\/\/[^\s)]+)\)\s*$/);
      if (head) { url = head[1]; marked = false; continue; }
      if (/^Not cited\b.{10,}/.test(line)) { marked = true; continue; }
      const q = line.match(/^> (.+)$/);
      if (!q || !url) continue;
      if (marked) { marked = false; continue; }
      if (!cites.has(`${url}\n${q[1].replace(/\s+/g, " ").trim()}`)) fail(C, `research/${id}.md lists a quote its pre-run does not cite, unmarked: "${q[1].slice(0, 70)}"`);
    }
  }
  if (table.size !== entries) fail(C, `research/sources.md counts ${table.size} pre-runs of ${entries}`);
  counts.push(`${Object.keys(DOCS).length} documents, ${cited} section citations, ${named} named paths and ${entries} pre-runs' sources checked`);
}

// ---- the engine's figures the documents quote ------------------------------------------------------------------
/** Each assessed case played once in English: its result, its actions with their arithmetic, its open questions. */
let ENGINE = null;
async function engine() {
  if (ENGINE) return ENGINE;
  const { loadData, playCase } = await import(pathToFileURL(path.join(APP_ROOT, "tests/lib/play.mjs")).href);
  const chain = await import(pathToFileURL(path.join(APP_ROOT, "js/chain.js")).href);
  const win = loadData();
  const entries = win.SA_CATALOGUE.entries;
  const cases = {};
  const scores = {};
  for (const e of entries) {
    const played = await playCase(win.SA_RUNS[e.id], "en", { choice: "keep" });
    const r = played.result;
    if (!r || r.overall === null || r.overall === undefined) { scores[e.id] = { notService: true }; continue; }
    scores[e.id] = { overall: r.overall, layers: Object.values(r.layers).filter((l) => l.score !== null).length };
    const levers = played.events.find((ev) => ev.type === "levers")?.payload?.levers || [];
    cases[e.id] = { result: r, tile: chain.essentialTile(r), base: chain.exclusiveBase(r), measures: levers.map((l) => chain.measureOf(r, l)), questions: chain.openQuestions(r).questions, scores: scores[e.id] };
  }
  for (const id of Object.keys(cases)) cases[id].higher = chain.comparable(entries, scores, id).filter((x) => x.overall > scores[id].overall);
  ENGINE = { cases, entries };
  return ENGINE;
}
const DICT = {
  en: (await import(pathToFileURL(path.join(APP_ROOT, "js/i18n/en.js")).href)).default,
  de: (await import(pathToFileURL(path.join(APP_ROOT, "js/i18n/de.js")).href)).default
};
const round = (x) => String(Math.round(x));
const fixed1 = (x, lang) => (Math.round(x * 10) / 10).toFixed(1).replace(".", lang === "de" ? "," : ".");

// ---- talk-track ------------------------------------------------------------------------------------------------
const GUIDE_HTML = fs.readFileSync(path.join(APP_ROOT, "index.html"), "utf8");
const guideOf = (lang) => (GUIDE_HTML.match(new RegExp(`<dialog[^>]*id="guide-${lang}"[\\s\\S]*?</dialog>`)) || [""])[0];
const chapterOf = (lang, id) => (guideOf(lang).match(new RegExp(`<section[^>]*data-vc-chapter="${id}"[\\s\\S]*?</section>`)) || [""])[0];
const plainText = (x) => x.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();
const SCRIPT = text["DEMO_SCRIPT.md"] || "";
const [SCRIPT_EN, SCRIPT_DE] = [SCRIPT.split(/^## Auf Deutsch/m)[0], section(SCRIPT, "Auf Deutsch")];
/** A question's answer in DEMO_SCRIPT.md, by its words; 0 when it is not there. */
const answered = (md, q) => { const m = md.match(new RegExp(`^\\*\\*${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\*\\* (.+)$`, "m")); return m ? m[1].split(/\s+/).length : 0; };

if (runs("talk-track")) {
  const C = "talk-track";
  const clean = (x) => x.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const guideSteps = (lang) => {
    const present = (chapterOf(lang, "present").match(/<ol[\s\S]*?<\/ol>/) || [""])[0];
    return [...present.matchAll(/<li><strong>([\s\S]*?)<\/strong>\s*<span class="vc-guide__say">([\s\S]*?)<\/span>\s*<span class="vc-guide__time">([\s\S]*?)<\/span>/g)].map((m) => ({ step: clean(m[1]), say: clean(m[2]), time: clean(m[3]) }));
  };
  const scriptSteps = (md, heading, level, open, close) => [...section(md, heading, level).matchAll(new RegExp(`^\\d\\. \\*\\*([^*]+)\\*\\*[^\\n]*\\n\\s+(${open}[^\\n]+${close})`, "gm"))].map((m) => ({ step: m[1].trim(), say: m[2].trim() }));
  const same = (g, d) => g.length === d.length && g.every((x, i) => x.step === d[i].step && x.say === d[i].say);
  const minutes = (steps) => steps.reduce((n, st) => n + (Number((st.time.match(/^(\d+(?:[.,]\d+)?) min$/) || [])[1]?.replace(",", ".")) || NaN), 0);
  // What the script must show (the second review's list), by what its steps say, and the engine's figures in it.
  const E = await engine();
  const fit = E.cases["fit-connect"], muk = E.cases.muk, dyou = E.cases["eudi-wallet"];
  const lower = [...new Set(fit.tile.lower.map((x) => x.level))].sort((a, b) => a - b);
  const mukQ = muk.questions.find((q) => q.ids?.includes(muk.tile.covered[0]));
  const M = dyou.measures[0];
  const access = M?.layers.find((l) => l.layer === "access");
  const n = { en: ["zero", "one", "two", "three", "four", "five", "six"], de: ["null", "einer", "zwei", "drei", "vier", "fünf", "sechs"] };
  const SHOWS = (lang) => {
    const en = lang === "en";
    return [
      // The tile leads with the weakest block of all, the SDK, then the essential set (V1's alternative, 2.2.0).
      ["FIT-Connect's tile and its five essential blocks", new RegExp(`FIT-Connect[^]*?${en ? `Weakest block: the SDK at ${lower[0]}, important; all ${fit.tile.covered.length} essential blocks are at ${fit.tile.level}` : `Schwächster Baustein: das SDK auf ${lower[0]}, wichtig; alle ${fit.tile.covered.length} unverzichtbaren auf ${fit.tile.level}`}`)],
      ["Mein Unternehmenskonto's provisional level and its open question", new RegExp(`Mein Unternehmenskonto[^]*?${en ? `at ${muk.tile.level}, provisional` : `auf ${muk.tile.level}, vorläufig`}[^]*?${en ? "open question" : "offene Frage"}: ${round(mukQ.overall[0])}, ${en ? "at best" : "bestenfalls"} ${round(mukQ.overall[2])}`)],
      ["the d-you action's arithmetic, with the layers left out", new RegExp(`d-you[^]*?${en ? "from" : "von"} ${M.blocks[0].before} ${en ? "to" : "auf"} ${M.blocks[0].after}[^]*?${en ? "from" : "von"} ${round(access.before.score)} ${en ? "to" : "auf"} ${round(access.after.score)}[^]*?${en ? "from" : "von"} ${fixed1(M.overall.before.score, lang)} ${en ? "to" : "auf"} ${fixed1(M.overall.after.score, lang)} ${en ? "on" : "auf"} ${n[lang][M.overall.after.layers.length]} ${en ? "layers" : "Ebenen"}; ${n[lang][M.left.length]} ${en ? "are left out" : "bleiben außen vor"}`, "i")],
      ["FIT-Connect's base services, recognised but not determined", new RegExp(`DVDV[^]*?PKI[^]*?${en ? "not determined" : "nicht ermittelt"}`)]
    ];
  };
  const QUESTIONS = {
    en: ["Why does the tile say 4 of 4 when a block shows 0?", "Are blocks without sources left out?", "Why aren't the alternatives ranked?", "Did the replay cost money?", "Does it work for a state's platform?", "Is this an official assessment?"],
    de: ["Warum zeigt die Kachel 4 von 4, wenn ein Baustein 0 hat?", "Fallen Bausteine ohne Quellen weg?", "Warum sind die Alternativen nicht gereiht?", "Hat die Wiedergabe Geld gekostet?", "Funktioniert das auch für die Plattform eines Landes?", "Ist das eine amtliche Bewertung?"]
  };
  // What the How it works chapter must explain, and the glossary the guide holds.
  const EXPLAINS = { en: [["the provisional level", /provisional/], ["essential blocks", /essential/], ["the checked base", /checked base/], ["the evidence base", /evidence base/]], de: [["the provisional level", /vorläufig/], ["essential blocks", /unverzichtbar/], ["the checked base", /geprüfte Basis/], ["the evidence base", /Belegbasis/]] };
  // Planted faults: a changed line, a question without its answer, a figure that is not the engine's.
  {
    const g = guideSteps("en");
    const planted = scriptSteps(SCRIPT_EN.replace("costs nothing.”", "costs nothing at all.”"), "The five minutes", 2, "“", "”");
    if (g.length && same(g, planted)) fail(C, "self-test: the comparison missed a planted difference");
    if (answered(SCRIPT_EN.replace(QUESTIONS.en[3], "Did it cost?"), QUESTIONS.en[3]) > 0) fail(C, "self-test: the question check missed a planted missing question");
    const all = g.map((st) => `${st.step} ${st.say}`).join(" ").replace(/66\.7/g, "66.8");
    if (SHOWS("en").every(([, re]) => re.test(all))) fail(C, "self-test: the figure check missed a planted figure that is not the engine's");
  }
  for (const [lang, md, heading, level, open, close] of [["en", SCRIPT_EN, "The five minutes", 2, "“", "”"], ["de", SCRIPT_DE, "Die fünf Minuten", 3, "„", "“"]]) {
    const g = guideSteps(lang);
    const d = scriptSteps(md, heading, level, open, close);
    if (!(g.length >= 3 && g.length <= 7)) fail(C, `${lang}: the guide's talk track has ${g.length} steps; three to seven`);
    if (!same(g, d)) fail(C, `${lang}: DEMO_SCRIPT.md's five minutes differ from the guide's talk track: ${JSON.stringify(g.map(({ step, say }) => [step, say]))} vs ${JSON.stringify(d.map(({ step, say }) => [step, say]))}`);
    const total = minutes(g);
    if (!(total >= 4 && total <= 6)) fail(C, `${lang}: the talk track's steps add up to ${total} minutes; about five`);
    const all = g.map((st) => `${st.step} ${st.say}`).join(" ");
    for (const [what, re] of SHOWS(lang)) if (!re.test(all)) fail(C, `${lang}: the talk track does not show ${what} with the engine's figures (${re})`);
    for (const q of QUESTIONS[lang]) if (answered(md, q) < 8) fail(C, `${lang}: DEMO_SCRIPT.md does not answer "${q}"`);
    const how = plainText(chapterOf(lang, "how"));
    for (const [what, re] of EXPLAINS[lang]) if (!re.test(how)) fail(C, `${lang}: the guide's How it works does not explain ${what}`);
    const rows = (guideOf(lang).match(/<table class="[^"]*\bglossary\b[\s\S]*?<\/table>/) || [""])[0].match(/<tr data-term=/g)?.length || 0;
    if (!rows) fail(C, `${lang}: the guide holds no glossary table`);
  }
  counts.push(`the talk track's figures checked against the engine: FIT-Connect, Mein Unternehmenskonto, d-you`);
}

// ---- review-questions ------------------------------------------------------------------------------------------
const REVIEW_QUESTIONS = {
  en: ["Why does the tile say 4 of 4 when a block shows 0?", "Is a 2 a finding or a gap?", "How is +8 worked out, with half the layers missing?", "Was exclusive non-EU control checked?", "What is an SDK?", "What does the right-hand side show?"],
  de: ["Warum zeigt die Kachel 4 von 4, wenn ein Baustein 0 hat?", "Ist eine 2 ein Befund oder eine Lücke?", "Wie kommt das +8 zustande, wenn die Hälfte der Ebenen fehlt?", "Wurde die exklusive Nicht-EU-Kontrolle geprüft?", "Was ist ein SDK?", "Was zeigt die rechte Seite?"]
};
if (runs("review-questions")) {
  const C = "review-questions";
  if (answered(SCRIPT_EN.replace(REVIEW_QUESTIONS.en[4], "What's that?"), REVIEW_QUESTIONS.en[4]) > 0) fail(C, "self-test: the question check missed a planted missing question");
  for (const [lang, md] of [["en", SCRIPT_EN], ["de", SCRIPT_DE]]) for (const q of REVIEW_QUESTIONS[lang]) if (answered(md, q) < 8) fail(C, `${lang}: DEMO_SCRIPT.md does not answer "${q}" in at least eight words`);
}

// ---- nrw-sources ---------------------------------------------------------------------------------------------
if (runs("nrw-sources")) {
  const C = "nrw-sources";
  const box = { window: {} };
  for (const f of ["data/ref_facts.js", "data/runs/serviceportal-nrw.js"]) vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, f), "utf8"), box);
  const refUrls = new Set(JSON.stringify(box.window.SA_REF_FACTS).match(/https?:\/\/[^"\s]+/g) || []);
  const pages = new Map();
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    if (typeof v.url === "string" && typeof v.quote === "string" && !refUrls.has(v.url)) pages.set(v.url, [pages.get(v.url), v.read_on].filter(Boolean).sort().pop());
    Object.values(v).forEach(walk);
  };
  walk(box.window.SA_RUNS["serviceportal-nrw"].steps);
  const sec = ((text["research/sources.md"] || "").split(/^### /m).find((x) => x.includes("(`data/runs/serviceportal-nrw.js`)")) || "");
  const listedIn = (md, url, date) => (md || "").split("\n").some((l) => l.includes(`](${url})`) && l.includes(date));
  // A planted fault: a page without its date is caught.
  if (pages.size && listedIn(sec.replace(/\| \d{4}-\d{2}-\d{2} \|/g, "| |"), [...pages.keys()][0], [...pages.values()][0])) fail(C, "self-test: a row without its date passed");
  if (!pages.size) fail(C, "the Serviceportal.NRW's pre-run cites no page");
  if (!sec) fail(C, "research/sources.md has no section for data/runs/serviceportal-nrw.js");
  for (const [url, date] of pages) {
    if (!date) { fail(C, `the pre-run cites ${url} without a read date`); continue; }
    if (!listedIn(sec, url, date)) fail(C, `research/sources.md does not list ${url} with its read date ${date} under the Serviceportal.NRW`);
    if (!listedIn(text["DATA_SOURCES.md"], url, date)) fail(C, `DATA_SOURCES.md does not list ${url} with its read date ${date}`);
  }
  counts.push(`the Serviceportal.NRW cites ${pages.size} pages`);
}

// ---- pinned --------------------------------------------------------------------------------------------------
if (runs("pinned")) {
  const C = "pinned";
  const B = await import(pathToFileURL(path.join(APP_ROOT, "tests/lib/baseline.mjs")).href);
  const ENGINE_FILES = ["js/engine.js", "js/classes.js", "js/weights.js", "js/facts.js", "js/audit.js"];
  const reasons = (md) => {
    const out = new Map();
    for (const line of (md || "").split("\n")) {
      const cells = line.match(/^\|(.+)\|\s*$/)?.[1].split(/(?<!\\)\|/).map((c) => c.trim());
      if (!cells || cells.length < 2) continue;
      for (const m of cells[0].matchAll(/`([^`]+)`/g)) out.set(m[1], cells[1]);
    }
    return out;
  };
  // Each revision's section gives a reason for every pinned file whose hash it changed, and records its decisions.
  const REVISIONS = [
    { n: 25, from: B.SHA256_1, to: B.SHA256_2_1, version: "2.1.0", decisions: Array.from({ length: 8 }, (_, i) => `D${i + 1}`) },
    { n: 26, from: B.SHA256_2_1, to: B.SHA256, version: "2.2.0", decisions: Array.from({ length: 11 }, (_, i) => `V${i + 1}`) }
  ];
  for (const R of REVISIONS) {
    if (!R.from || !R.to) { fail(C, `tests/lib/baseline.mjs has no baseline for ${R.version}`); continue; }
    const sec = section(text["TECH_NOTES.md"], `${R.n}. `);
    if (!sec) { fail(C, `TECH_NOTES.md has no §${R.n}`); continue; }
    const changed = Object.keys(R.to).filter((f) => R.from[f] !== R.to[f]);
    for (const f of ENGINE_FILES) if (B.SHA256_1[f] !== R.to[f]) fail(C, `${f} changed against 1.0.0 in ${R.version}: the engine's rules must stay`);
    const given = reasons(sec);
    // A planted fault: a file without its row is caught.
    if (changed.length && reasons(sec.split("\n").filter((l) => !l.includes(`\`${changed[0]}\``)).join("\n")).has(changed[0])) fail(C, `self-test: a file without its row passed (§${R.n})`);
    for (const f of changed) {
      const why = given.get(f);
      if (!why || why.split(/\s+/).length < 4) fail(C, `TECH_NOTES.md §${R.n} gives no reason for ${f}, which ${R.version} changed`);
    }
    for (const f of given.keys()) if (/^(js|data|research|tools)\//.test(f) && Object.hasOwn(R.to, f) && !changed.includes(f)) fail(C, `TECH_NOTES.md §${R.n} lists ${f} as changed, but its hash is the same in ${R.version}`);
    for (const d of R.decisions) {
      const row = (sec.match(new RegExp(`^\\| ${d} \\|(.+)\\|\\s*$`, "m")) || [])[1];
      if (!row || row.split("|").filter((c) => c.trim()).length < 3) fail(C, `TECH_NOTES.md §${R.n} does not record decision ${d} with its default and the choice in force`);
    }
    counts.push(`${changed.length} pinned files changed in ${R.version}, each with its reason in §${R.n}`);
  }
}

// ---- cold-read -----------------------------------------------------------------------------------------------
if (runs("cold-read")) {
  const C = "cold-read";
  const review = text["REVIEW.md"] || "";
  const rows = tableRows(section(review, "Cold read").split(/^### Answers/m)[1] || "").map(([q, kase, lang, expected, given, must, confidence, match]) => ({ q, kase, lang, expected, given, must, confidence, match }));
  const E = await engine();
  const CASE_ID = { "BundID": "bundid", "FIT-Connect": "fit-connect", "Mein Unternehmenskonto": "muk", "d-you": "eudi-wallet", "Serviceportal.NRW": "serviceportal-nrw" };
  const CASES_READ = ["FIT-Connect", "Mein Unternehmenskonto", "d-you", "Serviceportal.NRW"];
  // Who answers what: 2.1.0's eight questions and the one on short forms for the four cases; the second review's
  // questions on the cases it names; q3 for BundID too; and from All services the comparable service and the
  // short forms.
  const MATRIX = [
    ...CASES_READ.flatMap((kase) => ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q14"].map((q) => [q, kase])),
    ["q3", "BundID"], ["q9", "Mein Unternehmenskonto"], ["q10", "Mein Unternehmenskonto"], ["q11", "FIT-Connect"],
    ["q12", "d-you"], ["q13", "d-you"], ["q15", "Serviceportal.NRW"], ["q6", "All services"], ["q14", "All services"]
  ];
  // What a row's answers must name beyond its own column: the engine's figures.
  const engineKeys = (r) => {
    const id = CASE_ID[r.kase] || (r.kase === "All services" ? "fit-connect" : null);
    const k = E.cases[id];
    const lang = (r.lang || "").toLowerCase();
    if (!k) return [];
    if (r.q === "q2") return [round(k.result.overall)];
    if (r.q === "q5") return k.measures[0] ? [round(k.measures[0].overall.after.score)] : [round(Math.max(...k.questions.map((q) => q.overall[2])))];
    if (r.q === "q6") { const h = k.higher[0]; return h ? [DICT[lang === "de" ? "de" : "en"][`p.case.${h.id}.short`], round(h.overall)] : []; }
    if (r.q === "q10") { const q = k.questions.find((x) => x.ids?.includes(k.tile.covered[0])); return q ? [round(q.overall[0]), round(q.overall[2])] : []; }
    // "5 of 5", or as the tile says it when every essential block was checked: "all 5" (2.2.0).
    if (r.q === "q11") return [`${k.base.checked.length} ${lang === "de" ? "von" : "of"} ${k.base.essential}${k.base.checked.length === k.base.essential ? `/${lang === "de" ? "alle" : "all"} ${k.base.essential}` : ""}`];
    if (r.q === "q12") { const q = k.questions.find((x) => x.kind === "layers"); return q ? [round(q.overall[1]), round(q.overall[2])] : []; }
    if (r.q === "q13") { const M = k.measures[0]; return M ? [String(M.blocks[0].before), String(M.blocks[0].after), round(M.overall.after.score)] : []; }
    return [];
  };
  const rowProblems = (r) => {
    const out = [];
    if (!r.expected || !r.given) out.push("an empty answer");
    const keys = [...(r.must || "").split(";").map((k) => k.trim()).filter(Boolean), ...engineKeys(r)];
    if (!keys.length) out.push("nothing it must name");
    // A must-name with a slash takes either word ("source/quote"): readers name the same thing in their own words.
    const has = (text, k) => k.split("/").map((x) => x.trim()).filter(Boolean).some((x) => norm(text).includes(norm(x)));
    for (const k of keys) {
      if (!has(r.expected, k)) out.push(`the expected answer lacks "${k}"`);
      if (!has(r.given, k)) out.push(`the given answer lacks "${k}"`);
    }
    if (!/^(high|hoch)$/i.test((r.confidence || "").trim())) out.push(`confidence is "${r.confidence}"`);
    if (norm(r.match) !== "yes") out.push(`match is "${r.match}"`);
    return out;
  };
  // A planted fault: a given answer without its figure fails.
  {
    const probe = rows.find((r) => r.q === "q2" && r.kase === "FIT-Connect" && r.lang === "EN");
    if (probe && !rowProblems({ ...probe, given: probe.given.replaceAll(round(E.cases["fit-connect"].result.overall), "") }).length) fail(C, "self-test: a given answer without the engine's score passed");
  }
  const qs = askedQs.length ? askedQs : ["all"];
  const want = [];
  for (const q of qs) for (const [qq, kase] of MATRIX) if (q === "all" || q === qq) for (const lang of ["EN", "DE"]) want.push({ asked: q, q: qq, kase, lang });
  const bad = new Map(qs.map((q) => [q, []]));
  for (const w of want) {
    const r = rows.find((x) => x.q === w.q && x.kase === w.kase && x.lang === w.lang);
    if (!r) { bad.get(w.asked).push(`REVIEW.md has no cold-read row for ${w.q}, ${w.kase}, ${w.lang}`); continue; }
    for (const p of rowProblems(r)) bad.get(w.asked).push(`${w.q}, ${w.kase}, ${w.lang}: ${p}`);
  }
  if (/\bVictor\b|Pflüger|Pflueger/.test(review)) bad.get(qs[0]).push("REVIEW.md names a person");
  for (const [, list] of bad) for (const p of list) fail(C, p);
  counts.push(`${want.length} cold-read answers checked against ${rows.length} rows`);
  problems.set(`${C}:qs`, qs);
  problems.set(`${C}:bad`, bad);
}

// ---- the dictionaries, the pre-runs' texts and the guides, as the screens show them ---------------------------
/** Every text a pre-run shows in a language: the values of its { en, de } objects, quotes and page titles left out. */
const runTexts = (() => {
  const out = { en: [], de: [] };
  const box = { window: {} };
  for (const f of fs.readdirSync(path.join(APP_ROOT, "data/runs"))) vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/runs", f), "utf8"), box);
  const walk = (v, key) => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, key));
    if (!v || typeof v !== "object") return;
    if (typeof v.quote === "string" && typeof v.url === "string") return;
    if (typeof v.en === "string" && typeof v.de === "string") { out.en.push(v.en); out.de.push(v.de); return; }
    for (const [k, x] of Object.entries(v)) if (k !== "title" || typeof x !== "string") walk(x, k);
  };
  walk(Object.values(box.window.SA_RUNS));
  return out;
})();
const SURFACES = (lang) => [
  ["the dictionary", Object.values(DICT[lang]).filter((x) => typeof x === "string")],
  ["the guide", [plainText(guideOf(lang))]],
  ["the pre-runs", runTexts[lang]],
  ["DEMO_SCRIPT.md", [lang === "en" ? SCRIPT_EN : SCRIPT_DE]],
  ...(lang === "en" ? [["README.md", [text["README.md"] || ""]]] : [])
];

// ---- wordlist ---------------------------------------------------------------------------------------------------
if (runs("wordlist")) {
  const C = "wordlist";
  // English, German: what a source shows, and how the method counts what it doesn't.
  const WORDS = [["evidenced", "belegt"], ["not determined", "nicht ermittelt"], ["capped at level 2", "auf Stufe 2 begrenzt"], ["counted as not open source", "gewertet wie nicht quelloffen"], ["counted as hosted outside the EU", "gewertet wie außerhalb der EU gehostet"], ["not counted", "nicht mitgezählt"]];
  const listed = (md) => tableRows(section(md, "The word list", 3)).map((r) => [r[0] || "", r[1] || ""]);
  const missing = (md) => WORDS.filter(([en, de]) => !listed(md).some(([a, b]) => a.includes(en) && b.includes(de)));
  if (!missing((text["DESIGN.md"] || "").replace(/\| not counted \|/, "| uncounted |")).length) fail(C, "self-test: a planted missing word passed");
  for (const [en, de] of missing(text["DESIGN.md"])) fail(C, `DESIGN.md's word list lacks "${en}" / "${de}"`);
  for (const [en, de] of WORDS) {
    if (!Object.values(DICT.en).some((x) => typeof x === "string" && x.includes(en))) fail(C, `no English text says "${en}"`);
    if (!Object.values(DICT.de).some((x) => typeof x === "string" && x.includes(de))) fail(C, `no German text says "${de}"`);
  }
  // The guide's words chapter names the three states, and no screen word calls them unknown.
  for (const [lang, words] of [["en", ["Evidenced", "Not determined", "Provisional"]], ["de", ["Belegt", "Nicht ermittelt", "Vorläufig"]]]) {
    const ch = plainText(chapterOf(lang, "words"));
    for (const w of words) if (!ch.includes(w)) fail(C, `${lang}: the guide's chapter on the words lacks "${w}"`);
    const re = lang === "en" ? /\bunknown\b/i : /\bunbekannt/i;
    for (const [where, texts] of SURFACES(lang).filter(([w]) => w !== "README.md")) for (const x of texts) if (re.test(x)) fail(C, `${lang}: ${where} says "${x.match(re)[0]}" where the word list says ${lang === "en" ? "not determined" : "nicht ermittelt"}: "${x.slice(0, 90)}"`);
  }
}

// ---- glossary ---------------------------------------------------------------------------------------------------
if (runs("glossary")) {
  const C = "glossary";
  const box = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/glossary.js"), "utf8"), box);
  const G = box.window.SA_GLOSSARY;
  const today = new Date().toISOString().slice(0, 10);
  const pick = (v, l) => (v && typeof v === "object" ? v[l] : v);
  const entryProblems = (e) => {
    const out = [];
    if (!e.term) out.push("no term");
    // An entry one language needs ("Zustelldienst" is plain German) is explained in that language only.
    for (const l of ["en", "de"].filter((x) => !e.only || e.only === x)) {
      if (!pick(e.explain, l)) out.push(`no ${l} explanation`);
      if (e.kind === "short" && !pick(e.long, l)) out.push(`no ${l} long form`);
    }
    if (!/^https:\/\//.test(e.source?.url || "") || !e.source?.title) out.push("no primary source");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.source?.read_on || "") || e.source.read_on > today) out.push(`no date it was checked (${e.source?.read_on})`);
    return out;
  };
  const guideRows = (lang) => new Map([...(guideOf(lang).match(/<table class="[^"]*\bglossary\b[\s\S]*?<\/table>/) || [""])[0].matchAll(/<tr data-term="([^"]+)"><th[^>]*>[\s\S]*?<\/th><td>([\s\S]*?)<\/td><\/tr>/g)].map((m) => [m[1].replace(/&amp;/g, "&"), plainText(m[2])]));
  const lineOf = (e, l) => (e.kind === "short" ? pick(e.long, l) : pick(e.explain, l));
  // Planted faults: an entry without its source, a guide row missing.
  if (!entryProblems({ ...G.entries[0], source: { url: "", title: "", read_on: "" } }).length) fail(C, "self-test: an entry without its source passed");
  {
    const rows = guideRows("en");
    rows.delete(G.entries[0].term);
    if (G.entries.every((e) => rows.has(e.term))) fail(C, "self-test: a missing guide row passed");
  }
  if (G.entries.length < 40) fail(C, `the glossary holds ${G.entries.length} entries`);
  for (const e of G.entries) for (const p of entryProblems(e)) fail(C, `${e.term || "an entry"}: ${p}`);
  for (const lang of ["en", "de"]) {
    const rows = guideRows(lang);
    for (const e of G.entries.filter((x) => !x.only || x.only === lang)) {
      if (!rows.has(e.term)) fail(C, `${lang}: the guide's glossary lacks ${e.term}`);
      else if (!rows.get(e.term).includes(plainText(lineOf(e, lang)))) fail(C, `${lang}: the guide's row for ${e.term} lacks "${lineOf(e, lang)}"`);
    }
    for (const term of rows.keys()) if (!G.entries.some((e) => e.term === term && (!e.only || e.only === lang))) fail(C, `${lang}: the guide lists ${term}, which data/glossary.js does not hold for this language`);
  }
  counts.push(`${G.entries.length} glossary entries, each with its source and date, in both guides`);
}

// ---- terms ------------------------------------------------------------------------------------------------------
if (runs("terms")) {
  const C = "terms";
  // The term list: each thing with its English and German word.
  const THINGS = [["action", "Maßnahme"], ["open question", "offene Frage"], ["building block", "Baustein"], ["maker, operator", "Hersteller, Betreiber"], ["package registry", "Paketverzeichnis (Registry)"], ["Administration directory (DVDV)", "Verzeichnis der Verwaltung (DVDV)"]];
  const listed = tableRows(section(text["DESIGN.md"], "The term list", 3));
  for (const [en, de] of THINGS) if (!listed.some((r) => (r[1] || "").includes(en) && (r[2] || "").includes(de))) fail(C, `DESIGN.md's term list lacks ${en} / ${de}`);
  // Words for the same things that the list replaces, on every surface.
  const NOT = {
    en: [["lever", /\blevers?\b/i], ["weakest link", /\b(weakest|critical) links?\b/i], ["a side for a maker or an operator", /\b(a|one|either|each|both|neither) sides?\b(?=[^.]{0,60}\b(unknown|evidenced|not determined|in the sources|missing)\b)/i], ["critical for a block's criticality", /\bcritical (blocks?|links?)\b/i]],
    de: [["Hebel", /Hebel/], ["Glied", /Glied/], ["eine Seite for a maker or an operator", /\b(eine|einer|beide|beiden|keine) Seiten?\b(?=[^.]{0,60}\b(nicht in den Quellen|unbekannt|belegt|ermittelt|fehlt))/], ["kritisch for a block's criticality", /\bkritische[nrs]? (Baustein|Glied)/], ["Registry without Paketverzeichnis", /(?<!Paketverzeichnis \()Registry/]]
  };
  // Planted: each pattern finds its word.
  const plant = { en: ["the levers", "the weakest link", "one side is unknown", "two critical blocks"], de: ["der Hebel", "das schwächste Glied", "eine Seite nicht in den Quellen", "kritischer Baustein", "eine Registry"] };
  for (const lang of ["en", "de"]) NOT[lang].forEach(([what, re], i) => { if (!re.test(plant[lang][i])) fail(C, `self-test: the check for ${what} missed "${plant[lang][i]}"`); });
  let looked = 0;
  for (const lang of ["en", "de"]) for (const [where, texts] of SURFACES(lang)) for (const x of texts) {
    looked += 1;
    for (const [what, re] of NOT[lang]) if (re.test(x)) fail(C, `${lang}: ${where} says ${what}: "${x.match(re)[0]}" in "${x.slice(Math.max(0, x.search(re) - 40), x.search(re) + 50)}"`);
  }
  counts.push(`${looked} texts checked for one word per thing`);
}

for (const c of counts) console.log(`      ${c}`);
let failed = 0;
for (const c of CASES) {
  if (!runs(c)) continue;
  const list = problems.get(c);
  for (const p of list) console.log(`FAIL  ${c}: ${p}`);
  failed += list.length;
  // The talk track, the pinned files and the cold read print the version they were checked for.
  if (c === "cold-read") { for (const q of problems.get(`${c}:qs`)) if (!problems.get(`${c}:bad`).get(q).length && !list.some((p) => p.startsWith("self-test"))) console.log(`DOCS OK cold-read ${q} ${APP.version}`); }
  else if (!list.length) console.log(`DOCS OK ${c}${["talk-track", "pinned"].includes(c) ? ` ${APP.version}` : ""}`);
}
console.log(`${failed} problem${failed === 1 ? "" : "s"}.`);
if (!failed && !askedCases.length && !askedQs.length) console.log("DOCS OK");
process.exit(failed ? 1 : 0);
