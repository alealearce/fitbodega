// Runs before every build (npm "prebuild"). Refuses an unescaped
// JSON.stringify inside dangerouslySetInnerHTML: a listing name holding
// "</script>" would end the script tag and run as code on the page.
// Use safeJsonLd() from lib/jsonLd.ts instead. Added 2026-12-12.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RAW = /__html:\s*JSON\.stringify\(/g;
const bad = [];
function walk(dir) {
  let entries = [];
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(t|j)sx?$/.test(name)) continue;
    const src = readFileSync(p, "utf8");
    for (const m of src.matchAll(RAW)) {
      const rest = src.slice(m.index);
      const line = src.slice(0, m.index).split("\n").length;
      // allowed only when escaped on the same line: JSON.stringify(x).replace(...)
      if (!/^[^\n]*\)\.replace\(/.test(rest)) bad.push(`${p}:${line}`);
    }
  }
}
["app", "components", "lib"].forEach(walk);
if (bad.length) {
  console.error("Unescaped JSON in a <script>; use safeJsonLd() from lib/jsonLd.ts:\n" + bad.join("\n"));
  process.exit(1);
}
