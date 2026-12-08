// Gate oracle for the Vici 2.0 rebuild (3.0.0): Vici's own browser test of the How it works guide
// (ViciDesign scripts/check-guide-render.mjs) on this page, served from this checkout: it opens on start, once
// per tab, not on a reload, ?guide=0 and ?guide=present, its chapters, its rail, and focus back where it was.
// Ends on Vici's GUIDE BEHAVIOUR OK. Usage: node history/guide-check.mjs
import { spawn } from "node:child_process";
import path from "node:path";
import { APP_ROOT, serveStatic, viciDir } from "../tests/lib/harness.mjs";

const dir = viciDir();
if (!dir) { console.log("FAIL  no ViciDesign checkout in VICI_DIR or ../ViciDesign"); process.exit(1); }
const server = await serveStatic(APP_ROOT, 8600 + Math.floor(Math.random() * 300));
const code = await new Promise((resolve) => {
  const c = spawn(process.execPath, [path.join(dir, "scripts", "check-guide-render.mjs"), server.base], { cwd: dir, env: process.env, stdio: ["ignore", "inherit", "inherit"] });
  c.on("close", resolve);
});
await server.close();
process.exit(code);
