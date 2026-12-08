// The presenter in a browser, against the engine's own figures (recomputed here in Node from the gated
// blocks of the BundID pre-run, not read from the page's code). Cases, each runnable alone; each prints
// SHOWCASE OK <case> when it passes:
//   guide    the guide of the page's language opens in every new tab, not on a reload, once per tab
//            across both languages; ?guide=0 and ?guide=present; How it works has a row per key figure
//            with BundID's figures; the talk track has three to seven timed steps; every chapter fits
//   kpis     two to four tiles marked data-vc-kpi and data-vc-kpi-de sit top right at 1920 × 1080 and
//            1280 × 720 and show the engine's BundID figures before anything runs, in both languages
//   partial  the score's value says on how many of six layers it rests at every step, in both languages
//            (a live run's partial figures are in tests/live.mjs)
//   header   the icon and name, SIMULATION, How it works (So funktioniert's) with its words in view at
//            1280 px, EN | DE and the theme toggle in the band; one sentence under the claim, the byline
//            in the screen's foot
//   turn     wherever the page waits for a person, the Your turn bar under the two exhibits holds the one
//            primary action, with vc-attention, in view
//   still    (3.0.0, replaces play) nothing moves by itself: closing the guide leaves step 1, a step stays
//            put without input, a decision leaves the page on its step; keys, clicks and the bar move;
//            the end offers Start again, which opens step 1 with its decisions open and stays there
//   lang     EN | DE switches every visible word in place, without a reload, and keeps the step and the
//            decisions
//   network  nothing is requested from another site, every outside request blocked; no link to the
//            prototype's own repository on any step of any case
//   offline  BundID is the first screen and plays to its end with the browser offline
//   steps    five steps under the header, in both languages; Your review and Recommend are the person's;
//            keys, clicks and ?step= move between them
//   names    no block id, lever id or catalogue acronym on any screen of the BundID talk track, in both
//            languages; the case menu shows names, one entry per catalogue entry
//   start    Run it live names the case and puts the focus in the key field; closing it leaves the
//            replay where it was; the AI notice stands beside every control that can start a live run,
//            in both languages
//   keep     the notes "indicative, not an official assessment" and "not an official service of the
//            German Federal Government" (no dash), quote, link and date read for every finding shown,
//            drafts only with nothing sent, and the decision log
//   cases    all eighteen cases from the menu, through every step, without an error
//   layout   1920 × 1080 and 1280 × 720, light and dark, English and German, every step of BundID: no
//            page scroll, the stage and the story fit, the header and its tiles apart and inside, every
//            target at least 24 px
// Version 2.1.0's cases, each against the engine's figures for every case it names:
//   weak-links         every assessed case, both languages: the weakest-link tile names a lower block
//                      and "not critical", counts the critical blocks no source names, says in words
//                      where no link is weak, and the score step marks the same blocks
//   fit-connect-agree  FIT-Connect at 1280 × 720: tile, stage and story agree
//   criticality        every block's criticality in words on the score step, defined once in its key
//   makeup             every layer's arithmetic on screen, and the blocks it names
//   makeup-keys        the make-up opens by click and by Enter, Esc closes it and focus returns
//   overall-makeup     the overall score's one line and its arithmetic in one click
//   alternatives       comparable services with their scores; starting points labelled, sourced, alphabetical
//   overview           All services: every case with its figures, best first, the rest apart
//   compare            two or three services side by side, one click back, "viewed" marks
//   overview-layout    the overview and Compare fit 1280 × 720 and keep Vici's sizes at 1920 × 1080
//   nrw                the Serviceportal.NRW plays to its end and says once what its six layers are
//   cost               a replay says it costs nothing, and what a live run would cost
//   criteria           the level criteria at the story's body size, with criticality and points
//   guide-figures      the guide's figures are the engine's, pages and quotes counted from the pre-run
// Usage: node tests/showcase.mjs [case…]
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { APP_ROOT, wanted, launchBrowser, serveStatic, outDir, NETWORK_NOISE } from "./lib/harness.mjs";
import { loadData, playCase } from "./lib/play.mjs";

/** A score at the end of its arithmetic as the page writes it: whole, or one decimal and the rounded figure. */
const exactStr = (x, lang) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x))
  : `${new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x)}, ${lang === "de" ? "gerundet" : "rounded to"} ${Math.round(x)}`);

const mod = (p) => import(pathToFileURL(path.join(APP_ROOT, p)).href);
const OUT = await outDir("showcase");

// ---- the engine's figures for BundID, computed here ---------------------------------------------------
const win = loadData();
const { score, LAYERS } = await mod("js/engine.js");
const { gateBlock } = await mod("js/evidence.js");
const { estimateCost } = await mod("js/estimate.js");
const { DEFAULT_MODEL } = await mod("js/config.js");
const nb = (s) => String(s).replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
const EXPECT = {};
const { t: tx } = await mod("js/i18n/index.js");
// The page estimates a live run's cost from the case's run in English, whatever language it shows.
const costOf = async () => {
  const def = win.SA_RUNS.bundid;
  const lever = await playCase(def, "en", { choice: "L1" });
  return estimateCost({ events: lever.events, lang: "en", query: def.query, entryId: def.entry_id, today: def.as_of, modelId: DEFAULT_MODEL }).eur;
};
const COST = await costOf();
const { essentialTile, exclusiveBase, makeup: makeupOf } = await mod("js/chain.js");
/** The unknown hosting or licence that sets a block's level, as the tile names it after the block (SA-11, 2.2.0). */
const ruleSide = (b, lang) => {
  if (!b || b.partly_unknown || b.unscored) return "";
  const m = makeupOf(b);
  const rule = m.op.hosting === "UNKNOWN" && m.op.level === 0 && b.level === 0 ? "hosting" : m.tech.licence === "unknown" && m.tech.level === 2 && b.level === 2 ? "licence" : null;
  return rule ? ` · ${tx(`p.side.${rule}`, null, lang)}` : "";
};
for (const lang of ["en", "de"]) {
  const kept = await playCase(win.SA_RUNS.bundid, lang, { choice: "keep" });
  const gated = kept.blocks.map((b) => ({ id: b.id, ...gateBlock(b, b.evidence, {}).effective }));
  const r = score(gated);
  const layers = LAYERS.filter((l) => r.layers[l].score !== null).length;
  // The tile leads with the weakest block of all by its short name (2.2.0, V1's alternative, V10): BundID's is
  // one block outside the essential set, at a level no other block shares.
  const tile = essentialTile(r);
  const min = Math.min(...tile.lower.map((x) => x.level));
  const leads = tile.lower.filter((x) => x.level === min);
  if (leads.length !== 1 || leads[0].provisional) throw new Error(`BundID's tile should lead with one evidenced block: ${JSON.stringify(leads)}`);
  const weakest = kept.blocks.find((b) => b.id === leads[0].id);
  const base = exclusiveBase(r);
  EXPECT[lang] = {
    score: String(Math.round(r.overall)), layers,
    of: lang === "en" ? `on ${layers} of 6 layers` : `auf ${layers} von 6 Ebenen`,
    weakest: lang === "en" ? `Level ${min}` : `Stufe ${min}`,
    // Its criticality in Score's word (cold read, 2.2.0).
    weakestName: `${weakest.short || weakest.name}, ${tx(`p.crit.${weakest.criticality}`, null, lang)}${ruleSide(r.blocks.find((b) => b.id === weakest.id), lang)}`,
    exclusive: `${Math.round(r.exclusive_non_eu * 100)} %`,
    // "of the essential blocks · all 4 checked" (cold read, 2.2.0).
    checked: `${tx("p.kpi.excl.of", null, lang)} · ${base.checked.length === base.essential ? tx(base.essential === 1 ? "p.kpi.excl.all.one" : base.essential === 2 ? "p.kpi.excl.all.two" : "p.kpi.excl.all", { n: base.essential }, lang) : tx("p.kpi.excl.checked", { n: base.essential, checked: base.checked.length }, lang)}`,
    cost: COST, blocks: kept.blocks.length
  };
}
const eurText = (x, lang) => (lang === "en" ? `€${x.toFixed(2)}` : `${x.toFixed(2).replace(".", ",")} €`);
const LABELS = {
  en: { steps: ["Understand", "Research", "Score", "Your review", "Recommend"], kpis: ["Overall score", "Weakest block", "Exclusive non-EU control", "Session cost"], tiles: ["Overall score", "Weakest block", "Exclusive non-EU control", "A live run would cost"], guide: "How it works", turn: "Your turn:", sentence: "real sources", note: "indicative, not an official assessment", foot: "not an official service of the German Federal Government", replay: "Start again" },
  de: { steps: ["Verstehen", "Recherchieren", "Bewerten", "Ihre Prüfung", "Empfehlen"], kpis: ["Gesamtwert", "Schwächster Baustein", "Exklusive Nicht-EU-Kontrolle", "Sitzungskosten"], tiles: ["Gesamtwert", "Schwächster Baustein", "Exklusive Nicht-EU-Kontrolle", "Ein Live-Lauf kostet"], guide: "So funktioniert's", turn: "Sie sind dran:", sentence: "echten Quellen", note: "indikativ, keine amtliche Bewertung", foot: "kein offizielles Angebot der Bundesregierung", replay: "Von vorn beginnen" }
};

const server = await serveStatic(APP_ROOT, 8400 + Math.floor(Math.random() * 300));
const browser = await launchBrowser();
const failures = [];
let checks = 0;
const ran = [];
const expect = (name, what, ok, detail = "") => { checks += 1; if (!ok) failures.push(`${name}: ${what}${detail !== "" ? ` (${String(detail).slice(0, 300)})` : ""}`); };

/** Opens the page in a new tab of a new context. guide: let the guide open by itself; else ?guide=0. */
async function open(query = "", { size = [1600, 900], theme = "light", lang = "en", guide = false, context = null, offlineAfterLoad = false } = {}) {
  const ctx = context || await browser.newContext({ viewport: { width: size[0], height: size[1] } });
  if (!context) {
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
    await ctx.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked */ } }, theme);
  }
  const page = await ctx.newPage();
  const errors = [];
  const requests = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  page.on("request", (r) => requests.push(r.url()));
  const q = new URLSearchParams(query);
  if (!q.has("lang")) q.set("lang", lang);
  if (!guide && !q.has("guide")) q.set("guide", "0");
  await page.goto(`${server.base}?${q}`);
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await settle(page);
  if (offlineAfterLoad) await ctx.setOffline(true);
  return { context: ctx, page, errors, requests };
}
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const text = (page, sel) => page.locator(sel).first().innerText().then(nb);
const state = (page) => page.evaluate(() => {
  const S = window.sovereignty.S;
  const primary = document.getElementById("turn-primary");
  const bar = document.getElementById("turn");
  return {
    step: S.view.steps[S.step].id, waits: !!S.view.steps[S.step].waits, address: new URL(location.href).searchParams.get("step"),
    bar: bar.dataset.state, lead: document.getElementById("turn-lead").textContent, what: document.getElementById("turn-what").textContent,
    primary: primary.hidden ? null : primary.textContent.trim(), attention: primary.classList.contains("vc-attention"), act: primary.dataset.act
  };
});
// A digit moves the step from the page, the claim or the steps only (3.0.0, WCAG 2.1.4): as a presenter clicks
// on the page first, focus leaves the control it was on.
async function key(page, k) { if (/^[1-5]$/.test(k)) await page.evaluate(() => { if (!document.activeElement?.closest?.("#claim, #steps")) document.activeElement?.blur?.(); }); await page.keyboard.press(k); await settle(page); }
const goLast = (page) => page.evaluate(() => window.sovereignty.go(window.sovereignty.S.view.steps.findLastIndex((st) => st.ready)));
/** Walks BundID to its end: each step, each decision with the bar's primary action. visit(name) at every stage. */
async function walk(page, visit) {
  for (const [k, name] of [["1", "understand"], ["2", "research"], ["3", "score"], ["4", "review"]]) { await key(page, k); await visit(name); }
  await page.click("#turn-primary"); await settle(page); await visit("review, confirmed");
  await key(page, "5"); await visit("recommend, the lever");
  await page.click("#turn-primary"); await settle(page); await visit("recommend, the memo");
  await page.click("#turn-primary"); await settle(page); await visit("recommend, done");
}
const visible = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const st = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5 && st.visibility !== "hidden" && st.display !== "none";
}, sel);
const done = (name) => { if (!failures.some((f) => f.startsWith(`${name}:`))) console.log(`SHOWCASE OK ${name}`); ran.push(name); };

// ---- guide ------------------------------------------------------------------------------------------
if (wanted("guide")) {
  for (const lang of ["en", "de"]) {
    const name = "guide";
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
    const a = await open(`lang=${lang}`, { guide: true, context: ctx });
    const id = `#guide-${lang}`;
    const other = `#guide-${lang === "en" ? "de" : "en"}`;
    expect(name, `${lang}: the guide in the page's language opens by itself in a new tab`, await a.page.evaluate(([g, o]) => document.querySelector(g).open && !document.querySelector(o).open, [id, other]));
    expect(name, `${lang}: its title is in its language`, (await text(a.page, `${id} h2`)) === (lang === "en" ? "How the prototype works" : "So funktioniert der Prototyp"), await text(a.page, `${id} h2`));
    // Every chapter fits 1280 × 720.
    const chapters = await a.page.$$eval(`${id} .vc-guide__chapter`, (els) => els.length);
    for (let i = 0; i < chapters; i++) {
      const fit = await a.page.evaluate((g) => {
        const ch = [...document.querySelectorAll(`${g} .vc-guide__chapter`)].find((c) => !c.hidden);
        const box = ch.closest(".vc-guide__chapters") || ch.parentElement;
        const dlg = document.querySelector(g).getBoundingClientRect();
        return { id: ch.dataset.vcChapter, scroll: box.scrollHeight - box.clientHeight, inside: dlg.top >= 0 && dlg.bottom <= innerHeight };
      }, id);
      expect(name, `${lang}: chapter "${fit.id}" fits 1280 × 720 without scrolling`, fit.scroll <= 1 && fit.inside, JSON.stringify(fit));
      if (i < chapters - 1) { await a.page.click(`${id} [data-vc-guide-next]`); await settle(a.page); }
    }
    // How it works: a row per key figure, named as on its tile, with BundID's figure.
    const rows = await a.page.$$eval(`${id} [data-vc-chapter="how"] tbody tr`, (trs) => trs.map((r) => [r.querySelector("th")?.textContent.trim(), r.innerText.replace(/\s+/g, " ")]));
    const E = EXPECT[lang];
    expect(name, `${lang}: How it works has one row per key figure, named as on its tile`, rows.map((r) => r[0]).join("|") === LABELS[lang].kpis.join("|"), rows.map((r) => r[0]).join("|"));
    expect(name, `${lang}: the rows carry the engine's BundID figures`, nb(rows[0]?.[1]).includes(`${E.score} ${E.of}`) && nb(rows[1]?.[1]).includes(E.weakest) && nb(rows[1]?.[1]).includes(E.weakestName) && nb(rows[2]?.[1]).includes(E.exclusive) && nb(rows[3]?.[1]).includes(eurText(E.cost, lang)), JSON.stringify(rows.map((r) => nb(r[1]))));
    const say = await a.page.$$eval(`${id} [data-vc-chapter="present"] .vc-guide__path li`, (els) => els.map((e) => [e.querySelector(".vc-guide__time")?.textContent.trim(), e.innerText.replace(/\s+/g, " ")]));
    expect(name, `${lang}: the talk track has three to seven timed steps`, say.length >= 3 && say.length <= 7 && say.every(([t]) => /^\d+ min$/.test(t || "")), JSON.stringify(say));
    // The talk track's figures for the other cases are checked against the engine in tests/docs.mjs talk-track.
    expect(name, `${lang}: the talk track quotes BundID's figures from the engine`, nb(say.map((s) => s[1]).join(" ")).includes(`${E.score} ${E.of}`), JSON.stringify(say.map((s) => s[1])));
    await a.page.click(`${id} [data-vc-guide-next]`);
    await settle(a.page);
    await a.page.waitForTimeout(300);
    const after = await a.page.evaluate(() => document.activeElement?.id);
    expect(name, `${lang}: Start on the last chapter closes the guide; the page stays on step 1, its claim in focus`, !(await a.page.evaluate((g) => document.querySelector(g).open, id)) && (await state(a.page)).step === "understand" && after === "claim", after);
    // A reload in the same tab, in either language: the guide stays closed.
    await a.page.reload();
    await a.page.waitForSelector('html[data-boot="ready"]');
    expect(name, `${lang}: a reload in the same tab leaves it closed`, !(await a.page.evaluate(() => [...document.querySelectorAll("dialog.vc-guide")].some((d) => d.open))));
    const otherLang = lang === "en" ? "de" : "en";
    await a.page.goto(`${server.base}?lang=${otherLang}`);
    await a.page.waitForSelector('html[data-boot="ready"]');
    await settle(a.page);
    expect(name, `${lang}: the same tab in the other language leaves its guide closed too (once per tab across both)`, !(await a.page.evaluate(() => [...document.querySelectorAll("dialog.vc-guide")].some((d) => d.open))));
    // A new tab opens it again.
    const b = await open(`lang=${lang}`, { guide: true, context: ctx });
    expect(name, `${lang}: a new tab opens it again`, await b.page.evaluate((g) => document.querySelector(g).open, id));
    expect(name, `${lang}: no error`, !a.errors.length && !b.errors.length, [...a.errors, ...b.errors].join(" | "));
    await ctx.close();
    const zero = await open(`lang=${lang}&guide=0`, { guide: true });
    expect(name, `${lang}: ?guide=0 keeps it closed`, !(await zero.page.evaluate(() => [...document.querySelectorAll("dialog.vc-guide")].some((d) => d.open))));
    await zero.context.close();
    const present = await open(`lang=${lang}&guide=present`, { guide: true });
    const shownChapter = await present.page.evaluate((g) => { const d = document.querySelector(g); return d.open ? [...d.querySelectorAll(".vc-guide__chapter")].find((c) => !c.hidden)?.dataset.vcChapter : null; }, id);
    expect(name, `${lang}: ?guide=present opens it on the talk track`, shownChapter === "present", shownChapter);
    await present.context.close();
  }
  done("guide");
}

// ---- kpis -------------------------------------------------------------------------------------------
if (wanted("kpis")) {
  const name = "kpis";
  for (const size of [[1920, 1080], [1280, 720]]) {
    for (const lang of ["en", "de"]) {
      const { context, page, errors } = await open(`lang=${lang}`, { size });
      const tiles = await page.$$eval("[data-vc-kpi]", (els) => els.map((e) => {
        const r = e.getBoundingClientRect();
        const header = document.querySelector(".vc-screen__head").getBoundingClientRect();
        return { en: e.dataset.vcKpi, de: e.dataset.vcKpiDe, label: e.querySelector(".vc-stat__label")?.textContent.trim(), value: e.querySelector(".vc-stat__value")?.innerText, note: ((n) => { const sf = [...n.querySelectorAll(".sf")]; sf.forEach((x) => { x.hidden = true; }); const v = n.innerText; sf.forEach((x) => { x.hidden = false; }); return v; })(e.querySelector(".vc-stat__note")), right: r.right, left: r.left, top: r.top, bottom: r.bottom, header: [header.top, header.bottom, header.right] };
      }));
      const where = `${size[0]}×${size[1]} ${lang}`;
      expect(name, `${where}: two to four tiles, each with data-vc-kpi and data-vc-kpi-de`, tiles.length >= 2 && tiles.length <= 4 && tiles.every((t) => t.en && t.de), JSON.stringify(tiles.map((t) => [t.en, t.de])));
      // In a replay the cost tile's label says what its figure is, "A live run would cost" (D6); live, it reads Session cost.
      expect(name, `${where}: the tiles say their names in the page's language`, tiles.map((t) => t.label).join("|") === LABELS[lang].tiles.join("|"), tiles.map((t) => t.label).join("|"));
      // Top right: one row of tiles in the screen's head, under the claim and its controls, ending at the gutter on the right.
      expect(name, `${where}: the tiles sit top right, in one row inside the screen's head`, tiles.every((t) => t.top >= t.header[0] && t.bottom <= t.header[1] + 0.5 && t.right <= size[0] && Math.abs(t.top - tiles[0].top) < 1) && tiles.every((t, i) => i === 0 || t.left >= tiles[i - 1].right) && tiles.at(-1).right > size[0] - 64, JSON.stringify(tiles.map((t) => [Math.round(t.left), Math.round(t.right), Math.round(t.top), Math.round(t.bottom)])));
      const E = EXPECT[lang];
      const v = tiles.map((t) => nb(t.value));
      expect(name, `${where}: Overall score is the engine's, on its layers`, v[0] === `${E.score} ${E.of}`, v[0]);
      expect(name, `${where}: Weakest block is the lowest level of all, by the block's short name and its criticality`, v[1] === E.weakest && nb(tiles[1].note) === nb(E.weakestName), `${v[1]} / ${tiles[1].note}`);
      expect(name, `${where}: Exclusive non-EU control is the engine's share, with its checked base`, v[2] === E.exclusive && nb(tiles[2].note).startsWith(E.checked), `${v[2]} / ${tiles[2].note}`);
      expect(name, `${where}: Session cost is what a live run would cost, and this replay is free`, v[3] === `≈ ${eurText(E.cost, lang)}` && nb(tiles[3].note) === (lang === "en" ? "this replay: €0" : "diese Wiedergabe: 0 €"), `${v[3]} / ${tiles[3].note}`);
      expect(name, `${where}: no error`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
  done("kpis");
}

// ---- partial ----------------------------------------------------------------------------------------
if (wanted("partial")) {
  const name = "partial";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const of = lang === "en" ? / of 6 layers$/ : / von 6 Ebenen$/;
    await walk(page, async (stage) => {
      const v = nb(await page.locator("#kpi-score .vc-stat__value").innerText());
      expect(name, `${lang}, ${stage}: the score's value says on how many of six layers it rests`, of.test(v), v);
    });
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("partial");
}

// ---- header -----------------------------------------------------------------------------------------
if (wanted("header")) {
  const name = "header";
  for (const lang of ["en", "de"]) {
    for (const size of [[1280, 720], [1920, 1080]]) {
      const { context, page, errors } = await open(`lang=${lang}`, { size });
      const where = `${size[0]} ${lang}`;
      const h = await page.evaluate(() => {
        const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
        const guide = [...document.querySelectorAll("[data-vc-guide-open]")].find((b) => !b.hidden);
        const parts = { brand: box(document.querySelector(".vc-header__brand")), mode: box(document.getElementById("mode-tag")), steps: box(document.getElementById("steps")), guide: box(guide), theme: box(document.querySelector("[data-vc-theme-toggle], .theme-toggle")), lang: box(document.querySelector(".lang-switch")), kpis: box(document.querySelector(".kpis")) };
        return {
          parts, icon: !!document.querySelector(".vc-header__brand .vc-icon--grid"), name: document.querySelector(".brand-name")?.innerText.replace(/\s+/g, " ").trim(),
          mode: document.getElementById("mode-text").textContent, guideText: [...guide?.childNodes || []].filter((n) => !n.classList?.contains("vc-visually-hidden")).map((n) => n.textContent).join("").trim(), guideClipped: guide ? guide.scrollWidth > guide.clientWidth + 1 : true,
          langs: [...document.querySelectorAll(".lang-option")].map((b) => [...b.childNodes].filter((n) => !n.classList?.contains("vc-visually-hidden")).map((n) => n.textContent).join("").trim()), header: box(document.querySelector(".vc-header")),
          sentence: document.querySelector(".intro-text")?.textContent.trim(), byline: !!document.querySelector("footer.vc-screen__foot .vc-byline"), claim: box(document.getElementById("claim")), intro: box(document.querySelector(".intro-text")), inHead: !!document.querySelector(".vc-screen__head .intro-text")
        };
      });
      expect(name, `${where}: the icon and the name`, h.icon && /Sovereignty Assessment|Souveränitäts­?bewertung/.test(h.name.replace(/\u00ad/g, "")), h.name);
      expect(name, `${where}: SIMULATION`, h.mode === "SIMULATION", h.mode);
      expect(name, `${where}: ${LABELS[lang].guide} with its words in view`, h.guideText === LABELS[lang].guide && !h.guideClipped && h.parts.guide.r <= size[0], h.guideText);
      expect(name, `${where}: EN | DE and the theme toggle`, h.langs.join("|") === "EN|DE" && !!h.parts.theme, h.langs.join("|"));
      const order = ["brand", "mode", "steps", "guide", "theme", "lang"].map((k) => h.parts[k]).filter(Boolean);
      expect(name, `${where}: the band's parts sit apart, left to right, inside the window, the figures under them`, order.every((p, i) => i === 0 || p.l >= order[i - 1].r - 0.5) && order.every((p) => p.r <= size[0] + 0.5) && h.parts.kpis.t >= Math.max(...order.map((p) => p.b)) - 0.5, JSON.stringify(order.map((p) => [Math.round(p.l), Math.round(p.r)])));
      expect(name, `${where}: one sentence under the claim says what it does and that its sources are real; the byline in the screen's foot`, h.sentence.includes(LABELS[lang].sentence) && h.sentence.includes(LABELS[lang].note) && /^[^.!?]+[.!?]$/.test(h.sentence) && h.inHead && h.intro.t >= h.claim.b - 0.5 && h.byline, h.sentence);
      expect(name, `${where}: no error`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
  done("header");
}

// ---- turn -------------------------------------------------------------------------------------------
if (wanted("turn")) {
  const name = "turn";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    await walk(page, async (stage) => {
      const s = await state(page);
      const geometry = await page.evaluate(() => {
        const bar = document.getElementById("turn").getBoundingClientRect();
        const body = document.querySelector(".vc-screen__body").getBoundingClientRect();
        return { inStory: bar.left <= body.left + 1 && bar.right >= body.right - 1, under: bar.top >= body.bottom - 1, primaries: document.querySelectorAll(".turn-bar .vc-button:not(.vc-button--outline):not(.vc-button--ghost):not(.vc-button--secondary):not([hidden])").length };
      });
      if (s.waits) {
        expect(name, `${lang}, ${stage}: the page waits, and the bar says it is your turn`, s.bar === "turn" && s.lead === LABELS[lang].turn && s.what.length > 10, JSON.stringify(s));
        expect(name, `${lang}, ${stage}: one primary action, drawing attention`, !!s.primary && s.attention && geometry.primaries === 1, JSON.stringify({ ...s, ...geometry }));
      }
      expect(name, `${lang}, ${stage}: the bar spans the two exhibits, under them, in view`, geometry.inStory && geometry.under && (await visible(page, "#turn")), JSON.stringify(geometry));
    });
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("turn");
}

// ---- still (3.0.0, replaces play) --------------------------------------------------------------------
// Vici 2.0: nothing moves the person on by itself. Play, its timer and its follow are gone; every move is a
// click or a key. history/idle-gate.mjs waits 30 seconds on every step; this case proves the moves.
if (wanted("still")) {
  const name = "still";
  const { context, page, errors } = await open("", { guide: true, size: [1600, 900] });
  expect(name, "there is no Play control", !(await page.$("#play")), "");
  await page.keyboard.press("Escape");
  await settle(page);
  let s = await state(page);
  expect(name, "closing the guide leaves step 1", s.step === "understand", JSON.stringify(s));
  await page.waitForTimeout(8000);
  s = await state(page);
  expect(name, "eight seconds later the page is still on step 1, the address too", s.step === "understand" && (s.address === null || s.address === "understand"), JSON.stringify(s));
  await page.evaluate(() => document.activeElement?.blur());
  await key(page, " ");
  expect(name, "Space moves nothing", (await state(page)).step === "understand");
  await key(page, "ArrowRight");
  s = await state(page);
  expect(name, "→ moves on, the address follows the step", s.step === "research" && s.address === "research", JSON.stringify(s));
  await key(page, "3");
  expect(name, "a chosen step shows", (await state(page)).step === "score");
  await key(page, "4");
  await page.waitForTimeout(600);
  s = await state(page);
  expect(name, "where the person acts: Your turn, the decision marked", s.waits && s.bar === "turn" && s.attention && s.act === "confirm", JSON.stringify(s));
  await page.waitForTimeout(1500);
  expect(name, "and waits there for the person", (await state(page)).step === "review");
  await page.click("#turn-primary");
  await settle(page);
  await page.waitForTimeout(1500);
  s = await state(page);
  expect(name, "after the review the page stays on its step and the bar offers Recommend", s.step === "review" && s.act === "next" && /Recommend/.test(s.primary || ""), JSON.stringify(s));
  await page.click("#turn-primary");
  await settle(page);
  s = await state(page);
  expect(name, "the bar's click opens Recommend, at the lever", s.step === "recommend" && s.waits && s.act === "approve", JSON.stringify(s));
  await page.click("#turn-primary");
  await settle(page);
  await page.waitForFunction(() => window.sovereignty.S.view.steps[4].turn?.act === "memo-approve", null, { timeout: 10000 }).catch(() => {});
  s = await state(page);
  expect(name, "after the lever the page holds on to the draft memo", s.step === "recommend" && s.waits && s.act === "memo-approve", JSON.stringify(s));
  await page.click("#turn-primary");
  await settle(page);
  s = await state(page);
  expect(name, `after the last decision the story ends on ${LABELS.en.replay}`, s.bar === "done" && s.act === "replay" && s.primary === LABELS.en.replay, JSON.stringify(s));
  await page.click("#turn-primary");
  await page.waitForFunction(() => window.sovereignty.S.view?.steps[3].waits === true && window.sovereignty.S.step === 0, null, { timeout: 10000 }).catch(() => {});
  s = await state(page);
  expect(name, `${LABELS.en.replay} opens step 1, its decisions open again`, s.step === "understand", JSON.stringify(s));
  await page.waitForTimeout(3000);
  expect(name, "and stays there", (await state(page)).step === "understand");
  expect(name, "no error", !errors.length, errors.join(" | "));
  await context.close();
  const link = await open("step=research", { guide: false });
  await link.page.waitForTimeout(1000);
  s = await state(link.page);
  expect(name, "a link to a step opens it", s.step === "research", JSON.stringify(s));
  await link.page.waitForTimeout(4600);
  s = await state(link.page);
  expect(name, "it stays; the next action draws the eye after a few seconds", s.step === "research" && s.attention, JSON.stringify(s));
  await link.context.close();
  done("still");
}

// ---- lang -------------------------------------------------------------------------------------------
if (wanted("lang")) {
  const name = "lang";
  const { context, page, errors } = await open("", { size: [1600, 900] });
  await page.evaluate(() => { window.__sameDocument = true; });
  await key(page, "4");
  await page.click("#turn-primary");
  await settle(page);
  await key(page, "5");
  await page.click('.lang-option[data-lang="de"]');
  await page.waitForFunction(() => document.documentElement.lang === "de");
  await page.waitForTimeout(400);
  const de = await page.evaluate(() => ({ same: window.__sameDocument === true, step: window.sovereignty.S.view.steps[window.sovereignty.S.step].id, reviewed: !!window.sovereignty.S.run.reviewed, text: [".vc-header", ".vc-screen__head", ".vc-screen__body", ".vc-turn", ".vc-screen__foot"].map((s) => document.querySelector(s).innerText).join("\n") }));
  expect(name, "EN | DE switches in place, without a reload", de.same);
  expect(name, "the step and the decisions stay", de.step === "recommend" && de.reviewed, JSON.stringify({ step: de.step, reviewed: de.reviewed }));
  const ENGLISH = [/\bYour turn\b/, /\bOverall score\b/, /\bWeakest critical link\b/, /\bUnderstand\b/, /\bResearch\b/, /\bRecommend\b/, /\bRun it live\b/, /\bHow it works\b/, /\bSession cost\b/, /\bBuilt by\b/, /\blayers\b/, /\bthe lever\b/, /\bApprove\b/, /\bSources\b/, /\bExhibit\b/, /\bmade\b/];
  const leftover = ENGLISH.filter((re) => re.test(de.text)).map((re) => re.source);
  expect(name, "every visible word is German after the switch", !leftover.length, leftover.join(", "));
  await page.click('.lang-option[data-lang="en"]');
  await page.waitForFunction(() => document.documentElement.lang === "en-GB");
  await page.waitForTimeout(400);
  const en = await page.evaluate(() => [".vc-header", ".vc-screen__head", ".vc-screen__body", ".vc-turn", ".vc-screen__foot"].map((s) => document.querySelector(s).innerText).join("\n"));
  const GERMAN = [/\bSie sind dran\b/, /\bGesamtwert\b/, /\bVerstehen\b/, /\bEmpfehlen\b/, /\bLive ausführen\b/, /\bEbenen\b/, /\bQuellen\b/, /\bErstellt von\b/, /\bAbbildung\b/];
  const back = GERMAN.filter((re) => re.test(en)).map((re) => re.source);
  expect(name, "and back to English, every word", !back.length, back.join(", "));
  // On step 1: the switch keeps the step, and the bar still offers the next one.
  await key(page, "1");
  await page.click('.lang-option[data-lang="de"]');
  await page.waitForFunction(() => document.documentElement.lang === "de");
  await page.waitForTimeout(300);
  const s = await state(page);
  expect(name, "a switch on step 1 keeps the step, the bar offering the next in German", s.step === "understand" && s.act === "next" && /^Weiter: Recherchieren/.test(s.primary || ""), JSON.stringify(s));
  expect(name, "no error", !errors.length, errors.join(" | "));
  await context.close();
  done("lang");
}

// ---- network ----------------------------------------------------------------------------------------
if (wanted("network")) {
  const name = "network";
  const { context, page, errors, requests } = await open("", { size: [1600, 900] });
  const ownLinks = [];
  const caseIds = await page.$$eval("#case-menu [data-case]", (els) => els.map((e) => e.dataset.case));
  for (const id of caseIds) {
    await page.evaluate((id) => window.sovereignty.openCase(window.SA_CATALOGUE.entries.find((e) => e.id === id), 0), id);
    await settle(page);
    for (let guard = 0; guard < 12; guard++) {
      ownLinks.push(...(await page.$$eval('a[href*="github.com/VictorPflueger/sovereigntyassessment" i]', (as) => as.map((a) => a.href))).map((h) => `${id}: ${h}`));
      // Open every quote list on the step, so a hidden link counts too.
      await page.$$eval(".src-toggle, .src-more", (bs) => bs.forEach((b) => b.click()));
      ownLinks.push(...(await page.$$eval('a[href*="github.com/VictorPflueger/sovereigntyassessment" i]', (as) => as.map((a) => a.href))).map((h) => `${id}: ${h}`));
      const st = await state(page);
      if (st.waits && st.act) { await page.click("#turn-primary"); await settle(page); continue; }
      const next = await page.evaluate(() => !!window.sovereignty.S.view.steps[window.sovereignty.S.step + 1]?.ready);
      if (!next) break;
      await page.evaluate(() => window.sovereignty.go(window.sovereignty.S.step + 1));
      await settle(page);
    }
  }
  expect(name, `no link to the prototype's own repository on any step of the ${caseIds.length} cases`, !ownLinks.length, [...new Set(ownLinks)].slice(0, 4).join(", "));
  const outside = requests.filter((u) => !u.startsWith(server.base) && !u.startsWith("data:"));
  expect(name, "nothing requested from another site, every case played", !outside.length, outside.slice(0, 5).join(", "));
  expect(name, "no error", !errors.length, errors.join(" | "));
  await context.close();
  done("network");
}

// ---- offline ----------------------------------------------------------------------------------------
if (wanted("offline")) {
  const name = "offline";
  const { context, page, errors, requests } = await open("", { size: [1280, 720], offlineAfterLoad: true });
  expect(name, "BundID is the case on the first screen", (await text(page, "#case-name")) === "BundID" && (await state(page)).step === "understand", await text(page, "#case-name"));
  const before = requests.length;
  await walk(page, async () => {});
  const s = await state(page);
  expect(name, "offline, it plays to its end from its pre-run", s.bar === "done" && (await page.evaluate(() => window.sovereignty.S.run.memo?.status)) === "approved", JSON.stringify(s));
  // The browser fetches the page's icon again when the address changes; that is the browser's, not the page's.
  const after = requests.slice(before).filter((u) => !u.endsWith("/favicon.svg"));
  expect(name, "offline, the page makes no request at all", !after.length, after.join(", "));
  expect(name, "no error", !errors.length, errors.join(" | "));
  await context.close();
  done("offline");
}

// ---- steps ------------------------------------------------------------------------------------------
if (wanted("steps")) {
  const name = "steps";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const steps = await page.evaluate(() => {
      const band = document.querySelector(".vc-header").getBoundingClientRect();
      return [...document.querySelectorAll("#steps .vc-step")].map((li) => ({ id: li.dataset.step, label: li.querySelector(".vc-step__label").textContent, person: li.dataset.person === "true", below: li.getBoundingClientRect().top >= band.top - 0.5 && li.getBoundingClientRect().bottom <= band.bottom + 0.5 }));
    });
    expect(name, `${lang}: five steps in the band`, steps.length === 5 && steps.every((s) => s.below) && steps.map((s) => s.label).join("|") === LABELS[lang].steps.join("|"), steps.map((s) => s.label).join("|"));
    expect(name, `${lang}: Your review and Recommend are the person's turns`, steps.map((s) => s.person).join() === "false,false,false,true,true");
    for (const [i, id] of ["understand", "research", "score", "review"].entries()) {
      await page.click(`#steps .vc-step[data-step="${id}"] .vc-step__button`);
      await settle(page);
      expect(name, `${lang}: a click shows step ${i + 1}, marked, the address naming it`, (await state(page)).step === id && (await page.getAttribute(`#steps .vc-step[data-step="${id}"] .vc-step__button`, "aria-current")) === "step" && new URL(page.url()).searchParams.get("step") === id);
    }
    expect(name, `${lang}: Recommend opens only after the review`, await page.isDisabled('#steps .vc-step[data-step="recommend"] .vc-step__button'));
    await page.click("#turn-primary");
    await settle(page);
    await key(page, "ArrowRight");
    expect(name, `${lang}: → moves on`, (await state(page)).step === "recommend");
    await key(page, "PageUp");
    expect(name, `${lang}: a clicker's PageUp moves back`, (await state(page)).step === "review");
    await key(page, "1");
    expect(name, `${lang}: the 1 key shows step 1`, (await state(page)).step === "understand");
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  const link = await open("step=score");
  expect(name, "?step=score opens Score", (await state(link.page)).step === "score");
  await link.context.close();
  done("steps");
}

// ---- names ------------------------------------------------------------------------------------------
if (wanted("names")) {
  const name = "names";
  // The catalogue's acronyms: what an entry's names write in capitals, or in brackets.
  const acronyms = new Set();
  // "ID" (Online ID) and "FIT" (FIT-Connect) are parts of names, not acronyms that stand for one.
  for (const e of win.SA_CATALOGUE.entries) for (const n of Object.values(e.names || {})) for (const m of String(n).matchAll(/\b([A-Z][A-Za-z]*[A-Z][A-Za-z]*)\b/g)) if (m[1].length <= 7 && !/^(BundID|App|EU|AI|KI|ID|FIT)$/.test(m[1])) acronyms.add(m[1]);
  const ACR = new RegExp(`\\b(${[...acronyms].join("|")})\\b`);
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1600, 900] });
    const seen = [];
    await walk(page, async (stage) => {
      await page.$$eval(".src-toggle, .src-more", (bs) => bs.forEach((b) => b.click()));
      seen.push([stage, await page.evaluate(() => [".vc-header", ".vc-screen__head", ".vc-screen__body", ".vc-turn"].map((s) => document.querySelector(s).innerText).join("\n"))]);
    });
    const ids = seen.filter(([, t]) => /(?<![\p{L}\p{N}-])B-\d{2}(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])L[1-3](?![\p{L}\p{N}])/u.test(t)).map(([s]) => s);
    expect(name, `${lang}: no block or lever id on any screen of the BundID talk track`, !ids.length, ids.join(", "));
    const acr = seen.map(([s, t]) => [s, (t.match(ACR) || [])[0]]).filter(([, m]) => m);
    expect(name, `${lang}: no catalogue acronym on any screen of the BundID talk track (${[...acronyms].join(", ")})`, !acr.length, acr.map(([s, m]) => `${s}: ${m}`).join(", "));
    await page.click("#case-button");
    const items = await page.$$eval("#case-menu [data-case]", (els) => els.map((e) => e.querySelector(".case-item-name, .vc-menu__label")?.textContent.trim() || e.textContent.trim()));
    expect(name, `${lang}: the case menu offers every catalogue entry by its name`, items.length === win.SA_CATALOGUE.entries.length && items.every((t) => t.split(/\s+/).length >= 2 || /^(BundID|openCode|ePayBL)/.test(t)) && !items.some((t) => /^[A-Z]{2,6}$/.test(t)), items.join(" | "));
    await page.keyboard.press("Escape");
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("names");
}

// ---- start ------------------------------------------------------------------------------------------
if (wanted("start")) {
  const name = "start";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const notice = lang === "en" ? "You are interacting with an AI system" : "Sie interagieren mit einem KI-System";
    const beside = await page.evaluate((n) => {
      const out = [];
      for (const b of document.querySelectorAll("[data-vc-live]")) {
        const scope = b.closest(".head-actions") || b.closest("dialog") || document.body;
        const tag = [...scope.querySelectorAll(".vc-tag--feature")].find((t) => t.textContent.includes(n));
        out.push({ id: b.id, ok: !!tag, near: tag ? Math.round(Math.hypot(tag.getBoundingClientRect().left - b.getBoundingClientRect().right, tag.getBoundingClientRect().top - b.getBoundingClientRect().top)) : null });
      }
      return out;
    }, notice);
    expect(name, `${lang}: "${notice}" beside every control that can start a live run`, beside.length >= 2 && beside.every((b) => b.ok), JSON.stringify(beside));
    await page.click("#start");
    await page.waitForSelector("#start-dialog[open]");
    await settle(page);
    const d = await page.evaluate(() => ({ focus: document.activeElement?.id, text: document.getElementById("live-text").textContent, sim: !!document.querySelector("#start-dialog .start-sim, #start-sim") }));
    expect(name, `${lang}: Run it live names the case and puts the focus in the key field; the replay is the page itself`, d.focus === "live-key" && /BundID/.test(d.text) && !d.sim, JSON.stringify(d));
    expect(name, `${lang}: the AI notice stands beside the live run's start button, in the dialog's footer`, await page.evaluate((n) => { const foot = document.querySelector("#start-dialog .vc-dialog__footer"); return !!foot?.querySelector("#live-start") && [...foot.querySelectorAll(".vc-tag--feature")].some((t) => t.textContent.includes(n)); }, notice));
    // Start waits for a key and the acknowledgement, which is unticked at every opening.
    const gate = async () => page.evaluate(() => document.getElementById("live-start").disabled);
    const closed = await gate();
    await page.fill("#live-key", "sk-ant-api03-0123456789abcdefghijklmnopqrstuvwxyz");
    const keyOnly = await gate();
    await page.check("#live-ack");
    const both = await gate();
    await page.uncheck("#live-ack");
    expect(name, `${lang}: Start waits for the key and the acknowledgement`, closed && keyOnly && !both, JSON.stringify([closed, keyOnly, both]));
    await page.fill("#live-key", "");
    await page.keyboard.press("Escape");
    await settle(page);
    const after = await page.evaluate(() => ({ open: document.getElementById("start-dialog").open, mode: window.sovereignty.S.mode, step: window.sovereignty.S.step, focus: document.activeElement?.id }));
    expect(name, `${lang}: closing it leaves the replay where it was, focus back on Run it live`, !after.open && after.mode === "simulation" && after.step === 0 && after.focus === "start", JSON.stringify(after));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("start");
}

// ---- keep -------------------------------------------------------------------------------------------
if (wanted("keep")) {
  const name = "keep";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1600, 900] });
    const L = LABELS[lang];
    expect(name, `${lang}: the strip says "${L.note}"`, (await text(page, ".intro-text")).includes(L.note));
    const foot = await text(page, ".vc-screen__foot");
    expect(name, `${lang}: the screen's foot says "${L.foot}", with no dash`, foot.includes(L.foot) && !/[–—]/.test(foot), foot);
    let quotes = 0;
    await walk(page, async (stage) => {
      await page.$$eval(".src-toggle, .src-more", (bs) => bs.forEach((b) => b.click()));
      const src = await page.$$eval("#stage-body .src", (els) => els.map((e) => ({ quote: !!e.querySelector("q")?.textContent.trim(), link: !!e.querySelector("a[href^='https://']") || !!e.querySelector(".src-title"), read: /read \d|gelesen am \d/.test(e.querySelector(".src-meta")?.textContent || "") })));
      quotes += src.length;
      const bad = src.filter((s) => !s.quote || !s.link || !s.read);
      expect(name, `${lang}, ${stage}: every source shown has its quote, its page and the date it was read`, !bad.length, JSON.stringify(bad.slice(0, 2)));
    });
    expect(name, `${lang}: the talk track shows sources (${quotes})`, quotes >= 20, quotes);
    const memo = await page.evaluate(() => ({ status: window.sovereignty.S.run.memo?.status, text: document.querySelector(".memo")?.innerText || "", outcome: document.querySelector("#stage-body .outcome")?.innerText || "" }));
    expect(name, `${lang}: the memo, approved, says so, and nothing is sent`, memo.status === "approved" && /Approved memo|Freigegebenes Memo/.test(memo.text) && /nothing leaves this page|Nichts verlässt diese Seite/i.test(memo.outcome) && /not sent|nicht versendet/.test(memo.text), JSON.stringify(memo).slice(0, 200));
    const log = await page.$$eval("#log-list li", (els) => els.map((e) => e.textContent.trim()));
    expect(name, `${lang}: the decision log holds every decision with its time, open at the end`, log.length >= 3 && log.every((l) => /^\S.*\b\d\d:\d\d:\d\d /.test(l)) && (await page.evaluate(() => document.getElementById("log").open)), log.join(" | "));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("keep");
}

// ---- cases ------------------------------------------------------------------------------------------
if (wanted("cases")) {
  const name = "cases";
  const { context, page, errors } = await open("", { size: [1280, 720] });
  await page.click("#case-button");
  const ids = await page.$$eval("#case-menu [data-case]", (els) => els.map((e) => e.dataset.case));
  await page.keyboard.press("Escape");
  expect(name, "eighteen cases in the menu", ids.length === 18, ids.length);
  for (const id of ids) {
    const before = await page.evaluate(() => window.sovereignty.S.runId);
    await page.click("#case-button");
    await page.click(`#case-menu [data-case="${id}"]`);
    await page.waitForFunction(([x, b]) => window.sovereignty.S.runId !== b && window.sovereignty.S.run?.entryId === x && !window.sovereignty.S.replaying, [id, before], { timeout: 15000 });
    await settle(page);
    expect(name, `${id}: the menu opens it at step 1`, (await state(page)).step === "understand");
    let guard = 0;
    for (; guard < 12; guard++) {
      const st = await state(page);
      if (st.waits && st.act) { await page.click("#turn-primary"); await settle(page); continue; }
      const next = await page.evaluate(() => !!window.sovereignty.S.view.steps[window.sovereignty.S.step + 1]?.ready);
      if (!next) break;
      await key(page, "ArrowRight");
    }
    const end = await state(page);
    expect(name, `${id}: it plays to its end`, end.bar === "done", JSON.stringify(end));
    const tile = nb(await page.locator("#kpi-score .vc-stat__value").innerText());
    expect(name, `${id}: the score tile is a figure on its layers, or says it is not scored`, / of 6 layers$/.test(tile) || /^Not scored$/.test(tile), tile);
  }
  expect(name, "no error", !errors.length, errors.join(" | "));
  await context.close();
  done("cases");
}

// ---- 2.1.0: every case's figures, computed here from the gated blocks of its pre-run -----------------------------
// The answers to the review (SA-01 to SA-07) are read off the page and compared with these.
const { links, layerSum } = await mod("js/chain.js");
const { digest } = await mod("js/run.js");
const { fmtDateShort } = await mod("js/format.js");
const ENG = {};
for (const def of Object.values(win.SA_RUNS)) {
  ENG[def.entry_id] = {};
  for (const lang of ["en", "de"]) {
    const kept = await playCase(def, lang, { choice: "keep" });
    const run = digest(kept.events);
    const notService = run.notService;
    const gated = kept.blocks.map((b) => ({ id: b.id, ...gateBlock(b, b.evidence, {}).effective }));
    const result = !notService && gated.length ? score(gated) : null;
    ENG[def.entry_id][lang] = {
      result, notService, names: Object.fromEntries(kept.blocks.map((b) => [b.id, nb(b.name)])), links: result ? links(result) : null,
      // 2.2.0: the tiles name blocks by their short names (V10); the weakest essential block and the checked base.
      shorts: Object.fromEntries(kept.blocks.map((b) => [b.id, nb(b.short || b.name)])),
      tile: result ? essentialTile(result) : null, base: result ? exclusiveBase(result) : null,
      // The layers the agent recorded as not applying, which the page's result carries (cold read, 2.2.0).
      na: LAYERS.filter((l) => run.score?.result?.layers?.[l]?.status === "not_applicable").length
    };
  }
}
const { t: tr } = await mod("js/i18n/index.js");
const t2 = (key, lang) => tr(key, null, lang);
const CSS_ESC = (v) => String(v).replace(/["\\]/g, "\\$&");
const ENTRIES = win.SA_CATALOGUE.entries.filter((e) => win.SA_RUNS[e.id]);
const ASSESSED = ENTRIES.filter((e) => ENG[e.id].en.result && ENG[e.id].en.result.overall !== null).map((e) => e.id);
const ENDED = ENTRIES.filter((e) => ENG[e.id].en.notService).map((e) => e.id);
const SELF = ENTRIES.filter((e) => e.category === "self_assessment").map((e) => e.id);
const scoredOf = (r) => LAYERS.filter((l) => r.layers[l].score !== null).length;
const W = {
  en: {
    level: (n) => `Level ${n}`, all: (n) => `All at level ${n}`, prov: " provisional", of: (n) => `on ${n} of 6 layers`,
    unscored: "Essential, no level:", noWeak: /^(No weak block|No other block is lower)/,
    mark: { weakest: "lowest essential block", self: "essential, weakest block", lowest: "weakest block", lower: (n) => `also below level ${n}`, unknown: "no level: maker and operator not determined", prov: { maker: "provisional: maker not determined", operator: "provisional: operator not determined" } },
    crit: { critical: "essential", important: "important", supporting: "supporting" }, label: "Starting points for research, not a product recommendation", points: "Level 4 is 100 points",
    noneLower: "none lower", live: "for a live run", would: "A live run would cost", replay: "this replay: €0", simFree: "the simulation costs nothing", state: "the six layers are the Deutschland-Stack's", viewed: "viewed in this session",
    checked: (c, n) => `of ${n} essential blocks; ${c} checked`, notCheckable: (n) => `${n} not checkable: operator not determined`
  },
  de: {
    level: (n) => `Stufe ${n}`, all: (n) => `Alle auf Stufe ${n}`, prov: " vorläufig", of: (n) => `auf ${n} von 6 Ebenen`,
    unscored: "Unverzichtbar, ohne Stufe:", noWeak: /^(Kein schwacher Baustein|Kein anderer Baustein liegt tiefer)/,
    mark: { weakest: "niedrigster unverzichtbarer Baustein", self: "unverzichtbar, schwächster Baustein", lowest: "schwächster Baustein", lower: (n) => `ebenfalls unter Stufe ${n}`, unknown: "keine Stufe: Hersteller und Betreiber nicht ermittelt", prov: { maker: "vorläufig: Hersteller nicht ermittelt", operator: "vorläufig: Betreiber nicht ermittelt" } },
    crit: { critical: "unverzichtbar", important: "wichtig", supporting: "unterstützend" }, label: "Ansatzpunkte für die Recherche, keine Produktempfehlung", points: "Stufe 4 sind 100 Punkte",
    noneLower: "keiner niedriger", live: "im Live-Lauf", would: "Ein Live-Lauf kostet", replay: "diese Wiedergabe: 0 €", simFree: "die Simulation kostet nichts", state: "die sechs Ebenen sind die des Deutschland-Stacks", viewed: "in dieser Sitzung angesehen",
    checked: (c, n) => `von ${n} unverzichtbaren Bausteinen; ${c} geprüft`, notCheckable: (n) => `${n} nicht prüfbar: Betreiber nicht ermittelt`
  }
};
/** Opens a case at a step; from Your review on, the findings confirmed as a person would. */
async function caseAt(page, id, step) {
  await page.evaluate(async ([id, step]) => {
    const s = window.sovereignty;
    await s.openCase(window.SA_CATALOGUE.entries.find((e) => e.id === id), 0);
    if (step >= 3 && s.S.run.review && !s.S.run.reviewed) { s.act("confirm"); await new Promise((r) => setTimeout(r, 80)); }
    s.go(Math.min(step, s.S.view.steps.findLastIndex((st) => st.ready)));
  }, [id, step]);
  await settle(page);
}
/** The weakest essential block's tile, the exclusive tile and the score step's cells, as the page shows them (2.2.0). */
const readChain = (page) => page.evaluate(() => {
  // The text as code writes it: the short forms' long forms, written out after first use (js/glossary.js), set aside.
  const t = (el) => {
    if (!el) return "";
    const sf = [...el.querySelectorAll(".sf")].filter((x) => !x.hidden);
    sf.forEach((x) => { x.hidden = true; });
    const text = el.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim();
    sf.forEach((x) => { x.hidden = false; });
    return text;
  };
  const lvls = (el) => [...el.querySelectorAll(".lvl")].map((x) => ({ level: x.dataset.level, provisional: x.dataset.provisional === "true" }));
  const tile = (id) => {
    const k = document.getElementById(id);
    return {
      value: t(k.querySelector(".vc-stat__value")), note: t(k.querySelector(".kpi-note")), noteKeys: [...k.querySelectorAll(".kpi-note [data-makeup]")].map((x) => x.dataset.makeup),
      also: [...k.querySelectorAll(".kpi-also-line")].map((l) => ({ kind: l.dataset.kind, text: t(l), lvls: lvls(l), keys: [...l.querySelectorAll("[data-makeup]")].map((x) => x.dataset.makeup), visible: l.getBoundingClientRect().height > 0 })),
      cut: [...k.querySelectorAll(".vc-stat__value, .kpi-note, .kpi-also-line")].some((el) => el.scrollWidth > el.clientWidth + 1 || getComputedStyle(el).textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth)
    };
  };
  return {
    ...tile("kpi-weakest"), exclusive: tile("kpi-exclusive"),
    cells: [...document.querySelectorAll("#stage-body .cell")].map((c) => ({ id: c.dataset.block, marks: (c.dataset.marks || "").split(" ").filter(Boolean), name: t(c.querySelector(".cell-name")), crit: c.querySelector(".cell-crit")?.textContent.replace(/\s+/g, " ").trim() || "", flags: [...c.querySelectorAll(".cell-flag")].map(t), level: c.querySelector(".lvl")?.dataset.level, provisional: c.querySelector(".lvl")?.dataset.provisional === "true" }))
  };
});
/** The text of the open make-up. */
// The make-up as it reads, without the glosses js/glossary.js adds to names (2.2.0).
const makeupText = (page) => page.evaluate(() => { const p = document.getElementById("makeup"); if (!p.matches(":popover-open")) return null; const c = p.cloneNode(true); for (const s of c.querySelectorAll(".sf")) s.remove(); c.removeAttribute("popover"); c.removeAttribute("id"); c.style.cssText = "position:fixed;left:-9999px;top:0;display:block"; document.body.append(c); const x = c.innerText; c.remove(); return x.replace(/[  ]/g, " ").replace(/\s+/g, " ").trim(); });

// ---- weak-links -------------------------------------------------------------------------------------------------
// 2.2.0: the tile shows the weakest essential block (SA-12), provisional where a missing side sets its level
// (SA-11), the lower blocks that are not essential and the essential blocks without a level; Score marks the same.
const missingOf = (b) => {
  const maker = (b.tech_class || "UNKNOWN") === "UNKNOWN", operator = (b.operator_class || "UNKNOWN") === "UNKNOWN";
  return maker && operator ? "both" : maker ? "maker" : operator ? "operator" : null;
};
const tp = (key, params, lang) => nb(tr(key, params, lang));
const { tn: trn } = await mod("js/i18n/index.js");
/** A layer count as All services and Compare write it, with the layers that do not apply (cold read, 2.2.0). */
const ofWords = (E, lang) => W[lang].of(scoredOf(E.result)) + (E.na ? `; ${nb(trn("p.ov.na", E.na, { n: E.na }, lang))}` : "");
/** The tile's lead (V1's alternative, 2.2.0): the lowest blocks outside the essential set that share the first one's
 *  provisional mark and side; none where no block lies lower than the essential set. */
/** Exclusive non-EU control as All services and Compare word it: the share and what it counts, then the base. */
// Where no checked block is run from outside the EU and some can't be checked, the base is the checked ones (2.2.0).
const exclusiveWords = (ex, X, lang) => {
  const pct = `${Math.round(ex * 100)} %`, nc = X.notCheckable.length;
  if (!X.hits.length && nc) return tp(X.checked.length ? "p.ov.exclusive.part" : "p.ov.exclusive.noneCheckable", { pct, checked: X.checked.length, nc }, lang);
  return [tp(X.hits.length ? "p.ov.exclusive" : "p.ov.exclusive.none", { pct, hits: X.hits.length, n: X.essential }, lang),
    nc ? tp("p.ov.exclusive.nc", { nc, n: X.essential }, lang) : X.checked.length === X.essential ? tp("p.ov.exclusive.all", null, lang) : ""].filter(Boolean).join("; ");
};
const leadOf = (T, blocks) => {
  if (!T.lower.length) return [];
  const min = Math.min(...T.lower.map((x) => x.level));
  const first = T.lower.find((x) => x.level === min);
  const side = (x) => (x.provisional ? missingOf(blocks.find((b) => b.id === x.id)) : null);
  return T.lower.filter((x) => x.level === min && x.provisional === first.provisional && side(x) === side(first));
};
if (wanted("weak-links")) {
  const name = "weak-links";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const w = W[lang];
    for (const id of ASSESSED) {
      await caseAt(page, id, 2);
      const E = ENG[id][lang];
      const T = E.tile;
      const blocks = E.result.blocks;
      const c = await readChain(page);
      const where = `${lang} ${id}`;
      const also = JSON.stringify(c.also.map((a) => [a.kind, a.text]));
      const cell = (bid) => c.cells.find((x) => x.id === bid);
      // V1's alternative (2.2.0): the tile leads with the weakest block of all; where that block is not essential,
      // the essential set stands in its second line and the other lower blocks in the third.
      const lead = leadOf(T, blocks);
      if (lead.length) {
        const L = lead[0];
        const side = L.provisional ? tp(`p.side.${missingOf(blocks.find((b) => b.id === L.id))}`, null, lang) : null;
        // Its criticality in Score's word, after its name ("not essential" beside "important" read as two names for one
        // thing, cold read 2.2.0).
        const crits = [...new Set(lead.map((x) => w.crit[blocks.find((b) => b.id === x.id).criticality]))];
        expect(name, `${where}: the tile leads with the lowest block of all, at its level, with its criticality${side ? ", and the side not determined" : ""}`, c.value === w.level(L.level) + (L.provisional ? w.prov : "") && (lead.length > 3 ? c.note.startsWith(String(lead.length)) : c.noteKeys.join() === lead.map((x) => `block:${x.id}`).join()) && crits.every((k) => c.note.includes(`, ${k}`)) && !crits.includes(w.crit.critical) && (!side || c.note.endsWith(side)), `${c.value} / ${c.note}`);
        const ess = c.also.find((a) => a.kind === "essential");
        const even = T.covered.length === T.essential && T.essential > 1;
        // The essential set's level in words, provisional with the side not determined where it is (2.2.0: a hexagon
        // in the line read as a count, cold read).
        const essSides = [...new Set(T.covered.map((x) => blocks.find((b) => b.id === x)).filter((b) => b.partly_unknown).map(missingOf))].map((m) => tp(`p.side.${m}`, null, lang)).join("; ");
        expect(name, `${where}: the essential set stands in the tile's second line, its level in words`, !!ess && ess.visible && c.also.indexOf(ess) === 0 && !ess.lvls.length
          && (even ? ess.text.startsWith(tp("p.kpi.ess.label", null, lang)) && ess.text.includes(tp(T.essential === 2 ? "p.kpi.ess.both" : "p.kpi.ess.all", { n: T.essential, level: T.level }, lang)) && (!T.provisional || ess.text.endsWith(`${w.prov}, ${essSides}`))
            : ess.text.startsWith(tp("p.kpi.ess.weakest", null, lang)) && (T.covered.length > 3 || ess.keys.join() === T.covered.map((x) => `block:${x}`).join()) && ess.text.endsWith(tp(T.provisional ? "p.kpi.item.prov" : "p.kpi.item", { level: T.level, side: essSides }, lang))), JSON.stringify(ess));
        for (const x of lead) expect(name, `${where}: Score marks ${x.id} as the weakest block`, cell(x.id)?.marks.includes("lower") && cell(x.id)?.flags.includes(w.mark.lowest), JSON.stringify(cell(x.id)));
      } else if (T.level !== null) {
        expect(name, `${where}: the tile's level is the lowest essential level, provisional where every block at it is`, c.value === ((T.covered.length === T.essential && T.essential > 1) ? w.all(T.level) + (T.provisional ? w.prov : "") : w.level(T.level) + (T.provisional ? w.prov : "")), c.value);
        if (T.covered.length === 1) {
          const b = blocks.find((x) => x.id === T.covered[0]);
          const side = b.partly_unknown ? tp(`p.side.${missingOf(b)}`, null, lang) : null;
          expect(name, `${where}: the tile names its one block by its short name${side ? ", and the side not determined" : ""}`, c.note.startsWith(E.shorts[b.id]) && c.noteKeys.join() === `block:${b.id}` && (!side || c.note.endsWith(side)), c.note);
        } else if (T.covered.length === T.essential) {
          expect(name, `${where}: the tile says every essential block is at that level`, c.note.startsWith(tp(T.essential === 2 ? "p.kpi.weakest.both" : "p.kpi.weakest.all", { n: T.essential, level: T.level }, lang)) && (T.provisional || !c.note.includes(" · ")), c.note);
        } else {
          const sides = [...new Set(T.covered.map((x) => blocks.find((b) => b.id === x)).filter((b) => b.partly_unknown).map(missingOf))].map((m) => tp(`p.side.${m}`, null, lang));
          // Two or three by name, more by their count (2.2.0).
          const named = T.covered.length <= 3 ? T.covered.every((x) => c.note.includes(E.shorts[x])) : c.note.startsWith(String(T.covered.length));
          expect(name, `${where}: the tile names the ${T.covered.length} essential blocks at that level${sides.length ? ", and the side not determined" : ""}`, named && (!sides.length || c.note.endsWith(sides.join("; "))), c.note);
        }
      }
      if (T.level !== null) {
        // Where the tile covers every essential block, the mark says so in the tile's words (cold read, 2.2.0).
        // Where no block lies lower, the tile leads with the essential block itself, and Score says so (2.2.0).
        const mark = T.covered.length === T.essential && T.essential > 1 ? tp(T.essential === 2 ? "p.flag.weakest.both" : "p.flag.weakest.all", { n: T.essential, level: T.level }, lang) : lead.length ? w.mark.weakest : w.mark.self;
        for (const x of T.covered) expect(name, `${where}: Score marks ${x} as the tile does`, cell(x)?.marks.includes("weakest") && cell(x)?.flags.includes(mark), JSON.stringify(cell(x)));
      }
      // The blocks lower than the essential set that do not lead, after "Also below level n, not essential:".
      const rest = T.lower.filter((x) => !lead.some((y) => y.id === x.id));
      const lower = c.also.find((a) => a.kind === "lower");
      if (rest.length) {
        expect(name, `${where}: the tile lists the other lower blocks that are not essential, lowest first, with their level`, !!lower && lower.visible && lower.text.startsWith(tp("p.kpi.alsoBelow", { level: T.level }, lang)) && lower.keys.join() === rest.map((x) => `block:${x.id}`).join(), JSON.stringify(lower));
        // Each level the line names in words, provisional with its side where its blocks are; no hexagon (2.2.0).
        const items = [...new Map(rest.map((x) => { const m = x.provisional ? missingOf(blocks.find((b) => b.id === x.id)) : ""; return [`${x.level}${m}`, tp(x.provisional ? "p.kpi.item.prov" : "p.kpi.item", { level: x.level, side: m ? tp(`p.side.${m}`, null, lang) : "" }, lang)]; })).values()];
        expect(name, `${where}: each level on that line is said in words, provisional where its blocks are`, !!lower && !lower.lvls.length && items.every((x) => lower.text.includes(x)), JSON.stringify({ text: lower?.text, items }));
        for (const x of rest) expect(name, `${where}: Score marks ${x.id} as also below the essential blocks' level`, cell(x.id)?.marks.includes("lower") && cell(x.id)?.flags.includes(w.mark.lower(T.level)), JSON.stringify(cell(x.id)));
      } else expect(name, `${where}: no lower line where no other block is lower`, !lower, also);
      const unscored = c.also.find((a) => a.kind === "unknown");
      if (T.unscored.length) {
        expect(name, `${where}: the tile names the essential blocks without a level`, !!unscored && unscored.text.startsWith(w.unscored) && unscored.keys.join() === T.unscored.map((x) => `block:${x}`).join(), JSON.stringify(unscored));
        for (const x of T.unscored) expect(name, `${where}: Score says ${x} has no level, maker and operator not determined`, cell(x)?.marks.includes("unknown") && cell(x)?.flags.includes(w.mark.unknown), JSON.stringify(cell(x)));
      }
      if (T.noWeak && T.level !== null) expect(name, `${where}: nothing lower and nothing without a level, said in words`, c.also.length === 1 && w.noWeak.test(c.also[0].text), also);
      // SA-11: every provisional block reads provisional with its side, and no evidenced block does.
      for (const b of blocks) {
        const x = cell(b.id);
        const m = missingOf(b);
        if (b.partly_unknown) expect(name, `${where}: ${b.id} reads provisional, ${m} not determined`, x?.marks.includes("provisional") && x?.flags.includes(w.mark.prov[m]) && x?.provisional, JSON.stringify(x));
        else expect(name, `${where}: ${b.id} is evidenced or has no level, so nothing reads provisional`, !x?.marks.includes("provisional") && !x?.provisional && !x?.flags.some((f) => f.startsWith(w.mark.prov.maker.split(":")[0])), JSON.stringify(x));
        expect(name, `${where}: ${b.id} stands at the engine's level`, x?.level === (b.unscored || b.level === null || b.level === undefined ? "gap" : String(b.level)), JSON.stringify(x));
      }
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("weak-links");
}

// ---- fit-connect-agree ----------------------------------------------------------------------------------------
// SA-12 on FIT-Connect: all five essential blocks at 4 on the tile, the lower blocks named with their levels and
// "not essential", Score marking the five with the tile's mark, the access row saying why it scores 0, no ellipsis.
if (wanted("fit-connect-agree")) {
  const name = "fit-connect-agree";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}&case=fit-connect`, { size: [1280, 720] });
    const w = W[lang];
    const E = ENG["fit-connect"][lang];
    const T = E.tile;
    const maven = T.lower.find((x) => /Maven Central/.test(E.names[x.id]));
    const auth = T.lower.find((x) => /(Authentication server|Authentifizierungsserver)/.test(E.names[x.id]));
    expect(name, `${lang}: FIT-Connect's five essential blocks are all at 4, Maven Central lower at 0 and the authentication server at 2 provisional, maker not determined`, T.level === 4 && T.essential === 5 && T.covered.length === 5 && maven?.level === 0 && !maven.provisional && auth?.level === 2 && auth.provisional && auth.missing === "maker", JSON.stringify(T));
    for (const step of [2, 3, 4]) {
      await caseAt(page, "fit-connect", step);
      const c = await readChain(page);
      const lower = c.also.find((a) => a.kind === "lower");
      const item = (x) => tp(x.provisional ? "p.kpi.item.prov" : "p.kpi.item", { crit: w.crit[x.criticality], level: x.level, side: x.provisional ? tp(`p.side.${x.missing}`, null, lang) : "" }, lang);
      const ess = c.also.find((a) => a.kind === "essential");
      // V1's alternative (2.2.0): the weakest block of all leads, Maven Central at 0, important; the five essential
      // blocks at 4 follow; then the authentication server and the PKI at 2 provisional.
      expect(name, `${lang}, step ${step + 1}: the tile leads with Maven Central at 0, important`, c.value === w.level(0) && c.note === `${E.shorts[maven.id]}, ${w.crit.important}` && c.noteKeys.join() === `block:${maven.id}`, `${c.value} / ${c.note}`);
      expect(name, `${lang}, step ${step + 1}: its second line says all five essential blocks are at 4`, !!ess && ess.visible && !ess.lvls.length && ess.text === `${tp("p.kpi.ess.label", null, lang)} ${tp("p.kpi.ess.all", { n: 5, level: 4 }, lang)}`.replace(/\s+/g, " "), ess?.text);
      expect(name, `${lang}, step ${step + 1}: and its third names the other lower blocks, not essential, with their level: the authentication server and the PKI at 2 provisional`, !!lower && lower.visible && lower.text.startsWith(tp("p.kpi.alsoBelow", { level: 4 }, lang)) && !lower.text.includes(E.shorts[maven.id]) && lower.text.includes(E.shorts[auth.id]) && lower.text.includes(item(auth)), lower?.text);
      expect(name, `${lang}, step ${step + 1}: the tile fits, no ellipsis`, !c.cut, JSON.stringify(c));
      if (step === 2) {
        const mark = tp("p.flag.weakest.all", { n: 5, level: 4 }, lang);
        expect(name, `${lang}: Score marks the five essential blocks with the tile's mark`, T.covered.every((x) => c.cells.find((y) => y.id === x)?.flags.includes(mark)) && c.cells.filter((y) => y.flags.includes(mark)).length === 5, JSON.stringify(c.cells));
        const why = await page.$eval('#stage-body [data-layer="access"] .layer-why', (el) => el.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim()).catch(() => null);
        expect(name, `${lang}: the access row says its 0 comes from one important block, not an essential one`, why === tp("p.layer.why.important.one", { level: 0, prov: "" }, lang), why);
      }
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("fit-connect-agree");
}

// ---- criticality ----------------------------------------------------------------------------------------------
// 2.2.0: essential, important, supporting in words on every block of Score; their meaning once, in the story (V9).
if (wanted("criticality")) {
  const name = "criticality";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const w = W[lang];
    for (const id of ASSESSED) {
      await caseAt(page, id, 2);
      const E = ENG[id][lang];
      const c = await readChain(page);
      const wrong = E.result.blocks.filter((b) => c.cells.find((x) => x.id === b.id)?.crit !== w.crit[b.criticality]).map((b) => b.id);
      expect(name, `${lang} ${id}: every block says its criticality in words`, c.cells.length === E.result.blocks.length && !wrong.length, wrong.join(", "));
    }
    await caseAt(page, "bundid", 2);
    const key = await page.evaluate(() => ({ story: [...document.querySelectorAll("#story .key-crit")].map((k) => k.innerText.replace(/\s+/g, " ")), elsewhere: document.querySelectorAll("#stage-body .key-crit, .kpis .key-crit").length }));
    const terms = Object.values(w.crit);
    expect(name, `${lang}: the story says once what essential, important and supporting mean, and nothing else does`, key.story.length === 1 && terms.every((x) => key.story[0].toLowerCase().includes(x)) && key.elsewhere === 0, JSON.stringify(key));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("criticality");
}

// ---- makeup ---------------------------------------------------------------------------------------------------
if (wanted("makeup")) {
  const name = "makeup";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ["bundid", "fit-connect"]) {
      await caseAt(page, id, 2);
      const E = ENG[id][lang];
      for (const l of LAYERS) {
        const s = layerSum(E.result, l);
        if (s.value === null) continue;
        await page.click(`[data-makeup="layer:${l}"]`);
        const m = await makeupText(page);
        const expr = `(${s.terms.map((x) => `${x.level} × ${x.weight}`).join(" + ")}) ÷ ${s.weights} × 25 = ${exactStr(s.value, lang)}`;
        expect(name, `${lang} ${id} ${l}: the layer's make-up reads ${expr} and names each block`, !!m && m.includes(expr) && s.terms.every((x) => m.includes(E.names[x.id])) && Math.abs(s.value - E.result.layers[l].score) < 1e-9, m);
        await page.keyboard.press("Escape");
      }
    }
    const acc = ENG.bundid[lang].result.layers.access.score;
    expect(name, `${lang}: BundID's access layer reads 60`, Math.round(acc) === 60, acc);
    expect(name, `${lang}: FIT-Connect's access layer reads 0 on its one block`, ENG["fit-connect"][lang].result.layers.access.score === 0 && layerSum(ENG["fit-connect"][lang].result, "access").terms.length === 1);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("makeup");
}

// ---- makeup-keys ----------------------------------------------------------------------------------------------
if (wanted("makeup-keys")) {
  const name = "makeup-keys";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    await caseAt(page, "bundid", 2);
    const keys = await page.$$eval("#stage-body [data-makeup^='block:'], .kpis [data-makeup]", (els) => els.map((e) => e.dataset.makeup));
    const E = ENG.bundid[lang];
    expect(name, `${lang}: every block on the step and the blocks the tile names open a make-up`, keys.filter((k) => k.startsWith("block:")).length >= E.result.blocks.length + 1, keys.join(", "));
    const sel = (k, i) => `:is(#stage-body, .kpis) [data-makeup="${k}"] >> nth=${i}`;
    const seen = {};
    for (const [i, k] of keys.entries()) {
      const nth = keys.slice(0, i).filter((x) => x === k).length;
      const loc = page.locator(`[data-makeup="${k}"]`).nth(nth);
      await loc.click();
      const byClick = await makeupText(page);
      const expanded = await loc.getAttribute("aria-expanded");
      await page.keyboard.press("Escape");
      await settle(page);
      const closed = (await makeupText(page)) === null;
      const back = await loc.evaluate((el) => document.activeElement === el);
      await loc.focus();
      await page.keyboard.press("Enter");
      const byKey = await makeupText(page);
      await page.keyboard.press("Escape");
      await settle(page);
      const back2 = await loc.evaluate((el) => document.activeElement === el);
      const b = E.result.blocks.find((x) => `block:${x.id}` === k);
      seen[k] = true;
      expect(name, `${lang} ${k}: a click opens its make-up, which names it and its two sides`, !!byClick && byClick.includes(E.names[b.id]) && expanded === "true", byClick);
      expect(name, `${lang} ${k}: Esc closes it and the focus goes back`, closed && back);
      expect(name, `${lang} ${k}: Enter opens the same make-up, no hover needed, and Esc returns the focus`, byKey === byClick && back2, `${byKey} // ${byClick}`);
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("makeup-keys");
}

// ---- overall-makeup -------------------------------------------------------------------------------------------
if (wanted("overall-makeup")) {
  const name = "overall-makeup";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ["bundid", "fit-connect"]) {
      await caseAt(page, id, 2);
      const r = ENG[id][lang].result;
      const scored = LAYERS.filter((l) => r.layers[l].score !== null);
      const sum = await text(page, ".sum-line");
      expect(name, `${lang} ${id}: the overall score explains itself in one line`, sum.startsWith(`${Math.round(r.overall)} `) && sum.includes(String(scored.length)) && (await page.$$eval("#story .sum-line", (e) => e.length)) === 1, sum);
      await page.click("#story [data-makeup='overall']");
      const m = await makeupText(page);
      const expr = `(${scored.map((l) => Math.round(r.layers[l].score)).join(" + ")}) ÷ ${scored.length} = ${exactStr(r.overall, lang)}`;
      expect(name, `${lang} ${id}: one click opens its arithmetic, ${expr}`, !!m && m.includes(expr), m);
      await page.keyboard.press("Escape");
      const points = await text(page, "#story-extra .key-points");
      expect(name, `${lang} ${id}: the story says once in words how levels become points`, points.startsWith(W[lang].points) && (await page.$$eval(".key-points", (e) => e.length)) === 1, points);
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("overall-makeup");
}

// ---- alternatives ---------------------------------------------------------------------------------------------
if (wanted("alternatives")) {
  const name = "alternatives";
  // 2.2.0 (SA-15): starting points stand only under weak blocks whose level the evidence sets; FIT-Connect's
  // authentication server is provisional, so its open question stands on the stage and it has none.
  const want = { bundid: [(n) => /App Store/.test(n)], "fit-connect": [(n) => /Maven Central/.test(n)] };
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const collator = new Intl.Collator(lang === "de" ? "de-DE" : "en-GB", { sensitivity: "base" });
    for (const id of ["bundid", "fit-connect"]) {
      await caseAt(page, id, 4);
      const v = await page.evaluate(() => {
        const t = (el) => { if (!el) return ""; let x = el.innerText; for (const g of el.querySelectorAll(".sf")) x = x.replace(g.innerText, " "); return x.replace(/[  ]/g, " ").replace(/\s+/g, " ").replace(/ ([,.;)])/g, "$1").trim(); };
        const alts = document.querySelector("#story .alts");
        return {
          inStory: !!alts, title: t(alts?.querySelector(".alts-title")),
          blocks: [...(alts?.querySelectorAll(".alt-block") || [])].map((b) => ({ id: b.dataset.block, head: t(b.querySelector(".alt-head")), names: [...b.querySelectorAll(".alt-open")].map(t), keys: [...b.querySelectorAll(".alt-open")].map((x) => x.dataset.makeup), none: t(b.querySelector(".alt-none")) })),
          comp: [...document.querySelectorAll(".comp-item:not(.comp-head)")].map((i) => ({ id: i.dataset.case, current: i.classList.contains("comp-item--current"), score: t(i.querySelector(".comp-score strong")) })),
          head: document.querySelectorAll(".comp-item.comp-head").length
        };
      });
      const E = ENG[id][lang];
      expect(name, `${lang} ${id}: the starting points stand in the story, labelled as research and not a recommendation`, v.inStory && v.title === tp("p.alt.label", null, lang), v.title);
      for (const test of want[id]) {
        const b = v.blocks.find((x) => test(E.names[x.id] || ""));
        expect(name, `${lang} ${id}: ${b ? E.names[b.id] : "the block"} has a starting point`, !!b && b.names.length >= 1, JSON.stringify(v.blocks.map((x) => [E.names[x.id], x.names])));
      }
      const prov = v.blocks.filter((b) => E.result.blocks.find((x) => x.id === b.id)?.partly_unknown);
      expect(name, `${lang} ${id}: no starting points under a provisional block`, !prov.length, JSON.stringify(prov.map((b) => b.id)));
      for (const b of v.blocks) {
        expect(name, `${lang} ${id} ${b.id}: the list is alphabetical`, b.names.every((n, i) => i === 0 || collator.compare(b.names[i - 1], n) <= 0), b.names.join(", "));
        for (const k of b.keys) {
          await page.click(`[data-makeup="${CSS_ESC(k)}"]`);
          const src = await page.evaluate(() => { const p = document.getElementById("makeup"); const s = p.querySelector(".src"); return { quote: !!s?.querySelector("q")?.textContent.trim(), link: !!s?.querySelector("a[href^='https://']"), read: /read \d|gelesen am \d/.test(s?.querySelector(".src-meta")?.textContent || ""), label: p.innerText.includes(p.querySelector(".mk-rule.muted")?.textContent || "\u0000") }; });
          expect(name, `${lang} ${id} ${k}: one click shows its source: a quote, its page and the date read`, src.quote && src.link && src.read, JSON.stringify(src));
          await page.keyboard.press("Escape");
        }
      }
      if (id === "bundid") {
        const others = v.comp.filter((x) => !x.current);
        expect(name, `${lang}: BundID shows at least two comparable services`, others.length >= 2, JSON.stringify(v.comp));
        for (const x of others) expect(name, `${lang}: ${x.id}'s score is the engine's`, x.score === String(Math.round(ENG[x.id][lang].result.overall)), `${x.score} vs ${ENG[x.id][lang].result.overall}`);
        expect(name, `${lang}: comparable services go best first, under one header row`, v.head === 1 && v.comp.every((x, i) => i === 0 || Number(v.comp[i - 1].score) >= Number(x.score)), JSON.stringify(v.comp));
      }
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("alternatives");
}

// ---- overview -------------------------------------------------------------------------------------------------
if (wanted("overview")) {
  const name = "overview";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    await page.click("#overview-open");
    await page.waitForSelector("#overview[open]");
    const rows = await page.evaluate(() => {
      const t = (el) => { if (!el) return ""; let x = el.innerText; for (const g of el.querySelectorAll(".sf")) x = x.replace(g.innerText, " "); return x.replace(/[  ]/g, " ").replace(/\s+/g, " ").replace(/ ([,.;)])/g, "$1").trim(); };
      return [...document.querySelectorAll("#overview-body tbody")].map((tb) => [...tb.querySelectorAll("tr[data-case]")].map((r) => {
        const td = [...r.children];
        const words = (cell) => t(cell?.querySelector(".ov-link > span:not(.lvl)") || cell);
        return { id: r.dataset.case, apart: tb.classList.contains("ov-apart"), ended: tb.classList.contains("ov-ended"), name: t(r.querySelector(".ov-open")), score: t(r.querySelector(".ov-score strong")), of: t(r.querySelector(".ov-score .ov-of")), weakest: words(td[3]), weakText: t(td[3]), weakLevel: td[3]?.querySelector(".lvl")?.dataset.level ?? null, weakProv: td[3]?.querySelector(".lvl")?.dataset.provisional === "true", lower: words(td[4]), lowLevel: td[4]?.querySelector(".lvl")?.dataset.level ?? null, exclusive: t(td[5]), group: t(r.querySelector(".ov-group")), asOf: t(r.querySelector(".ov-date")), reason: t(r.querySelector(".ov-reason")) };
      })).flat();
    });
    const ranked = ASSESSED.filter((id) => !SELF.includes(id)).sort((a, b) => ENG[b][lang].result.overall - ENG[a][lang].result.overall || new Intl.Collator(lang === "de" ? "de-DE" : "en-GB").compare(nb(t2(`p.case.${a}.short`, lang)), nb(t2(`p.case.${b}.short`, lang))));
    const main = rows.filter((r) => !r.apart);
    expect(name, `${lang}: every assessed service with a pre-run, the Serviceportal NRW included, sorted by score`, main.map((r) => r.id).join() === ranked.join() && ranked.includes("serviceportal-nrw"), `${main.map((r) => r.id).join()} vs ${ranked.join()}`);
    for (const r of rows.filter((x) => !x.ended)) {
      const E = ENG[r.id][lang];
      const T = E.tile, X = E.base;
      const entry = ENTRIES.find((e) => e.id === r.id);
      const ex = E.result.exclusive_non_eu;
      expect(name, `${lang} ${r.id}: score and layers are the engine's, with the layers that do not apply`, r.score === String(Math.round(E.result.overall)) && r.of === ofWords(E, lang), `${r.score} ${r.of}`);
      // The figures in full are tests/consistency.mjs's; here the levels the tile shows, and words where none.
      expect(name, `${lang} ${r.id}: the weakest essential block at the tile's level, provisional as the tile is, the blocks without a level counted`, (T.level !== null ? r.weakLevel === String(T.level) && r.weakProv === T.provisional && (T.covered.length !== 1 || r.weakest.startsWith(E.shorts[T.covered[0]])) : true) && (T.unscored.length ? r.weakText.includes(String(T.unscored.length)) : true), `${r.weakLevel}${r.weakProv ? "p" : ""} ${r.weakText}`);
      expect(name, `${lang} ${r.id}: the lowest block below it that is not essential, else words`, T.lower.length ? r.lowLevel === String(T.lower[0].level) && r.lower.startsWith(E.shorts[T.lower[0].id]) : r.lowLevel === null && r.lower === tp("p.ov.noneLower", null, lang), `${r.lowLevel} ${r.lower}`);
      expect(name, `${lang} ${r.id}: exclusive non-EU control with its checked base, group and as-of date`, (ex === null || r.exclusive === exclusiveWords(ex, X, lang)) && (entry.group === "self" ? r.group === "" : r.group === t2(`p.group.${entry.group}`, lang)) && r.asOf === nb(fmtDateShort(win.SA_RUNS[r.id].as_of, lang)), `${r.exclusive} / ${r.group} / ${r.asOf}`);
    }
    expect(name, `${lang}: this prototype stands apart`, rows.filter((r) => r.apart && !r.ended).map((r) => r.id).join() === SELF.join(), JSON.stringify(rows.filter((r) => r.apart).map((r) => r.id)));
    const ended = rows.filter((r) => r.ended);
    expect(name, `${lang}: the cases without an assessment, each with its reason`, ended.map((r) => r.id).sort().join() === [...ENDED].sort().join() && ended.every((r) => r.reason.length > 10), JSON.stringify(ended.map((r) => [r.id, r.reason])));
    expect(name, `${lang}: every service with a pre-run is in it`, rows.length === ENTRIES.length, `${rows.length} of ${ENTRIES.length}`);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("overview");
}

// ---- compare --------------------------------------------------------------------------------------------------
if (wanted("compare")) {
  const name = "compare";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    await caseAt(page, "bundid", 4);
    await page.click(`.comp-item[data-case="eudi-wallet"] [data-cmp-with]`);
    await page.waitForSelector("#cmp[open]");
    const v = await page.evaluate(() => {
      const t = (el) => { if (!el) return ""; let x = el.innerText; for (const g of el.querySelectorAll(".sf")) x = x.replace(g.innerText, " "); return x.replace(/[  ]/g, " ").replace(/\s+/g, " ").replace(/ ([,.;)])/g, "$1").trim(); };
      const table = document.querySelector("#cmp-body table");
      const cols = [...table.querySelectorAll("thead th[data-key]")].map((th) => th.dataset.key);
      const row = (sel) => [...table.querySelectorAll(`tr${sel} td`)].map((td) => ({ text: t(td), level: td.querySelector(".lvl")?.dataset.level ?? null, score: t(td.querySelector(".cmp-score")) }));
      return { table: !!table, cols, figures: Object.fromEntries(["score", "weakest", "lower", "exclusive"].map((k) => [k, row(`[data-figure="${k}"]`)])), layers: Object.fromEntries(["infrastructure", "devsecops", "platform", "base_service", "applications", "access"].map((l) => [l, row(`[data-layer="${l}"]`)])), back: [...table.querySelectorAll("thead [data-open-case]")].map((b) => b.dataset.openCase) };
    });
    expect(name, `${lang}: Compare with the EUDI wallet opens BundID and the EUDI wallet, chosen, in a table`, v.table && v.cols.join() === "bundid,eudi-wallet", JSON.stringify(v.cols));
    v.cols.forEach((id, i) => {
      const E = ENG[id][lang];
      const f = v.figures;
      const T = E.tile, X = E.base;
      expect(name, `${lang} ${id}: the four figures are the engine's, as the tiles read them`, f.score[i].score === String(Math.round(E.result.overall)) && f.weakest[i].level === String(T.level) && (T.covered.length !== 1 || f.weakest[i].text.includes(E.shorts[T.covered[0]])) && (T.lower.length ? f.lower[i].level === String(T.lower[0].level) : f.lower[i].level === null) && f.exclusive[i].text === exclusiveWords(E.result.exclusive_non_eu, X, lang), JSON.stringify(Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x[i]]))));
      for (const l of LAYERS) {
        const s = layerSum(E.result, l);
        const cell = v.layers[l][i];
        if (s.value === null) { expect(name, `${lang} ${id} ${l}: no score, in words`, !cell.score && cell.text.length > 5, cell.text); continue; }
        const low = [...s.terms].sort((a, b) => a.level - b.level || (a.criticality === "critical" ? 0 : 1) - (b.criticality === "critical" ? 0 : 1) || String(a.id).localeCompare(String(b.id)))[0];
        expect(name, `${lang} ${id} ${l}: the layer's score and the block that holds it down are the engine's`, cell.score === String(Math.round(E.result.layers[l].score)) && cell.level === String(low.level) && cell.text.includes(E.names[low.id]), JSON.stringify(cell));
      }
    });
    expect(name, `${lang}: one click back to each service`, v.back.join() === "bundid,eudi-wallet");
    await page.click(`#cmp-body thead [data-open-case="eudi-wallet"]`);
    const opened = await page.waitForFunction(() => window.sovereignty.S.entry.id === "eudi-wallet" && !document.querySelector("#cmp[open]"), null, { timeout: 5000 }).then(() => true, () => false);
    expect(name, `${lang}: its name opens the EUDI wallet`, opened);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
    // Viewed: BundID on start, then the Online-Ausweis from the case menu.
    const b = await open(`lang=${lang}`, { size: [1280, 720] });
    await b.page.click("#case-button");
    await b.page.click(`#case-menu [data-case="online-ausweis"]`);
    await b.page.waitForFunction(() => window.sovereignty.S.entry.id === "online-ausweis" && !window.sovereignty.S.replaying);
    await b.page.click("#overview-open");
    const viewed = await b.page.$$eval("#overview-body tr[data-case]", (rs) => rs.filter((r) => r.querySelector(".ov-viewed")).map((r) => r.dataset.case).sort());
    expect(name, `${lang}: opening the Online-Ausweis after BundID marks both viewed`, viewed.join() === "bundid,online-ausweis", viewed.join());
    const tag = await b.page.locator("#overview-body .ov-viewed").first().innerText();
    expect(name, `${lang}: the mark says "${tp("p.ov.viewed", null, lang)}"`, nb(tag) === tp("p.ov.viewed", null, lang), tag);
    expect(name, `${lang}: no error, the second tab`, !b.errors.length, b.errors.join(" | "));
    await b.context.close();
  }
  done("compare");
}

// ---- overview-layout ------------------------------------------------------------------------------------------
if (wanted("overview-layout")) {
  const name = "overview-layout";
  const measure = (page, sel) => page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const r = d.getBoundingClientRect();
    const body = d.querySelector(".vc-dialog__body");
    const cut = [...d.querySelectorAll("th, td, button, .ov-open, .ov-of, .ov-also, .vc-tag, h2, p")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible").map((el) => (el.textContent || el.className).trim().slice(0, 30));
    const tiny = [...d.querySelectorAll("th, td, span, button, p")].filter((el) => el.offsetParent && el.textContent.trim() && parseFloat(getComputedStyle(el).fontSize) < 0.75 * parseFloat(getComputedStyle(document.documentElement).fontSize) - 0.01).map((el) => el.textContent.trim().slice(0, 20));
    return { inside: r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5, hscroll: body.scrollWidth - body.clientWidth, page: document.scrollingElement.scrollWidth - innerWidth, cut: [...new Set(cut)].slice(0, 5), tiny: [...new Set(tiny)].slice(0, 5) };
  }, sel);
  for (const size of [[1280, 720], [1920, 1080]]) {
    for (const theme of ["light", "dark"]) {
      for (const lang of ["en", "de"]) {
        const { context, page, errors } = await open(`lang=${lang}`, { size, theme });
        const where = `${size[0]}×${size[1]} ${theme} ${lang}`;
        await page.click("#overview-open");
        await page.waitForSelector("#overview[open]");
        await page.waitForTimeout(250);
        const o = await measure(page, "#overview");
        expect(name, `${where}: the overview fits the window without horizontal scrolling, nothing cut, Vici's sizes`, o.inside && o.hscroll <= 1 && o.page <= 0 && !o.cut.length && !o.tiny.length, JSON.stringify(o));
        if (theme === "light") await page.screenshot({ path: path.join(OUT, `overview-${size[0]}-${lang}.png`) });
        for (const k of ["bundid", "eudi-wallet", "online-ausweis"]) await page.check(`#overview-body [data-pick="${k}"]`);
        await page.click("#ov-cmp");
        await page.waitForSelector("#cmp[open]");
        await page.waitForTimeout(250);
        const c = await measure(page, "#cmp");
        expect(name, `${where}: Compare of three fits too`, c.inside && c.hscroll <= 1 && c.page <= 0 && !c.cut.length && !c.tiny.length, JSON.stringify(c));
        if (theme === "light") await page.screenshot({ path: path.join(OUT, `compare-${size[0]}-${lang}.png`) });
        await page.keyboard.press("Escape");
        // The tiles' notes and what the weakest link leaves out, for every case: never cut.
        for (const id of ENTRIES.map((e) => e.id)) {
          await caseAt(page, id, 2);
          const cutNotes = await page.$$eval(".kpi .kpi-note, .kpi .kpi-also-line, .kpi .vc-stat__label, .kpi .vc-stat__value", (els) => els.filter((el) => el.getBoundingClientRect().width && (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > innerWidth + 0.5)).map((el) => el.textContent.trim().slice(0, 40)));
          expect(name, `${where} ${id}: no tile note, label or value cut`, !cutNotes.length, cutNotes.join(" | "));
        }
        expect(name, `${where}: no error`, !errors.length, errors.join(" | "));
        await context.close();
      }
    }
  }
  done("overview-layout");
}

// ---- nrw ------------------------------------------------------------------------------------------------------
if (wanted("nrw")) {
  const name = "nrw";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720], offlineAfterLoad: true });
    await page.click("#case-button");
    const inMenu = await page.$$eval(`#case-menu [data-case="serviceportal-nrw"]`, (e) => e.length);
    expect(name, `${lang}: the Serviceportal NRW sits in the case menu`, inMenu === 1);
    await page.click(`#case-menu [data-case="serviceportal-nrw"]`);
    await page.waitForFunction(() => window.sovereignty.S.entry.id === "serviceportal-nrw" && !window.sovereignty.S.replaying);

    const notes = [];
    let guard = 0;
    let figures = null;
    for (let i = 0; i < 5; i++) {
      await page.evaluate((i) => window.sovereignty.go(i), i);
      await settle(page);
      notes.push(await page.$$eval(".svc-note", (e) => e.map((x) => x.innerText.trim())));
      if (i === 2) figures = { v: nb(await page.locator("#kpi-score .vc-stat__value").innerText()), c: await readChain(page) };
      for (; guard < 6; guard++) {
        const st = await state(page);
        if (!(st.waits && st.act)) break;
        await page.click("#turn-primary");
        await settle(page);
      }
    }
    const flat = notes.flat();
    expect(name, `${lang}: the screen says once that the six layers are the Deutschland-Stack's and the method applies to a state's platform`, flat.length === 1 && notes[0].length === 1 && flat[0].toLowerCase().includes(W[lang].state.toLowerCase()), JSON.stringify(notes));
    await goLast(page);
    const end = await state(page);
    expect(name, `${lang}: offline, it plays to its end`, end.bar === "done", JSON.stringify(end));
    const E = ENG["serviceportal-nrw"][lang];
    const { v, c } = figures;
    expect(name, `${lang}: its figures are the engine's`, v.includes(String(Math.round(E.result.overall))) && v.endsWith(W[lang].of(scoredOf(E.result))) && (() => { const lead = leadOf(E.tile, E.result.blocks); const L = lead[0] || { level: E.tile.level, provisional: E.tile.provisional, id: E.tile.covered[0] }; return c.value === W[lang].level(L.level) + (L.provisional ? W[lang].prov : "") && c.note.startsWith(E.shorts[L.id]); })(), `${v} / ${c.value} ${c.note}`);
    await page.click("#overview-open");
    expect(name, `${lang}: it stands in the overview`, (await page.$$eval(`#overview-body tr[data-case="serviceportal-nrw"]`, (e) => e.length)) === 1);
    await page.check(`#overview-body [data-pick="serviceportal-nrw"]`);
    await page.check(`#overview-body [data-pick="bundesportal"]`);
    await page.click("#ov-cmp");
    expect(name, `${lang}: and in Compare`, (await page.$$eval(`#cmp-body thead [data-key="serviceportal-nrw"]`, (e) => e.length)) === 1);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("nrw");
}

// ---- cost -----------------------------------------------------------------------------------------------------
if (wanted("cost")) {
  const name = "cost";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const w = W[lang];
    const tile = await page.evaluate(() => { const t = document.getElementById("kpi-cost"); const n = (e) => e.innerText.replace(/[  ]/g, " ").replace(/\s+/g, " ").trim(); return { label: n(t.querySelector(".vc-stat__label")), value: n(t.querySelector(".kpi-main")), of: n(t.querySelector(".kpi-of")), note: n(t.querySelector(".kpi-note")) }; });
    expect(name, `${lang}: the tile's euro figure is what a live run would cost, in words`, tile.value === `≈ ${eurText(COST, lang)}` && tile.label === w.would && !tile.of, JSON.stringify(tile));
    expect(name, `${lang}: and this replay costs nothing`, tile.note === w.replay, tile.note);
    const guide = await page.evaluate((lang) => [...document.querySelectorAll(`#guide-${lang} [data-vc-chapter="how"] tbody tr`)].at(-1)?.innerText.replace(/[  ]/g, " ").replace(/\s+/g, " ") || "", lang);
    // Its measure cell says what the euro figure is (2.2.0 moved "for a live run" there from the value cell).
    expect(name, `${lang}: the guide's key-figure row says the same`, guide.includes(eurText(COST, lang)) && (guide.includes(w.live) || guide.includes(lang === "en" ? "What a live run would cost" : "Was ein Live-Lauf kosten würde")) && guide.includes(w.replay), guide);
    const track = await page.evaluate((lang) => document.querySelector(`#guide-${lang} [data-vc-chapter="present"]`).innerText.replace(/[  ]/g, " ").replace(/\s+/g, " "), lang);
    expect(name, `${lang}: the talk track says the replay costs nothing`, track.includes(w.replay) || track.includes(lang === "en" ? "costs nothing" : "kostet nichts"), track.slice(0, 400));
    await page.click("#start");
    await page.waitForSelector("#start-dialog[open]");
    const est = nb(await page.locator("#live-estimate").innerText());
    expect(name, `${lang}: the live-run dialog says the same`, est.includes(eurText(COST, lang)) && est.includes(w.simFree), est);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("cost");
}

// ---- criteria -------------------------------------------------------------------------------------------------
// 2.2.0 (V9): the level key stands under the layers on the stage, seven levels with the provisional one; the
// story says what essential, important and supporting mean, how levels become points and what exclusive non-EU
// control counts, at the story's body size. At 1280 × 720 the score step's stage scrolls by more than 40 px in at
// most the three largest cases and by at most 150 px (V9 planned about 95; SA-16's two new FIT-Connect blocks and
// SA-17's written-out short forms add the rest, reported in REVIEW.md), and not at all for BundID.
const SCORE_SCROLL = { cases: 3, over: 40, px: 150, none: ["bundid"] };
if (wanted("criteria")) {
  const name = "criteria";
  for (const size of [[1280, 720], [1920, 1080]]) {
    for (const lang of ["en", "de"]) {
      const { context, page, errors } = await open(`lang=${lang}`, { size });
      const where = `${size[0]}×${size[1]} ${lang}`;
      await caseAt(page, "bundid", 2);
      const k = await page.evaluate(() => {
        const keys = document.querySelectorAll("#stage-body .key");
        const fs = (el) => parseFloat(getComputedStyle(el).fontSize);
        const body = fs(document.getElementById("story-lead"));
        const words = document.querySelector("#story-extra .key-words");
        const texts = [...(keys[0]?.querySelectorAll(".key-levels li > span:not(.lvl)") || []), ...(words?.querySelectorAll(".key-crit, .key-points, .key-exclusive") || [])];
        const levels = [...(keys[0]?.querySelectorAll(".key-levels .lvl") || [])].map((x) => `${x.dataset.level}${x.dataset.provisional === "true" ? "p" : ""}`);
        const layers = document.querySelector("#stage-body .layers")?.getBoundingClientRect();
        return {
          keys: keys.length, levels, under: !!layers && keys[0]?.getBoundingClientRect().top >= layers.bottom - 0.5,
          words: ["key-crit", "key-points", "key-exclusive"].every((c) => words?.querySelector(`.${c}`)), inStage: document.querySelectorAll("#stage-body .key-crit, #stage-body .key-points, #stage-body .key-exclusive").length,
          body, min: Math.min(...texts.map(fs)), over: texts.filter((el) => el.scrollWidth > el.clientWidth + 1 || getComputedStyle(el).textOverflow === "ellipsis").map((el) => el.textContent.slice(0, 30))
        };
      });
      expect(name, `${where}: the level key under the layers, seven levels with the provisional 2 and the block without a level`, k.keys === 1 && k.under && k.levels.join() === "4,3,2,1,0,gap,2p", JSON.stringify(k));
      expect(name, `${where}: the story says what the criticality words, the points and exclusive non-EU control mean, and the stage does not`, k.words && k.inStage === 0, JSON.stringify(k));
      expect(name, `${where}: all of it at least the story's body size (${k.min} px vs ${k.body} px)`, k.min >= k.body - 0.01, JSON.stringify(k));
      expect(name, `${where}: no overflow or ellipsis`, !k.over.length, k.over.join(" | "));
      if (size[0] === 1280) {
        const scrolls = [];
        for (const id of ASSESSED) {
          await caseAt(page, id, 2);
          scrolls.push([id, await page.evaluate(() => { const s = document.querySelector(".stage"); return s.scrollHeight - s.clientHeight; })]);
        }
        const over = scrolls.filter(([, x]) => x > SCORE_SCROLL.over);
        expect(name, `${where}: the score step's stage scrolls by more than ${SCORE_SCROLL.over} px in at most ${SCORE_SCROLL.cases} cases, by at most ${SCORE_SCROLL.px} px, and not for ${SCORE_SCROLL.none.join(", ")}`, over.length <= SCORE_SCROLL.cases && scrolls.every(([, x]) => x <= SCORE_SCROLL.px) && scrolls.filter(([id]) => SCORE_SCROLL.none.includes(id)).every(([, x]) => x <= 1), JSON.stringify(scrolls.filter(([, x]) => x > 1)));
      }
      expect(name, `${where}: no error`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
  done("criteria");
}

// ---- guide-figures --------------------------------------------------------------------------------------------
if (wanted("guide-figures")) {
  const name = "guide-figures";
  // The checked base as the tile says it: how many essential blocks there are and how many were checked.
  // The checked base as the tile says it: "of the essential blocks · all 4 checked" (2.2.0).
  const checkedWords = (X, lang) => `${tp("p.kpi.excl.of", null, lang)} · ${X.checked.length === X.essential ? tp(X.essential === 1 ? "p.kpi.excl.all.one" : X.essential === 2 ? "p.kpi.excl.all.two" : "p.kpi.excl.all", { n: X.essential }, lang) : tp("p.kpi.excl.checked", { n: X.essential, checked: X.checked.length }, lang)}`;
  const BUNDID_READ = (() => {
    const box = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(APP_ROOT, "data/runs/bundid.js"), "utf8"), box);
    // The research before Your review, as the Research step counts it.
    const all = box.window.SA_RUNS.bundid;
    const def = { ...all, steps: all.steps.slice(0, all.steps.findIndex((st) => st.tool === "ui_request_review")) };
    const quotes = new Set();
    const walk = (v) => {
      if (Array.isArray(v)) return v.forEach(walk);
      if (!v || typeof v !== "object") return;
      if (typeof v.url === "string" && typeof v.quote === "string" && v.verified !== false) quotes.add(`${v.url}|${v.quote.replace(/\s+/g, " ").trim()}`);
      Object.values(v).forEach(walk);
    };
    walk(def.steps);
    return { pages: new Set(def.steps.filter((st) => st.fetch).map((st) => st.fetch.url)).size, quotes: quotes.size };
  })();
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const E = ENG.bundid[lang];
    const figs = await page.evaluate((lang) => Object.fromEntries([...document.querySelectorAll(`#guide-${lang} [data-fig]`)].map((el) => [el.dataset.fig, el.textContent.replace(/[  ]/g, " ").replace(/\s+/g, " ").trim()])), lang);
    const w = W[lang];
    const T = E.tile, X = E.base;
    // The tile's first two lines (V1's alternative, 2.2.0): the weakest block of all, then the essential set.
    const lead = leadOf(T, E.result.blocks);
    expect(name, `${lang}: the guide's figures are BundID's, from the engine`, figs.score === String(Math.round(E.result.overall)) && figs.layers === w.of(scoredOf(E.result)) && lead.length === 1 && figs.weakest === w.level(lead[0].level) + (lead[0].provisional ? w.prov : "") && figs["weakest-name"] === EXPECT[lang].weakestName && figs.exclusive === `${Math.round(E.result.exclusive_non_eu * 100)} %` && figs.checked === checkedWords(X, lang), JSON.stringify(figs));
    expect(name, `${lang}: the essential set's line, as the tile has it`, figs.essential?.startsWith(tp("p.kpi.ess.weakest", null, lang)) && T.covered.every((x) => figs.essential.includes(E.shorts[x])) && figs.essential.endsWith(tp(T.provisional ? "p.kpi.item.prov" : "p.kpi.item", { level: T.level, side: "" }, lang).replace(/,$/, "")), figs.essential);

    // Pages read and quotes kept by the research before Your review, counted from the pre-run file.
    expect(name, `${lang}: ${BUNDID_READ.pages} pages read and ${BUNDID_READ.quotes} quotes kept, as the pre-run holds them`, figs.pages === String(BUNDID_READ.pages) && figs.quotes === String(BUNDID_READ.quotes), `${figs.pages} / ${figs.quotes}`);
    expect(name, `${lang}: the free replay`, figs.cost === eurText(COST, lang) && figs.replay === w.replay, `${figs.cost} / ${figs.replay}`);
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("guide-figures");
}

// ---- 2.2.0: the answers to the second review (SA-11 to SA-18), read off the page -----------------------------------
const PROV = { en: "provisional", de: "vorläufig" };
const sideWords = (b, lang) => tp(`p.side.${missingOf(b)}`, null, lang);
/** Each level hexagon on a tile line with the blocks that follow it, as the page draws them. */
const tileHexes = (page) => page.evaluate(() => [...document.querySelectorAll(".kpis .kpi-also-line")].map((line) => {
  const items = [];
  let hex = null;
  const walk = (el) => {
    for (const k of el.children) {
      if (k.matches(".lvl")) hex = { level: k.dataset.level, provisional: k.dataset.provisional === "true" };
      else if (k.matches("[data-makeup^='block:']")) items.push({ id: k.dataset.makeup.slice(6), hex });
      else walk(k);
    }
  };
  walk(line);
  return { kind: line.dataset.kind, text: line.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim(), items };
}));
/** Opens a measure's arithmetic and returns its words. */
async function measureText(page, key) {
  await page.click(`#stage-body [data-makeup="${key}"]`);
  const m = await makeupText(page);
  await page.keyboard.press("Escape");
  await settle(page);
  return m;
}

// provisional (SA11-1): every capped block reads provisional with its missing side on every surface that names it,
// and no evidenced block does.
if (wanted("provisional")) {
  const name = "provisional";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const w = W[lang];
    for (const id of ASSESSED) {
      const E = ENG[id][lang];
      const T = E.tile;
      const B = Object.fromEntries(E.result.blocks.map((b) => [b.id, b]));
      const where = `${lang} ${id}`;
      // The tile: its value, its note and every hexagon on its lines.
      await caseAt(page, id, 2);
      const c = await readChain(page);
      // The tile leads with the weakest block of all (V1's alternative, 2.2.0): provisional exactly when its lead is,
      // or, where nothing lies lower, when every essential block it covers is.
      const lead = leadOf(T, E.result.blocks);
      if (T.level !== null) expect(name, `${where}: the tile's level reads provisional exactly when the blocks it leads with are`, c.value.endsWith(w.prov) === (lead.length ? lead[0].provisional : T.provisional), c.value);
      for (const line of await tileHexes(page)) {
        for (const it of line.items.filter((x) => x.hex && B[x.id])) {
          const b = B[it.id];
          expect(name, `${where}: on the tile's ${line.kind} line, ${it.id} reads provisional exactly when its level is${b.partly_unknown ? ", with its side" : ""}`, it.hex.provisional === !!b.partly_unknown && (!b.partly_unknown || line.text.includes(sideWords(b, lang))), JSON.stringify({ it, text: line.text }));
        }
      }
      // Score: every block.
      for (const b of E.result.blocks) {
        const x = c.cells.find((y) => y.id === b.id);
        expect(name, `${where}: Score reads ${b.id} provisional exactly when its level is, naming the side`, !!x && x.provisional === !!b.partly_unknown && x.flags.some((f) => f.startsWith(PROV[lang])) === !!b.partly_unknown && (!b.partly_unknown || x.flags.includes(w.mark.prov[missingOf(b)])), JSON.stringify(x));
      }
      // Your review: every block it shows.
      await caseAt(page, id, 3);
      const review = await page.$$eval("#stage-body .review-block", (els) => els.map((e) => ({ id: e.dataset.block, provisional: e.querySelector(".lvl")?.dataset.provisional === "true", meta: e.querySelector(".review-meta")?.innerText.replace(/[\u00a0\u202f]/g, " ") || "" })));
      for (const r of review.filter((x) => B[x.id])) {
        const b = B[r.id];
        expect(name, `${where}: Your review reads ${r.id} provisional exactly when its level is, naming the side`, r.provisional === !!b.partly_unknown && r.meta.includes(PROV[lang]) === !!b.partly_unknown && (!b.partly_unknown || r.meta.includes(sideWords(b, lang))), JSON.stringify(r));
      }
      // Recommend: comparable services, and the arithmetic of each action.
      await caseAt(page, id, 4);
      const comp = await page.$$eval(".comp-item:not(.comp-head)", (els) => els.map((e) => ({ id: e.dataset.case, provisional: e.querySelector(".comp-weak .lvl")?.dataset.provisional === "true", level: e.querySelector(".comp-weak .lvl")?.dataset.level ?? null, text: (e.querySelector(".comp-weak")?.getAttribute("aria-label") || "").replace(/[\u00a0\u202f]/g, " ") })));
      for (const x of comp.filter((y) => ENG[y.id]?.[lang]?.tile?.level !== null && ENG[y.id]?.[lang]?.tile)) {
        const X = ENG[x.id][lang];
        const sides = X.tile.covered.map((bid) => X.result.blocks.find((b) => b.id === bid)).filter((b) => b.partly_unknown).map((b) => sideWords(b, lang));
        expect(name, `${where}: comparable services read ${x.id}'s weakest essential block provisional exactly when it is, naming the side`, x.level === String(X.tile.level) && x.provisional === X.tile.provisional && sides.every((s) => x.text.includes(s)), JSON.stringify({ x, sides }));
      }
      const keys = await page.$$eval("#stage-body [data-makeup^='measure:']", (els) => els.map((e) => e.dataset.makeup));
      const levers = (await playCase(win.SA_RUNS[id], lang, { choice: "keep" }).then((k) => digest(k.events).levers?.levers)) || [];
      for (const key of keys) {
        const m = await measureText(page, key);
        const lever = levers.find((l) => `measure:${l.lever_id}` === key);
        for (const bid of new Set((lever?.changes || []).map((x) => x.block_id))) {
          const b = B[bid];
          if (!b) continue;
          const said = `${tp("p.ar.prov", { level: b.level, side: sideWords(b, lang) }, lang)} →`;
          expect(name, `${where}: ${key}'s arithmetic reads ${bid}'s level before provisional exactly when it is`, !!m && m.includes(said) === !!b.partly_unknown, m);
        }
      }
      // The memo after the first action is approved, and the report.
      const first = await page.evaluate(() => window.sovereignty.S.view.steps[4].stage?.first || null);
      if (first && first.startsWith("L")) {
        await page.evaluate((f) => window.sovereignty.act("approve", f), first);
        await page.waitForFunction(() => document.querySelector("#stage-body .memo-figures"), null, { timeout: 6000 }).catch(() => {});
        const memo = await page.$$eval("#stage-body .memo-figures div", (els) => els.map((e) => e.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ")));
        const weak = memo.find((x) => x.startsWith(tp("p.kpi.weakest.label", null, lang))) || "";
        expect(name, `${where}: the memo reads the weakest essential block provisional exactly when it is`, weak.includes(PROV[lang]) === !!T.provisional, weak);
      }
      const report = await page.evaluate(async () => {
        const r = window.sovereignty.S.run.report;
        if (!r) return null;
        const { renderFacts } = await import("./js/facts.js");
        return renderFacts(r.markdown || "", r.values || {}, r.lang).replace(/[\u00a0\u202f]/g, " ");
      });
      if (report !== null) {
        const anyProv = E.result.blocks.some((b) => b.partly_unknown);
        const re = lang === "en" ? /provisional/i : /vorläufig/i;
        if (T.provisional) {
          const side = missingOf(E.result.blocks.find((b) => b.id === T.covered[0]));
          const sideRe = lang === "en" ? new RegExp(`${side === "maker" ? "maker" : "operator"}[^.]*not determined`, "i") : new RegExp(`${side === "maker" ? "Hersteller" : "Betreiber"}[^.]*nicht ermittelt`, "i");
          expect(name, `${where}: the report calls the weakest essential block provisional and names the side`, re.test(report) && sideRe.test(report), report.slice(-400));
        } else if (!anyProv) expect(name, `${where}: no block is provisional, and the report calls none so`, !re.test(report), report.slice(-300));
      }
    }
    // All services and Compare: the weakest essential block and the lowest block below it, and each layer's lowest block.
    await page.click("#overview-open");
    await page.waitForSelector("#overview[open]");
    const rows = await page.$$eval("#overview-body tr[data-case]", (trs) => trs.map((r) => {
      const td = [...r.children];
      const plain = (x) => { let s = x?.innerText || ""; for (const g of x?.querySelectorAll(".sf") || []) s = s.replace(g.innerText, " "); return s; };
      const cell = (x) => ({ level: x?.querySelector(".lvl")?.dataset.level ?? null, provisional: x?.querySelector(".lvl")?.dataset.provisional === "true", text: plain(x).replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").replace(/ ([,.;)])/g, "$1") });
      return { id: r.dataset.case, weakest: cell(td[3]), lower: cell(td[4]) };
    }));
    for (const r of rows.filter((x) => ASSESSED.includes(x.id))) {
      const E = ENG[r.id][lang];
      const T = E.tile;
      const blocks = (ids) => ids.map((bid) => E.result.blocks.find((b) => b.id === bid));
      if (T.level !== null) expect(name, `${lang} All services ${r.id}: the weakest essential block reads provisional exactly when it is, naming the side`, r.weakest.provisional === T.provisional && blocks(T.covered).filter((b) => b.partly_unknown).every((b) => r.weakest.text.includes(sideWords(b, lang))) && r.weakest.text.includes(PROV[lang]) === T.provisional, JSON.stringify(r.weakest));
      if (T.lower.length) expect(name, `${lang} All services ${r.id}: the lowest block below it reads provisional exactly when it is`, r.lower.provisional === T.lower[0].provisional && (!T.lower[0].provisional || r.lower.text.includes(sideWords(blocks([T.lower[0].id])[0], lang))), JSON.stringify(r.lower));
    }
    for (let i = 0; i < ASSESSED.length; i += 3) {
      const trio = ASSESSED.slice(i, i + 3);
      if (trio.length < 2) trio.unshift(ASSESSED[0]);
      if (!(await page.evaluate(() => !!document.querySelector("#overview[open]")))) { await page.click("#overview-open"); await page.waitForSelector("#overview[open]"); }
      await page.$$eval("#overview-body [data-pick]", (els) => els.forEach((e) => { if (e.checked) e.click(); }));
      for (const k of trio) await page.check(`#overview-body [data-pick="${k}"]`);
      await page.click("#ov-cmp");
      await page.waitForSelector("#cmp[open]");
      const v = await page.evaluate(() => {
        const table = document.querySelector("#cmp-body table");
        const cols = [...table.querySelectorAll("thead th[data-key]")].map((th) => th.dataset.key);
        const plain = (x) => { let s = x.innerText; for (const g of x.querySelectorAll(".sf")) s = s.replace(g.innerText, " "); return s.replace(/\s+/g, " ").replace(/ ([,.;)])/g, "$1"); };
        const row = (sel) => [...table.querySelectorAll(`tr${sel} td`)].map((td) => ({ level: td.querySelector(".lvl")?.dataset.level ?? null, provisional: td.querySelector(".lvl")?.dataset.provisional === "true", text: plain(td).replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") }));
        return { cols, weakest: row('[data-figure="weakest"]'), layers: Object.fromEntries(["infrastructure", "devsecops", "platform", "base_service", "applications", "access"].map((l) => [l, row(`[data-layer="${l}"]`)])) };
      });
      v.cols.forEach((cid, j) => {
        const E = ENG[cid][lang];
        if (E.tile.level !== null) expect(name, `${lang} Compare ${cid}: the weakest essential block reads provisional exactly when it is`, v.weakest[j].provisional === E.tile.provisional && v.weakest[j].text.includes(PROV[lang]) === E.tile.provisional, JSON.stringify(v.weakest[j]));
        for (const l of LAYERS) {
          const s = layerSum(E.result, l);
          if (s.value === null) continue;
          const low = [...s.terms].sort((a, b) => a.level - b.level || (a.criticality === "critical" ? 0 : 1) - (b.criticality === "critical" ? 0 : 1) || String(a.id).localeCompare(String(b.id)))[0];
          const b = E.result.blocks.find((x) => x.id === low.id);
          const cell = v.layers[l][j];
          expect(name, `${lang} Compare ${cid} ${l}: the layer's lowest block reads provisional exactly when it is, naming the side`, cell.provisional === !!b.partly_unknown && (!b.partly_unknown || cell.text.includes(sideWords(b, lang))), JSON.stringify(cell));
        }
      });
      await page.keyboard.press("Escape");
      await settle(page);
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("provisional");
}

// legend (SA11-3): the level key keeps the evidenced 2, the provisional level and the block without a level apart,
// and no surface says "a side" for a missing maker or operator.
if (wanted("legend")) {
  const name = "legend";
  const SIDE = { en: /\b(a|one|either|the other) side\b/i, de: /\beine[rn]? Seite\b/i };
  const KEY = {
    // The brief's words, with how the method counts each (cold read 2.2.0: "at most level 2" read as a ceiling on the
    // true level, so the provisional level is "capped at level 2 until known").
    en: { two: "made outside the EU, not open source", prov: "provisional: maker or operator not determined; capped at level 2 until known", none: "maker and operator both not determined; no level, not counted" },
    de: { two: "außerhalb der EU hergestellt, nicht quelloffen", prov: "vorläufig: Hersteller oder Betreiber nicht ermittelt; bis dahin auf Stufe 2 begrenzt", none: "Hersteller und Betreiber beide nicht ermittelt; keine Stufe, nicht mitgezählt" }
  };
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    await caseAt(page, "muk", 2);
    const key = await page.$$eval("#stage-body .key-levels li", (els) => els.map((e) => ({ level: e.querySelector(".lvl")?.dataset.level, provisional: e.querySelector(".lvl")?.dataset.provisional === "true", text: e.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").replace(/^\S+\s/, "") })));
    const find = (lv, prov) => key.find((k) => k.level === lv && k.provisional === prov);
    expect(name, `${lang}: three lines keep the evidenced 2, the provisional 2 and the block without a level apart`, find("2", false)?.text === KEY[lang].two && find("2", true)?.text === KEY[lang].prov && find("gap", false)?.text === KEY[lang].none, JSON.stringify(key));
    // Every step of every case, the tiles and the overview: never "a side".
    const said = [];
    for (const id of ENTRIES.map((e) => e.id)) {
      for (let step = 0; step < 5; step++) {
        await caseAt(page, id, step);
        const all = await page.evaluate(() => [".kpis", "#stage-body", "#story", "#makeup"].map((s) => document.querySelector(s)?.innerText || "").join(" \n "));
        if (SIDE[lang].test(all)) said.push(`${id} ${step + 1}: ${all.match(SIDE[lang])[0]}`);
      }
    }
    for (const k of Object.keys(win.SA_RUNS)) {
      const texts = JSON.stringify(win.SA_RUNS[k]);
      const m = texts.match(lang === "en" ? /"en":"[^"]*\b(a|one|either) side\b[^"]*"/i : /"de":"[^"]*\beine[rn]? Seite\b[^"]*"/i);
      if (m) said.push(`${k} pre-run: ${m[0].slice(0, 80)}`);
    }
    expect(name, `${lang}: no screen and no pre-run says "${lang === "en" ? "a side" : "eine Seite"}" for a maker or operator`, !said.length, said.slice(0, 5).join(" | "));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("legend");
}

// exclusive-meaning (SA13-2): what exclusive non-EU control means, on screen at the story's size; the guide's source,
// why 0 % is common and what it proves.
if (wanted("exclusive-meaning")) {
  const name = "exclusive-meaning";
  // What the share counts, at what level, and why it is control (2.2.0's words after the cold read).
  const MEANS = { en: "the share of essential blocks at level 0 or 1: a company from outside the EU runs and so controls them alone, even if hosted in the EU", de: "der Anteil unverzichtbarer Bausteine auf Stufe 0 oder 1: Ein Nicht-EU-Unternehmen betreibt und kontrolliert sie allein, auch in der EU gehostet" };
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ["bundid", "fit-connect", "online-ausweis"]) {
      await caseAt(page, id, 2);
      const m = await page.evaluate(() => {
        const el = document.querySelector("#story-extra .key-exclusive");
        const fs = (e) => parseFloat(getComputedStyle(e).fontSize);
        const r = el?.getBoundingClientRect();
        return { text: el ? el.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") : "", size: el ? fs(el) : 0, body: fs(document.getElementById("story-lead")), shown: !!r && r.height > 0 };
      });
      expect(name, `${lang} ${id}: the score step says what exclusive non-EU control means, at the story's size`, m.shown && m.text.includes(MEANS[lang]) && m.size >= m.body - 0.01, JSON.stringify(m));
    }
    const guide = await page.evaluate((lang) => document.querySelector(`#guide-${lang}`)?.textContent.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") || "", lang);
    expect(name, `${lang}: the guide names the Cloud Sovereignty Framework's SEAL-0 and SEAL-1 as the source`, /Cloud Sovereignty Framework/.test(guide) && /SEAL-0/.test(guide) && /SEAL-1/.test(guide), guide.slice(0, 200));
    // Its own chapter, row by row: the source, why 0 % is the usual result, what it shows and what it doesn't.
    const rows = await page.evaluate((lang) => Object.fromEntries([...document.querySelectorAll(`#guide-${lang} [data-vc-chapter="exclusive"] tbody tr`)].map((tr) => [tr.querySelector("th").textContent.replace(/[\u00a0\u202f]/g, " ").trim(), tr.querySelector("td").textContent.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ")])), lang);
    const X = lang === "en" ? { source: "Source", shows: "0 % shows", not: "It doesn't show", usual: /usual result[^.]*: public IT providers run most/, cant: /can't be checked/ } : { source: "Quelle", shows: "0 % zeigt", not: "Zeigt nicht", usual: /üblich: Öffentliche IT-Dienstleister betreiben die meisten/, cant: /nicht prüfbaren/ };
    expect(name, `${lang}: the guide's own chapter gives the source, why 0 % is the usual result, what it shows and what it doesn't`, /SEAL-0/.test(rows[X.source]) && /SEAL-1/.test(rows[X.source]) && /Cloud Sovereignty Framework/.test(rows[X.source]) && X.usual.test(rows[X.shows] || "") && X.cant.test(rows[X.not] || ""), JSON.stringify(rows));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("exclusive-meaning");
}

// measure-keys (SA14-3): an action's arithmetic opens by click and by Enter, never by hover; Esc closes it and focus returns.
if (wanted("measure-keys")) {
  const name = "measure-keys";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ["eudi-wallet", "fit-connect", "bundid"]) {
      await caseAt(page, id, 4);
      const keys = await page.$$eval("#stage-body [data-makeup^='measure:']", (els) => els.map((e) => e.dataset.makeup));
      expect(name, `${lang} ${id}: each action opens its arithmetic`, keys.length >= 1, keys.join(", "));
      for (const k of keys) {
        const loc = page.locator(`#stage-body [data-makeup="${k}"]`);
        await loc.hover();
        await page.waitForTimeout(400);
        const byHover = await makeupText(page);
        await loc.click();
        const byClick = await makeupText(page);
        const expanded = await loc.getAttribute("aria-expanded");
        await page.keyboard.press("Escape");
        await settle(page);
        const closed = (await makeupText(page)) === null;
        const back = await loc.evaluate((el) => document.activeElement === el);
        await loc.focus();
        await page.keyboard.press("Enter");
        const byKey = await makeupText(page);
        await page.keyboard.press("Escape");
        await settle(page);
        const back2 = await loc.evaluate((el) => document.activeElement === el);
        expect(name, `${lang} ${id} ${k}: hover alone opens nothing`, byHover === null, byHover);
        expect(name, `${lang} ${id} ${k}: a click opens it`, !!byClick && expanded === "true" && /→/.test(byClick), byClick);
        expect(name, `${lang} ${id} ${k}: Esc closes it and the focus goes back`, closed && back);
        expect(name, `${lang} ${id} ${k}: Enter opens the same, and Esc returns the focus`, byKey === byClick && back2, `${byKey} // ${byClick}`);
      }
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("measure-keys");
}

// zero-effect (SA14-5): an action that moves no figure says so, is listed with the minor items and never takes the
// step's title. No pre-run has one now, so one is planted in a copy of Marktplatz Deutschland Digital in the page.
if (wanted("zero-effect")) {
  const name = "zero-effect";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const planted = await page.evaluate(async () => {
      const id = "marktplatz-deutschland-digital";
      const def = structuredClone(window.SA_RUNS[id]);
      const step = def.steps.find((s) => s.tool === "ui_propose_levers");
      // The first block, run in Germany: running it in Germany again moves nothing.
      const block = "B-01";
      step.input.levers = [{
        lever_id: "L1",
        title: { en: "Plant: the same operator, run in Germany", de: "Gepflanzt: derselbe Betreiber, in Deutschland betrieben" },
        assumption: { en: "Nothing changes.", de: "Nichts ändert sich." },
        rationale: { en: "A check of what an action without effect looks like.", de: "Eine Prüfung, wie eine Maßnahme ohne Wirkung aussieht." },
        changes: [{ block_id: block, run_by: "DE" }],
        // A source the run read, as the schema asks for one.
        evidence: [{ ...def.steps.find((s) => s.tool === "rec_block").input.evidence[0], supports: ["alternative"] }]
      }];
      window.SA_RUNS[id] = def;
      const s = window.sovereignty;
      await s.openCase(window.SA_CATALOGUE.entries.find((e) => e.id === id), 0);
      if (s.S.run.review && !s.S.run.reviewed) { s.act("confirm"); await new Promise((r) => setTimeout(r, 80)); }
      s.go(4, { focus: false });
      await new Promise((r) => setTimeout(r, 200));
      const card = [...document.querySelectorAll("#stage-body .lever")].find((l) => l.dataset.zero === "true");
      return {
        found: !!card, inMinor: !!card?.closest(".q-minor"), says: card?.querySelector(".lever-zero")?.textContent.trim() || "",
        title: document.getElementById("claim").innerText, first: s.S.view.steps[4].stage?.first || null, primary: document.getElementById("turn-primary").textContent.trim()
      };
    });
    expect(name, `${lang}: the planted action stands with the minor items`, planted.found && planted.inMinor, JSON.stringify(planted));
    expect(name, `${lang}: it says it moves no figure`, planted.says === tp("p.lever.zero", null, lang), planted.says);
    expect(name, `${lang}: it takes neither the step's title nor the primary action`, planted.first !== "L1" && !planted.title.includes(lang === "en" ? "Plant" : "Gepflanzt") && !/(raise|heben)/i.test(planted.title), JSON.stringify(planted));
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("zero-effect");
}

// recommend-order (SA15-3): actions first, then open questions by priority, folded behind their count as 3.0.0
// folds them (below); the title never presents a question's best case as a rise; starting points only under evidenced weak blocks.
if (wanted("recommend-order")) {
  const name = "recommend-order";
  const RANK = { high: 0, medium: 1, minor: 2 };
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ASSESSED) {
      await caseAt(page, id, 4);
      const E = ENG[id][lang];
      const v = await page.evaluate(() => {
        const body = document.getElementById("stage-body");
        const order = [...body.querySelectorAll(".levers > .lever:not(.lever--keep), .question, .lever--keep")].map((e) => ({ kind: e.matches(".question") ? "q" : e.matches(".lever--keep") ? "keep" : "action", zero: e.dataset.zero === "true", priority: e.dataset.priority || null, minor: !!e.closest(".q-minor") }));
        const fold = body.querySelector(".q-minor > summary")?.textContent.trim() || "";
        return { order, fold, folded: !body.querySelector(".q-minor")?.open, title: document.getElementById("claim").innerText.replace(/[\u00a0\u202f]/g, " "), alts: [...document.querySelectorAll("#story .alt-block")].map((b) => b.dataset.block) };
      });
      const main = v.order.filter((x) => !x.minor);
      const firstQ = main.findIndex((x) => x.kind === "q");
      const lastA = main.map((x) => x.kind).lastIndexOf("action");
      expect(name, `${lang} ${id}: actions first, then open questions, keep last`, (firstQ < 0 || lastA < firstQ) && v.order.at(-1)?.kind === "keep", JSON.stringify(v.order));
      const ps = main.filter((x) => x.kind === "q").map((x) => RANK[x.priority]);
      expect(name, `${lang} ${id}: open questions by priority, high first, none minor outside the fold`, ps.every((p, i) => i === 0 || ps[i - 1] <= p) && ps.every((p) => p < 2), JSON.stringify(ps));
      const minors = v.order.filter((x) => x.minor);
      // 3.0.0 (Vici 2.0: every option in full above the bar at 1280 × 720): beside an action every open question
      // folds; without one the top question stays open and the rest fold. The fold keeps the order, minor ones
      // last, behind its count. 2.2.0 folded only the minor ones.
      if (minors.length) {
        const effective = main.some((x) => x.kind === "action" && !x.zero);
        const mainQ = main.filter((x) => x.kind === "q").length;
        const fq = minors.filter((x) => x.kind === "q").map((x) => RANK[x.priority]);
        const placed = effective ? mainQ === 0 : mainQ <= 1 && (mainQ === 1 || fq.every((p) => p === 2));
        expect(name, `${lang} ${id}: beside an action the open questions fold, otherwise all but the top one, in order behind their count`, placed && fq.every((p, i) => i === 0 || fq[i - 1] <= p) && v.fold.startsWith(String(minors.length)) && (v.folded || !main.some((x) => x.kind !== "keep")), JSON.stringify({ fold: v.fold, mainQ, minors }));
      }
      // The title: a question's best case is never presented as a rise.
      const effective = v.order.filter((x) => x.kind === "action" && !x.zero).length;
      if (!effective) expect(name, `${lang} ${id}: without an action the title raises nothing`, !/(would raise|würde[n]? den Wert von .* heben)/i.test(v.title), v.title);
      // Starting points stand only under weak blocks whose level the evidence sets.
      const prov = v.alts.filter((b) => E.result.blocks.find((x) => x.id === b)?.partly_unknown);
      expect(name, `${lang} ${id}: no starting points under a provisional block`, !prov.length, prov.join(", "));
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("recommend-order");
}

// approve-question (SA15-4): approving an open question turns the memo into a request to clarify, logs it and sends nothing.
if (wanted("approve-question")) {
  const name = "approve-question";
  for (const lang of ["en", "de"]) {
    for (const id of ["muk", "online-ausweis"]) {
      const { context, page, errors, requests } = await open(`lang=${lang}`, { size: [1280, 720] });
      await caseAt(page, id, 4);
      const q = await page.evaluate(() => window.sovereignty.S.view.steps[4].stage?.questions?.[0] || null);
      expect(name, `${lang} ${id}: Recommend lists an open question to approve`, !!q, JSON.stringify(q));
      if (!q) { await context.close(); continue; }
      const before = requests.length;
      // The first option is the bar's primary action; any other question has its own button on the stage.
      const first = await page.evaluate(() => window.sovereignty.S.view.steps[4].stage?.first);
      if (first === q.id) await page.click("#turn-primary");
      else {
        // Beside an action the open questions sit in the fold (3.0.0): the person opens it first.
        const fold = `#stage-body details.q-minor:not([open]):has(.question[data-question="${q.id}"]) > summary`;
        if (await page.$(fold)) await page.click(fold);
        await page.click(`#stage-body .question[data-question="${q.id}"] .q-ask-btn`);
      }
      await page.waitForFunction(() => document.querySelector("#stage-body .memo"), null, { timeout: 8000 }).catch(() => {});
      await settle(page);
      const m = await page.evaluate(() => ({
        memo: document.querySelector("#stage-body .memo")?.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") || "",
        outcome: document.querySelector("#stage-body .outcome")?.innerText || "",
        log: [...document.querySelectorAll("#log-list li")].map((l) => l.textContent.trim())
      }));
      expect(name, `${lang} ${id}: the memo becomes a request to clarify the question`, (lang === "en" ? /clarif/i : /Klärung|klären/i).test(m.memo) && m.memo.includes(q.ask.replace(/[\u00a0\u202f]/g, " ").slice(0, 25)), m.memo.slice(0, 300));
      expect(name, `${lang} ${id}: the decision is logged with its time and the question`, m.log.some((l) => /^\S.*\b\d\d:\d\d:\d\d /.test(l) && (lang === "en" ? /clarif/i : /Klärung/i).test(l) && l.replace(/[\u00a0\u202f]/g, " ").includes(q.ask.replace(/[\u00a0\u202f]/g, " ").slice(0, 20))), m.log.join(" | "));
      expect(name, `${lang} ${id}: nothing is sent`, /nothing leaves this page|Nichts verlässt diese Seite|nothing is sent|nichts wird gesendet/i.test(m.outcome + m.memo) && requests.slice(before).every((u) => u.startsWith(server.base)), m.outcome);
      expect(name, `${lang} ${id}: no error`, !errors.length, errors.join(" | "));
      await context.close();
    }
  }
  done("approve-question");
}

// layer-states (SA16-4): a layer without a score says in words whether no blocks were found or blocks were recognised
// with maker and operator not determined; none whose reason names a component says no source names one.
if (wanted("layer-states")) {
  const name = "layer-states";
  const OLD = /Keine Quelle nennt hier einen Baustein|No source names a block here/i;
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    for (const id of ASSESSED) {
      const E = ENG[id][lang];
      for (const step of [1, 2]) {
        await caseAt(page, id, step);
        const rows = await page.$$eval("#stage-body [data-layer][data-status]", (els) => els.map((e) => ({ layer: e.dataset.layer, status: e.dataset.status, text: e.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") })));
        for (const l of LAYERS) {
          const r = rows.find((x) => x.layer === l);
          const inLayer = E.result.blocks.filter((b) => b.layer === l);
          if (E.result.layers[l].score !== null) continue;
          const want = inLayer.length ? "recognised" : r?.status === "not_applicable" ? "not_applicable" : "no_evidence";
          expect(name, `${lang} ${id} step ${step + 1} ${l}: ${{ recognised: "blocks recognised, maker and operator not determined", no_evidence: "no blocks found", not_applicable: "does not apply" }[want]}, in words`, !!r && r.status === want && (r.text.includes(tp(`p.layer.${want}`, null, lang)) || (want === "recognised" && r.text.includes(tp("p.layer.recognised.one", null, lang)))), JSON.stringify(r));
        }
        const all = await page.evaluate(() => document.getElementById("stage-body").innerText);
        expect(name, `${lang} ${id} step ${step + 1}: never "no source names a block here"`, !OLD.test(all));
      }
    }
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("layer-states");
}

// panel-labels (SA18-1): both panels carry a visible label with the same words on all five steps of every case in
// both languages at 1280 × 720; the stage scrolls no further than on main at 63d8638, except where 2.2.0 adds
// required content, listed with its measured scroll in tests/fixtures/scroll-2.2.0.json (TECH_NOTES.md §26).
if (wanted("panel-labels")) {
  const name = "panel-labels";
  const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(APP_ROOT, "tests/fixtures", f), "utf8")); } catch { return null; } };
  // main's stage scroll per step, and the steps where 2.2.0's required content scrolls further, each with the
  // scroll it was measured at and the requirement that adds the content.
  const MAIN = read("scroll-63d8638.json");
  const ADDED = read("scroll-2.2.0.json") || {};
  // Both lists were measured in Chrome 158, 2.2.0's with automatic hyphenation and without it, keeping the larger
  // figure. In that browser a step may scroll 2 px past its listed figure, or 1 px past main's. Another browser
  // wraps a line here and there differently, so there a step may scroll one line further, 24 px: Playwright 1.56's
  // Chromium 141, which the tests run in on GitHub, measured the Online ID's and ePayBL's German Recommend a line
  // longer and NOOTS's a line shorter (TECH_NOTES.md §26).
  const MEASURED_IN = 158;
  const same = Number.parseInt(browser.version(), 10) === MEASURED_IN;
  const slack = same ? { listed: 2, main: 1 } : { listed: 24, main: 24 };
  console.log(`NOTE  panel-labels: the lists were measured in Chrome ${MEASURED_IN}; this browser is ${browser.version()}, so a step may scroll ${same ? "2 px past its listed figure or 1 px past main's" : "one line, 24 px, past either"}`);
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const words = { stage: new Set(), story: new Set() };
    const worse = [];
    for (const id of ENTRIES.map((e) => e.id)) {
      for (let step = 0; step < 5; step++) {
        await caseAt(page, id, step);
        const m = await page.evaluate(() => {
          const lab = (sel) => { const el = document.querySelector(sel); const r = el?.getBoundingClientRect(); return el && r.height > 0 && r.width > 0 && getComputedStyle(el).visibility !== "hidden" ? el.textContent.trim() : null; };
          const s = document.querySelector(".stage");
          // What a different figure in another browser would come from: whether this browser hyphenates German and
          // English right now (a long word in a narrow box, with automatic hyphenation and without), the stage's
          // own height, and the height of each part of the step.
          const hyphenates = (lang) => {
            const d = document.createElement("div");
            d.lang = lang;
            Object.assign(d.style, { position: "absolute", visibility: "hidden", width: "70px", hyphens: "auto", overflowWrap: "normal", wordBreak: "normal" });
            d.textContent = lang === "de" ? "Zertifikatsinfrastruktur" : "internationalization";
            document.body.append(d);
            const auto = d.offsetHeight;
            d.style.hyphens = "manual";
            const manual = d.offsetHeight;
            d.remove();
            return auto !== manual;
          };
          const parts = [...s.querySelectorAll(".stage-body > *")].map((e) => `${e.classList[0] || e.localName} ${Math.round(e.getBoundingClientRect().height)}`).join(", ");
          return { stage: lab(".stage-col > .panel-label"), story: lab(".story > .panel-label"), scroll: s.scrollHeight - s.clientHeight, step: window.sovereignty.S.view.steps[window.sovereignty.S.step].id, client: s.clientHeight, hy: { de: hyphenates("de"), en: hyphenates("en") }, parts };
        });
        expect(name, `${lang} ${id} ${m.step}: both panels carry a visible label`, !!m.stage && !!m.story, JSON.stringify(m));
        words.stage.add(m.stage); words.story.add(m.story);
        const k = `${id}|${m.step}|${lang}`;
        const base = MAIN?.[k];
        const allowed = ADDED[k] ? ADDED[k].px + slack.listed : base + slack.main;
        const how = `[stage ${m.client} px high; hyphenates German ${m.hy.de ? "yes" : "no"}, English ${m.hy.en ? "yes" : "no"}; ${m.parts}]`;
        const over = `${k}: ${m.scroll} vs ${base} on main${ADDED[k] ? `, ${ADDED[k].px} listed` : ""} ${how}`;
        if (base !== undefined && m.scroll > allowed) { worse.push(over); console.log(`OVER  panel-labels: ${over}`); }
        // A step measured more than 2 px from its listed figure either way, or further than main's, is noted.
        else if (ADDED[k] ? Math.abs(m.scroll - ADDED[k].px) > 2 : base !== undefined && m.scroll > base + 1) console.log(`NOTE  panel-labels: ${over}`);
      }
    }
    expect(name, `${lang}: the same words on every step`, words.stage.size === 1 && words.story.size === 1 && [...words.stage][0] === tp("p.panel.result", null, lang) && [...words.story][0] === tp("p.panel.agent", null, lang), JSON.stringify({ stage: [...words.stage], story: [...words.story] }));
    expect(name, `${lang}: main's scroll per step is on file`, !!MAIN && Object.keys(MAIN).length === 180, MAIN ? Object.keys(MAIN).length : "none");
    expect(name, `${lang}: no step scrolls further than on main, or than listed where 2.2.0 adds required content`, !worse.length, worse.slice(0, 6).join(" | "));
    expect(name, `${lang}: every listed step names the requirement that adds its content`, Object.entries(ADDED).filter(([k]) => k.endsWith(`|${lang}`)).every(([, v]) => /^(SA-1[1-7]|V9)/.test(v.why) && v.px > 0), "");
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("panel-labels");
}

// panel-relation (SA18-2): the relation between the panels is said once on screen, at Understand, and in the guide.
if (wanted("panel-relation")) {
  const name = "panel-relation";
  for (const lang of ["en", "de"]) {
    const { context, page, errors } = await open(`lang=${lang}`, { size: [1280, 720] });
    const want = tp("p.panel.relation", null, lang);
    const seen = [];
    for (const id of ["bundid", "serviceportal-nrw", "fit-connect"]) {
      for (let step = 0; step < 5; step++) {
        await caseAt(page, id, step);
        const n = await page.evaluate((w) => [...document.querySelectorAll(".vc-screen__head, .vc-screen__body")].map((e) => e.innerText.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ")).join(" ").split(w).length - 1, want);
        seen.push([id, step, n]);
      }
    }
    expect(name, `${lang}: said once at Understand, nowhere else on the steps`, seen.every(([, step, n]) => n === (step === 0 ? 1 : 0)), JSON.stringify(seen));
    const guide = await page.evaluate((lang) => document.querySelector(`#guide-${lang}`)?.textContent.replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ") || "", lang);
    expect(name, `${lang}: and in the guide`, guide.includes(want), "");
    expect(name, `${lang}: no error`, !errors.length, errors.join(" | "));
    await context.close();
  }
  done("panel-relation");
}

// ---- layout -----------------------------------------------------------------------------------------
if (wanted("layout")) {
  const name = "layout";
  for (const size of [[1920, 1080], [1280, 720]]) {
    for (const theme of ["light", "dark"]) {
      for (const lang of ["en", "de"]) {
        const { context, page, errors } = await open(`lang=${lang}`, { size, theme });
        const where = `${size[0]}×${size[1]} ${theme} ${lang}`;
        const heights = new Set();
        await walk(page, async (stage) => {
          const m = await page.evaluate(() => {
            const over = (el) => el.scrollHeight - el.clientHeight;
            const header = document.querySelector(".vc-screen__head").getBoundingClientRect();
            const band = document.querySelector(".vc-header").getBoundingClientRect();
            const tiles = [...document.querySelectorAll(".kpi")].map((t) => t.getBoundingClientRect());
            const apart = tiles.every((r, i) => i === 0 || r.left >= tiles[i - 1].right - 0.5) && tiles.every((r) => r.top >= header.top - 0.5 && r.bottom <= header.bottom + 0.5 && r.right <= innerWidth + 0.5);
            const cut = [...document.querySelectorAll(".kpi .vc-stat__label, .kpi .vc-stat__value, .kpi .kpi-note, .kpi .kpi-also-line, .brand-name, .lang-option, .guide-open:not([hidden]), #mode-tag, .vc-step__label, #turn-primary, #case-name, .overview-open")].filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1).map((el) => el.className || el.id);
            const wide = [...document.querySelectorAll(".vc-header *, .vc-screen__head *, .vc-screen__body *, .vc-turn *, .vc-screen__foot *")].filter((el) => {
              const r = el.getBoundingClientRect();
              if (!r.width || el.closest(".vc-tooltip, [popover], dialog")) return false;
              return r.right > innerWidth + 1;
            }).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
            const small = [...document.querySelectorAll("button, a[href], select, input")].filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && !el.closest("dialog:not([open]), [popover]:not(:popover-open), .vc-skip-link, .src, .research") && (r.width < 24 || r.height < 24);
            }).map((el) => (el.getAttribute("aria-label") || el.textContent).trim().slice(0, 20));
            const bar = document.getElementById("turn").getBoundingClientRect();
            return { page: document.scrollingElement.scrollHeight - innerHeight, stage: over(document.querySelector(".stage")), story: over(document.querySelector(".story")), header: Math.round(band.height), apart, cut, wide: [...new Set(wide)].slice(0, 4), small: small.slice(0, 4), bar: bar.bottom <= innerHeight + 0.5 && bar.top >= 0 };
          });
          heights.add(m.header);
          // 2.2.0: at Recommend the comparable services may scroll below the decision; every option above them,
          // doing nothing included, shows in full (Vici's prototype brief).
          const options = stage.startsWith("recommend, the lever") ? await page.evaluate(() => {
            const s = document.querySelector(".stage").getBoundingClientRect();
            const els = [...document.querySelectorAll("#stage-body .levers > .lever, #stage-body .q-list > .question")].filter((e) => !e.closest(".q-minor"));
            return { n: els.length, out: els.filter((e) => { const r = e.getBoundingClientRect(); return r.top < s.top - 0.5 || r.bottom > s.bottom + 0.5; }).map((e) => e.textContent.trim().slice(0, 30)) };
          }) : null;
          expect(name, `${where}, ${stage}: no page scroll; the story fits, and the stage${options ? "'s options" : ""} too`, m.page <= 0 && m.story <= 1 && (options ? options.n >= 2 && !options.out.length : m.stage <= 1), JSON.stringify({ page: m.page, stage: m.stage, story: m.story, options }));
          expect(name, `${where}, ${stage}: the tiles apart and inside the screen's head; no label, value or button cut`, m.apart && !m.cut.length, m.cut.join(", "));
          expect(name, `${where}, ${stage}: nothing wider than the window; the bar in view`, !m.wide.length && m.bar, m.wide.join(", "));
          expect(name, `${where}, ${stage}: every target at least 24 px`, !m.small.length, m.small.join(", "));
          if (theme === "light" && lang === "en") await page.screenshot({ path: path.join(OUT, `layout-${size[0]}-${stage.replace(/\W+/g, "-")}.png`) });
        });
        expect(name, `${where}: the band keeps its height through the case`, heights.size === 1, [...heights].join(", "));
        expect(name, `${where}: no error`, !errors.length, errors.join(" | "));
        await context.close();
      }
    }
  }
  done("layout");
}

await browser.close();
await server.close();
if (failures.length) {
  console.log(failures.map((f) => `FAIL  ${f}`).join("\n"));
  console.log(`\n${failures.length} of ${checks} checks failed (${ran.join(", ")}). Screenshots: ${OUT}`);
  process.exit(1);
}
console.log(`${checks} checks passed (${ran.join(", ")}).`);
console.log(`SHOWCASE ${ran.join(" ")} OK`);
