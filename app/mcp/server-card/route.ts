// MCP Server Card (SEP-2127), at the location the spec reserves: <mcp url>/server-card.
import { agentJson } from "@/lib/agent/http";
import { AGENT_DESCRIPTION, AGENT_VERSION, ENDPOINTS, SERVER_INFO, SUPPORTED_VERSIONS } from "@/lib/agent/meta";
import { SITE } from "@/lib/config/site";

export const dynamic = "force-static";

export function GET() {
  return agentJson(
    {
      $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
      name: "com.fitbodega/directory",
      version: AGENT_VERSION,
      title: SERVER_INFO.title,
      description: AGENT_DESCRIPTION,
      websiteUrl: SITE.url,
      remotes: [{ type: "streamable-http", url: ENDPOINTS.mcp, supportedProtocolVersions: SUPPORTED_VERSIONS }],
    },
    200,
    "application/mcp-server-card+json",
  );
}
