// Runs before every build (npm "prebuild"). The site is built to be read by
// agents: POST /mcp, /api/agent/*, /openapi.json. This fails the build when one
// of those goes missing or the search stops returning rows.
import { existsSync, readFileSync } from "node:fs";
import { require as tsRequire } from "tsx/cjs/api";

const problems = [];
const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : (problems.push(`${f} is missing`), ""));
const need = (f, text, what) => {
  if (!read(f).includes(text)) problems.push(`${f}: no ${what ?? text}`);
};

for (const name of ["search_listings", "get_listing", "list_types", "list_locations", "get_site_info"]) {
  need("app/mcp/route.ts", `name: "${name}"`, `tool ${name}`);
}
for (const f of [
  "app/api/agent/listings/route.ts",
  "app/api/agent/listings/[slug]/route.ts",
  "app/api/agent/types/route.ts",
  "app/api/agent/locations/route.ts",
  "app/api/agent/site/route.ts",
  "app/openapi.json/route.ts",
]) need(f, "GET", "GET handler");
need("app/api/health/route.ts", "agent:", "agent check");
for (const path of ["/api/agent/", "/mcp", "/openapi.json"]) need("app/robots.ts", `'${path}'`, `Allow line for ${path}`);
// Without this the locale middleware sends /mcp to a page that does not exist.
need("middleware.ts", "mcp", "exclusion for /mcp");

try {
  // tsx loads the TypeScript core and its "@/" paths.
  const agent = tsRequire("../lib/agent/index.ts", import.meta.url);
  const { total, results } = agent.searchListings({ limit: 1 });
  if (!total || !results.length) problems.push("searchListings returns no rows");
  for (const t of agent.listTypes()) {
    if (!agent.searchListings({ type: t.id }).total) problems.push(`type ${t.id} returns no rows`);
  }
} catch (e) {
  problems.push(`lib/agent does not load: ${e.message}`);
}

if (problems.length) {
  console.error("check-agent:\n" + problems.join("\n"));
  process.exit(1);
}
console.log("check-agent: ok");
