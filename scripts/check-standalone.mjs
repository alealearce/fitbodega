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
// The only API routes: all read files in this repo. "agent" is the public
// read-only search for AI agents (see scripts/check-agent.mjs).
const ALLOWED_API = new Set(["health", "stats", "agent"]);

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
    if (!ALLOWED_API.has(name)) problems.push(`app/api/${name} is a new API route; the site has only health, stats and agent`);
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

// Business listings: owners were told these addresses are live (the directory
// delete of 2026-12-21 broke that once). Each needs the fields the page reads,
// a known type, its photos on disk, and no owner email in a public repo.
{
  const listings = JSON.parse(readFileSync("data/listings.json", "utf8"));
  const seen = new Set();
  for (const l of listings) {
    const at = `listing ${l.slug ?? "(no slug)"}`;
    for (const f of ["slug", "type", "name", "description", "listed"]) if (!l[f]) problems.push(`${at}: no ${f}`);
    if (!["gym", "recovery", "trainer"].includes(l.type)) problems.push(`${at}: type "${l.type}" has no route`);
    if (!/^[a-z0-9-]+$/.test(l.slug ?? "")) problems.push(`${at}: slug must be lower-case letters, digits and hyphens`);
    if (seen.has(l.slug)) problems.push(`${at}: listed twice`);
    seen.add(l.slug);
    if ("email" in l || /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(JSON.stringify(l))) problems.push(`${at}: holds an email address; the repo is public`);
    for (const u of [...(l.images ?? []), ...(l.logo ? [l.logo] : [])]) {
      if (!u.startsWith("/listings/") || !existsSync(join("public", u))) problems.push(`${at}: photo ${u} is not in public/listings`);
    }
  }
}

// Listing pages link to the business with followed links.
if (/rel=["'][^"']*nofollow/.test(readFileSync("components/listings/ListingPage.tsx", "utf8"))) {
  problems.push("components/listings/ListingPage.tsx: a link to a listed business is nofollow; owners were promised a followed link");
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
