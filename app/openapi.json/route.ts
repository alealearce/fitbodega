import { agentJson } from "@/lib/agent/http";
import { openApi } from "@/lib/agent/openapi";

export const dynamic = "force-static";

export function GET() {
  return agentJson(openApi());
}
