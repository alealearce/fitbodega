// The headers every public agent GET route sends.
export const AGENT_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
};

export function agentJson(body: unknown, status = 200, type = "application/json") {
  return new Response(JSON.stringify(body), { status, headers: { ...AGENT_HEADERS, "Content-Type": type } });
}
