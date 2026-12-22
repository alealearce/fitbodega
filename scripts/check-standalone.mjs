// Runs before every build (npm "prebuild"). FitBodega went standalone in
// December 2026: no database, no email service, no AI calls, no scheduled
// jobs, no forms. This check fails the build if any of that comes back by
// accident, so a monthly bill cannot return without someone deciding it.
// To bring a service back on purpose, edit the lists below in the same change.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const BANNED_PACKAGES = ["@supabase/", "@anthropic-ai/", "resend", "stripe", "openai", "@vercel/postgres", "@vercel/kv"];
const BANNED_IN_CODE = [
  [/from\s+["']@supabase\//, "imports Supabase"],
  [/from\s+["']@anthropic-ai\//, "imports the Anthropic SDK"],
  [/from\s+["'](resend|stripe|openai)["']/, "imports a paid service"],
  [/process\.env\.[A-Z_]*(SUPABASE|ANTHROPIC|RESEND|STRIPE|OPENAI|BLOTATO)/, "reads a service key"],
  [/supabase\.co|api\.anthropic\.com|api\.resend\.com|api\.stripe\.com/, "calls a service by address"],
];
// The only API routes: both are static and read files in this repo.
const ALLOWED_API = new Set(["health", "stats"]);

const problems = [];

function walk(dir, fn) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, fn);
    else fn(p);
  }
}

for (const root of ["app", "components", "lib"]) {
  walk(root, (p) => {
    if (!/\.(t|j)sx?$/.test(p)) return;
    const src = readFileSync(p, "utf8");
    for (const [re, why] of BANNED_IN_CODE) {
      const m = src.match(re);
      if (m) problems.push(`${p}:${src.slice(0, m.index).split("\n").length} ${why}`);
    }
  });
}
if (existsSync("middleware.ts")) {
  const src = readFileSync("middleware.ts", "utf8");
  for (const [re, why] of BANNED_IN_CODE) if (re.test(src)) problems.push(`middleware.ts ${why}`);
}

if (existsSync("app/api")) {
  for (const name of readdirSync("app/api")) {
    if (!ALLOWED_API.has(name)) problems.push(`app/api/${name} is a new API route; the site has only health and stats`);
  }
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
  if (BANNED_PACKAGES.some((b) => (b.endsWith("/") ? dep.startsWith(b) : dep === b))) {
    problems.push(`package.json lists ${dep}`);
  }
}

if (existsSync("vercel.json")) {
  const crons = JSON.parse(readFileSync("vercel.json", "utf8")).crons ?? [];
  if (crons.length) problems.push(`vercel.json has ${crons.length} scheduled job(s); the site has none`);
}

// Every post must be readable from files: no post image may point at the old database.
const posts = JSON.parse(readFileSync("data/journal/posts.json", "utf8"));
if (!posts.length) problems.push("data/journal/posts.json is empty");
for (const p of posts) {
  const local = [p.cover_image, ...(String(p.content ?? "").match(/(?:src=["']|\]\()(\/[^"')\s]+\.(?:png|jpe?g|webp|gif|svg))/g) ?? [])
    .map((m) => m.replace(/^(src=["']|\]\()/, ""))]
    .filter((u) => typeof u === "string" && u.startsWith("/"));
  for (const u of local) {
    if (!existsSync(join("public", decodeURIComponent(u.split("?")[0])))) problems.push(`post ${p.slug}: image ${u} is not in public/`);
  }
}

// Every photo named in lib/photos.ts must be in public/photos in both sizes,
// so a page can never ship with an empty frame.
{
  const reg = readFileSync("lib/photos.ts", "utf8");
  for (const [, id] of reg.matchAll(/id:\s*"([^"]+)"/g)) {
    for (const w of [900, 2000]) {
      const f = join("public", "photos", `${id}-${w}.webp`);
      if (!existsSync(f)) problems.push(`${f} is listed in lib/photos.ts but missing`);
    }
  }
  if (/images\.unsplash\.com/.test(reg)) problems.push("lib/photos.ts loads a photo from another site; copy it into public/photos");
}

if (problems.length) {
  console.error("FitBodega is a standalone site (see scripts/check-standalone.mjs):\n" + problems.join("\n"));
  process.exit(1);
}
console.log(`standalone check: ok (${posts.length} posts, no outside services)`);
