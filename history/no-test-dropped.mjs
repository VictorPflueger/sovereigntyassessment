// Gate oracle G4 for the Vici 2.0 rebuild (3.0.0): no test of 2.2.0 was dropped.
// Against 2.2.0's tree (main, cf8f9bc) it compares: the test files, run-all's suites, and every named case a
// suite runs (wanted("x"), runs("x"), the names in a CASES list and in a `for (const [name …] of [["x" …`
// loop). Each of 2.2.0's must still be there, but for the cases REPLACED names, each with its successor and
// the reason. A case may not be switched off (`&& false`, `.skip`).
// Control: the same comparison against a copy of the current files with one case removed must report it.
// Prints NO TEST DROPPED. Usage: node history/no-test-dropped.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const BASE = "cf8f9bc";
const REPLACED = {
  "tests/showcase.mjs:play": { by: "tests/showcase.mjs:still", why: "Play walked the steps by itself; Vici 2.0 bans auto-advance, so the case now proves that nothing moves without a click or key" }
};

const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8" });
const oldFiles = git("ls-tree", "--name-only", BASE, "tests/").split("\n").filter((f) => f.endsWith(".mjs"));
const readOld = (f) => git("show", `${BASE}:${f}`);
const readNew = (f) => (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), "utf8") : null);

/** The named cases in one test file's source. */
function cases(src) {
  const out = new Set();
  for (const m of src.matchAll(/\b(?:wanted|runs)\("([a-z0-9-]+)"\)/g)) out.add(m[1]);
  for (const m of src.matchAll(/\bCASES\s*=\s*\[([^\]]*)\]/g)) for (const n of m[1].matchAll(/"([a-z0-9-]+)"/g)) out.add(n[1]);
  for (const m of src.matchAll(/for \(const \[name[^\]]*\] of \[((?:\["[a-z0-9-]+"[^\]]*\],?\s*)+)\]/g)) for (const n of m[1].matchAll(/\["([a-z0-9-]+)"/g)) out.add(n[1]);
  return out;
}
const suites = (src) => new Set([...src.matchAll(/\{ id: "([a-z0-9-]+)"/g)].map((m) => m[1]));

function compare(readNow) {
  const lost = [];
  for (const f of oldFiles) {
    const now = readNow(f);
    if (now === null) { lost.push(`${f} is gone`); continue; }
    const before = cases(readOld(f));
    const after = cases(now);
    for (const c of before) {
      if (after.has(c)) continue;
      const r = REPLACED[`${f}:${c}`];
      if (r && after.has(r.by.split(":")[1])) continue;
      lost.push(`${f}: case "${c}" is gone`);
    }
    if (/wanted\("[a-z0-9-]+"\)\s*&&\s*false|\.skip\(/.test(now)) lost.push(`${f} switches a case off`);
  }
  const rs = suites(readNow("tests/run-all.mjs") || "");
  for (const s of suites(readOld("tests/run-all.mjs"))) if (!rs.has(s)) lost.push(`run-all: suite "${s}" is gone`);
  return lost;
}

const problems = [];
// The control: drop the "keep" case from showcase in a copy; the comparison must notice.
const planted = compare((f) => { const s = readNew(f); return f === "tests/showcase.mjs" && s ? s.replace(/wanted\("keep"\)/g, 'wanted("kept-elsewhere")') : s; });
if (!planted.some((p) => /case "keep" is gone/.test(p))) problems.push(`the control was not caught (${planted.join("; ")})`);
else console.log("PASS  control: a removed case is caught");

const lost = compare(readNew);
problems.push(...lost);
const counted = oldFiles.reduce((n, f) => n + cases(readOld(f)).size, 0);
console.log(`${oldFiles.length} test files and ${counted} named cases of 2.2.0 compared; replaced: ${Object.entries(REPLACED).map(([k, v]) => `${k} by ${v.by} (${v.why})`).join("; ")}`);
for (const p of problems) console.log(`FAIL  ${p}`);
if (problems.length) process.exit(1);
console.log("NO TEST DROPPED");
