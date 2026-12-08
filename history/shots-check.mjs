// Gate oracle G10: the pull request's screenshots exist: Recommend of BundID at 1920 × 1080, 1280 × 720 and
// 375 px wide (full page), light and dark, each a PNG of the size it claims, taken at Recommend.
// Control: a missing size is reported. Prints SHOTS OK <n>. Usage: node history/shots-check.mjs [folder]
import fs from "node:fs";
import path from "node:path";

const DIR = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), "screenshots");
const WANT = ["1920x1080", "1280x720", "375"].flatMap((s) => ["light", "dark"].map((t) => [`recommend-${s}-${t}.png`, s]));
const size = (f) => { const b = fs.readFileSync(f); return b.toString("ascii", 1, 4) === "PNG" ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
function check(files) {
  const out = [];
  for (const [name, s] of WANT) {
    if (!files.includes(name)) { out.push(`${name} is missing`); continue; }
    const wh = size(path.join(DIR, name));
    const [w, h] = s === "375" ? [375, null] : s.split("x").map(Number);
    if (!wh || wh[0] !== w || (h && wh[1] !== h) || (!h && wh[1] < 812)) out.push(`${name} is ${wh ? wh.join("x") : "not a PNG"}`);
  }
  return out;
}
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR) : [];
const control = check(files.filter((f) => f !== "recommend-375-dark.png"));
if (!control.some((p) => /recommend-375-dark\.png is missing/.test(p))) { console.log("FAIL  the control was not caught"); process.exit(1); }
console.log("PASS  control: a missing screenshot is caught");
const problems = check(files);
for (const p of problems) console.log(`FAIL  ${p}`);
if (problems.length) process.exit(1);
console.log(`SHOTS OK ${WANT.length}`);
