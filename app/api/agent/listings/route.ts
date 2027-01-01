import { parseSearchArgs, searchListings } from "@/lib/agent";
import { agentJson } from "@/lib/agent/http";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const parsed = parseSearchArgs(Object.fromEntries(new URL(request.url).searchParams));
  if ("error" in parsed) return agentJson({ error: parsed.error }, 400);
  return agentJson(searchListings(parsed.args));
}
