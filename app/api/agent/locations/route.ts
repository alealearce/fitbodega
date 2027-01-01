import { listLocations } from "@/lib/agent";
import { agentJson } from "@/lib/agent/http";

export const dynamic = "force-static";

export function GET() {
  return agentJson({ locations: listLocations() });
}
