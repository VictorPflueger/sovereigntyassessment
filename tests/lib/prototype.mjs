// What differs between the prototypes in the shared Vici tests (tests/tokens.mjs, tests/hexagon.mjs
// and tests/page-icon.mjs). Those files are the same in Rebate Hunter, Navigator, the Timetable
// Translator, Repack Pilot and this app; this file is the one place that is not. Everything here is
// Sovereignty Assessment's. Brought to Vici 2.0 in 3.0.0.

/** The prototype's name, as on its page and on its card on Victor's website. */
export const NAME = "Sovereignty Assessment";

/**
 * Colour pairs only this prototype draws (the shared shell's pairs are in tests/tokens.mjs):
 * [what, foreground token, background token, kind]. kind "text" needs 4.5:1, "mark" (a line, an icon,
 * a control's border, a bar) 3:1 (WCAG 2.2, 1.4.3 and 1.4.11). Tokens are Vici's, without "--vc-".
 */
export const COLOUR_PAIRS = [
  // Score and Your review: each block's level in a square on Vici's diverging scale, with its number,
  // so nothing reads by colour alone.
  ["Levels: level 0, its number on the fill", "text-inverse", "div-1", "text"],
  ["Levels: level 1, its number on the fill", "text", "div-3", "text"],
  ["Levels: level 2, its number on the fill", "text", "div-4", "text"],
  ["Levels: level 3, its number on the fill", "text", "div-5", "text"],
  ["Levels: level 4, its number on the fill", "text-inverse", "div-7", "text"],
  // Level 2 and an unknown level sit close to the page, so an outline keeps them in view.
  ["Levels: the outline of level 2 and of an unknown level, in a layer's row", "border-strong", "surface", "mark"],
  ["Levels: the outline of level 2 and of an unknown level, on the page", "border-strong", "bg", "mark"],
  ["Levels: an unknown level's question mark", "text-muted", "surface", "text"],
  ["Levels: a provisional level's dashed outline", "text", "surface", "mark"],
  // The two exhibits on the page: their words, captions, sources and panel labels.
  ["Text on the page", "text", "bg", "text"],
  ["An exhibit's number, its source line and a panel's label", "text-muted", "bg", "text"],
  ["Essential, the weakest block and the lowest level, named in merlot on the rows", "accent-text", "surface", "text"],
  // The agent: its words in Vici's AI callout, the service as it recorded it, its actions and memo.
  ["The agent's words on its info tint", "text", "info-bg", "text"],
  ["The agent's note (replayed or live) on its tint", "info-text", "info-bg", "text"],
  ["What the agent found: its frame", "info-solid", "surface", "mark"],
  // The decision bar: its title and words on Vici's quiet fill, its ink rule.
  ["Your turn: its words on the bar's fill", "text", "bg-subtle", "text"],
  ["Your turn: what the agent does, on the bar's fill", "text-muted", "bg-subtle", "text"],
  ["Your turn: the bar's ink rule", "text", "bg", "mark"],
  // The claim's figure under the highlighter.
  ["The claim's figure on the highlighter", "text", "highlight", "text"],
  // The key figures: a share of blocks at risk turns red; an approved action's note is ink.
  ["A key figure at risk: its value", "danger-text", "bg", "text"],
  ["A key figure: its label and note", "text-muted", "bg", "text"],
  ["An approved action or question: its frame on the green tint", "success-text", "success-bg", "text"]
];

/**
 * Colours that must stay apart, beyond the shared ones in tests/tokens.mjs: [what, token, token].
 * The test reports how far apart they stay under colour-vision deficiency; it does not fail on them.
 * The levels carry their number too, so a pair that comes close still reads.
 */
export const SEPARATIONS = [
  ["Level 0 vs level 1", "div-1", "div-3"],
  ["Level 1 vs level 2", "div-3", "div-4"],
  ["Level 2 vs level 3", "div-4", "div-5"],
  ["Level 3 vs level 4", "div-5", "div-7"]
];

/**
 * The hexagon test's tour of the page (tests/hexagon.mjs): the guide that opens by itself, the five
 * steps of the BundID case with every decision taken, the case menu, Run it live, and the German page
 * with its guide. The page has just been opened, without ?guide=0, so the guide opens by itself.
 * visit(name, { settle }) checks the page as it is, settle ms (250) after the step.
 */
export async function hexagonTour(page, visit) {
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await page.waitForSelector("#guide-en[open]", { timeout: 10000 });
  await visit("the guide, opened by itself");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#guide-en[open]", { state: "detached", timeout: 5000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector("dialog[open]"), null, { timeout: 5000 });
  await page.keyboard.press("1");
  await visit("1 Understand");
  for (const [key, name] of [["2", "2 Research"], ["3", "3 Score"], ["4", "4 Your review"]]) {
    await page.keyboard.press(key);
    await visit(name, { settle: 200 });
  }
  await page.click("#turn-primary");
  await visit("4 Your review, confirmed", { settle: 200 });
  await page.keyboard.press("5");
  await visit("5 Recommend, the lever");
  await page.click("#turn-primary");
  await visit("5 Recommend, the memo");
  await page.click("#turn-primary");
  await visit("5 Recommend, done");
  await page.click("#case-button");
  await page.waitForSelector("#case-menu:popover-open", { timeout: 5000 });
  await visit("the case menu", { settle: 150 });
  await page.keyboard.press("Escape");
  await page.click("#start");
  await page.waitForSelector("#start-dialog[open]", { timeout: 5000 });
  await visit("Run it live");
  await page.keyboard.press("Escape");
  await page.click('.lang-option[data-lang="de"]');
  await page.waitForSelector('html[lang="de"]', { timeout: 5000 });
  await visit("the German page");
  await page.click('[data-vc-guide-open="guide-de"]');
  await page.waitForSelector("#guide-de[open]", { timeout: 5000 });
  await visit("the German guide");
  await page.keyboard.press("Escape");
}

/**
 * The page icon (tests/page-icon.mjs): the icon and kind of this prototype's card on Victor's website
 * (VictorPflueger/VIP, data/prototypes.js), and favicon.svg exactly: that icon, as Vici 2.0 draws it,
 * on the merlot tile of Vici's own favicon, drawn for small sizes. Vici 2.0 has no hexagon cell, and it
 * renamed 1.x's honeycomb to grid; the card already shows grid. The band and the loading screen show the
 * icon itself beside the name.
 */
export const PAGE_ICON = {
  icon: "grid",
  kind: "prototype",
  path: "M3.5 3.5 H10.5 V10.5 H3.5 Z M13.5 3.5 H20.5 V10.5 H13.5 Z M3.5 13.5 H10.5 V20.5 H3.5 Z M13.5 13.5 H20.5 V20.5 H13.5 Z",
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- Sovereignty Assessment's page icon: Vici 2.0's grid icon, the icon of its card on Victor
       Pflüger's website (VictorPflueger/VIP, data/prototypes.js), on the merlot tile of Vici's own
       favicon (#250010, its icon in cream #f3ebe7). Drawn larger and bolder than in the band so that
       it still reads at 16 px. -->
  <path d="M0 0H120V120H0Z" fill="#250010"/>
  <g transform="translate(7.2 7.2) scale(4.4)" fill="none" stroke="#f3ebe7" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="miter">
    <path d="M3.5 3.5 H10.5 V10.5 H3.5 Z M13.5 3.5 H20.5 V10.5 H13.5 Z M3.5 13.5 H10.5 V20.5 H3.5 Z M13.5 13.5 H20.5 V20.5 H13.5 Z"/>
  </g>
</svg>
`
};
