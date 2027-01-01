// Names, versions and addresses the agent surfaces share (MCP, REST, openapi,
// the discovery cards and llms.txt), so they cannot disagree.
import { SITE } from "@/lib/config/site";

export const AGENT_VERSION = "1.0.0";

export const TOOL_NAMES = [
  "search_listings",
  "get_listing",
  "list_types",
  "list_locations",
  "get_site_info",
] as const;

export const REST_ROUTES = [
  "/api/agent/listings",
  "/api/agent/listings/{slug}",
  "/api/agent/types",
  "/api/agent/locations",
  "/api/agent/site",
] as const;

export const ENDPOINTS = {
  mcp: `${SITE.url}/mcp`,
  openapi: `${SITE.url}/openapi.json`,
  llms: `${SITE.url}/llms.txt`,
};

/** MCP revisions the server answers. The first is per-request (no handshake). */
export const MODERN_VERSION = "2026-07-28";
export const LEGACY_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;
export const SUPPORTED_VERSIONS: readonly string[] = [MODERN_VERSION, ...LEGACY_VERSIONS];

export const SERVER_INFO = { name: "fitbodega", title: "FitBodega Directory", version: AGENT_VERSION };

export const AGENT_DESCRIPTION =
  "Search FitBodega's fitness rankings and its listed gyms, trainers and recovery spaces.";
