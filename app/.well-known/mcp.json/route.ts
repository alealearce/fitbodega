import { agentJson } from "@/lib/agent/http";
import { AGENT_DESCRIPTION, AGENT_VERSION, ENDPOINTS, SERVER_INFO, TOOL_NAMES } from "@/lib/agent/meta";

export const dynamic = "force-static";

export function GET() {
  return agentJson({
    name: SERVER_INFO.name,
    version: AGENT_VERSION,
    description: AGENT_DESCRIPTION,
    endpoint: ENDPOINTS.mcp,
    transport: "streamable-http",
    tools: TOOL_NAMES,
    openapi: ENDPOINTS.openapi,
  });
}
