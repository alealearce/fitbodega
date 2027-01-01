// Domain-level MCP discovery: an AI Catalog that points at the server card.
import { agentJson } from "@/lib/agent/http";
import { ENDPOINTS } from "@/lib/agent/meta";

export const dynamic = "force-static";

export function GET() {
  return agentJson(
    {
      specVersion: "1.0",
      entries: [
        {
          identifier: "urn:air:fitbodega.com:mcp:directory",
          type: "application/mcp-server-card+json",
          url: `${ENDPOINTS.mcp}/server-card`,
        },
      ],
    },
    200,
    "application/ai-catalog+json",
  );
}
