// G2's oracle: Vici's page check (check-page.mjs from the pinned ViciDesign) on index.html, the language file the
// one allowed to keep a choice. Every check must pass but one: the short forms. Vici's shortFormProblems() reads
// the page as served in one pass with no glossary, so on this page it flags two kinds of words that are not short
// forms left unexplained, and both go on the "For Vici" list:
//   compound  a German compound noun whose parts are each a plain word or a short form Vici allows: Nicht-EU-
//             Kontrolle, KI-Agent, Live-Lauf, IT-Dienstleister. The token takes the hyphens in and counts capitals.
//   glossary  a term whose first use on the page is the guide's own glossary table, where the row beside it
//             writes it out: AKDB | Anstalt für Kommunale Datenverarbeitung in Bayern. The check knows only
//             "AKDB (…)" in brackets.
//   allowed   a word on the allow list of the prototype's own glossary (data/glossary.js), such as ID: check-page
//             takes no allow list from the page, and Vici's own list lacks it.
// Any other short-form line fails this oracle, as does any other failed check. The script prints every
// exception it accepts, so the pull request can list them, and plants one genuine short form to prove it still
// catches one. Ends on PAGE CHECK OK.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT, viciDir } from "../tests/lib/harness.mjs";

const VICI = viciDir();
if (!VICI) { console.log("FAIL  no ViciDesign checkout at ../ViciDesign or VICI_DIR"); process.exit(1); }
const CHECK = path.join(VICI, "integrations/claude/skills/vici/scripts/check-page.mjs");
const ALLOW = new Set(["EU", "USA", "US", "UK", "KI", "AI", "IT", "GmbH", "AG", "SE", "KG", "OK"]);
const box = { window: {} };
vm.runInNewContext(readFileSync(path.join(APP_ROOT, "data/glossary.js"), "utf8"), box);
const OWN_ALLOW = new Set(box.window.SA_GLOSSARY.allow || []);
const caps = (w) => (w.match(/[A-ZÄÖÜ]/g) || []).length;

/** Runs Vici's check on a page folder and sorts its lines. */
function classify(root) {
  const r = spawnSync(process.execPath, [CHECK, path.join(root, "index.html"), "--vici", VICI, "--storage-allow", "js/lang.js"], { encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  const html = readFileSync(path.join(root, "index.html"), "utf8");
  const tables = [...html.matchAll(/<table class="[^"]*\bglossary\b[\s\S]*?<\/table>/g)].map((m) => [m.index, m.index + m[0].length]);
  const failedChecks = [...out.matchAll(/^✗ ([^:\n]+)/gm)].map((m) => m[1].trim());
  const accepted = [];
  const genuine = [];
  for (const m of out.matchAll(/^ {4}short form "([^"]+)" isn't written out where it first appears/gm)) {
    const word = m[1];
    const parts = word.split(/[-.]/).filter(Boolean);
    if (OWN_ALLOW.has(word) && !ALLOW.has(word)) { accepted.push(`allowed   ${word}`); continue; }
    if (parts.length > 1 && parts.every((p) => caps(p) <= 1 || ALLOW.has(p))) { accepted.push(`compound  ${word}`); continue; }
    // Its first use in the page's text: inside a glossary table, the row explains it.
    const text = html.replace(/<!--[\s\S]*?-->/g, (c) => " ".repeat(c.length)).replace(/<(script|style|code|q|blockquote|cite)\b[\s\S]*?<\/\1>/gi, (c) => " ".repeat(c.length)).replace(/<[^>]+>/g, (c) => " ".repeat(c.length));
    const re = new RegExp(`(?<![\\p{L}\\p{N}]|[\\p{L}\\p{N}][-.])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}]|[-.][\\p{L}\\p{N}])`, "u");
    const at = text.search(re);
    if (at >= 0 && tables.some(([a, b]) => at >= a && at < b)) { accepted.push(`glossary  ${word}`); continue; }
    genuine.push(word);
  }
  const otherFailed = failedChecks.filter((c) => c !== "short forms");
  return { out, accepted, genuine, otherFailed, passed: /PAGE OK/.test(out) };
}

// Control: one genuine short form planted in the claim must fail.
const tmp = mkdtempSync(path.join(tmpdir(), "sa-page-check-"));
cpSync(APP_ROOT, tmp, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules|history[\\/]screenshots)([\\/]|$)/.test(src) });
const planted = path.join(tmp, "index.html");
writeFileSync(planted, readFileSync(planted, "utf8").replace(/(<h1 class="vc-claim"[^>]*>)/, "$1QZXW "));
const control = classify(tmp);
rmSync(tmp, { recursive: true, force: true });
const controlOk = control.genuine.includes("QZXW");
console.log(`${controlOk ? "PASS" : "FAIL"}  control: a planted short form (QZXW) in the claim is caught`);

const r = classify(APP_ROOT);
console.log(r.out.split("\n").filter((l) => /^[✓✗]/.test(l)).join("\n"));
for (const a of r.accepted) console.log(`ACCEPTED  ${a}`);
for (const g of r.genuine) console.log(`FAIL  short form "${g}" is not written out where it first appears`);
for (const c of r.otherFailed) console.log(`FAIL  Vici's check "${c}" failed`);
const ok = controlOk && !r.genuine.length && !r.otherFailed.length;
console.log(`${r.accepted.length} short-form lines accepted (${r.accepted.filter((a) => a.startsWith("compound")).length} German compounds, ${r.accepted.filter((a) => a.startsWith("glossary")).length} first used in the glossary table, ${r.accepted.filter((a) => a.startsWith("allowed")).length} on the glossary's allow list), ${r.genuine.length} genuine, ${r.otherFailed.length} other checks failed; Vici's own verdict: ${r.passed ? "PAGE OK" : "short forms only"}`);
if (ok) console.log("PAGE CHECK OK");
process.exit(ok ? 0 : 1);
