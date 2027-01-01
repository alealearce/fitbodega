// MCP over Streamable HTTP: stateless, plain JSON, read-only, no session.
// Answers both eras of the protocol (modelcontextprotocol.io/specification):
// per-request metadata (2026-07-28, server/discover) and the older
// initialize handshake (2025-03-26 to 2025-11-25).
// No Origin check: the data is public and any page may read it.
import { getListing, getSiteInfo, listLocations, listTypes, parseSearchArgs, searchListings, DEFAULT_LIMIT, MAX_LIMIT, MAX_QUERY } from "@/lib/agent";
import { TYPES } from "@/lib/agent/data";
import { LEGACY_VERSIONS, SERVER_INFO, SUPPORTED_VERSIONS } from "@/lib/agent/meta";

export const dynamic = "force-dynamic";

const INSTRUCTIONS =
  "FitBodega is a fitness magazine. Its ranked lists and its listed businesses are both listings here; " +
  "a ranked entry's type is its list id and its rank is in details.rank. Call list_types for the ids, " +
  "search_listings to find entries, get_listing for one. Nothing is for sale and nothing can be written.";

const text = (description: string) => ({ type: "string", maxLength: MAX_QUERY, description });
const NO_ARGS = { type: "object", properties: {}, additionalProperties: false };
const ANNOTATIONS = { readOnlyHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: "search_listings",
    title: "Search listings",
    description:
      "Find gyms, trainers, coaches, athletes, recovery spaces, retreats, run clubs and stores in FitBodega's ranked lists and directory. " +
      "Returns total and a page of listings (name, type, address where the page shows one, website, page URL, rank in details.rank). " +
      "query is one phrase matched as written against name, type, city and short description; narrow with type, city, region or country. " +
      'Example: {"type": "top-100-recovery-spaces", "country": "Germany"}.',
    inputSchema: {
      type: "object",
      properties: {
        query: text("Phrase to match, for example \"sauna\"."),
        type: { type: "string", enum: TYPES.map((t) => t.id), description: "A type id from list_types." },
        city: text("Part of a city name."),
        region: text("State or province as the site writes it, for example \"Tennessee\"."),
        country: text("Country name or two-letter code."),
        limit: { type: "integer", minimum: 1, maximum: MAX_LIMIT, default: DEFAULT_LIMIT },
        offset: { type: "integer", minimum: 0, default: 0 },
      },
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: "get_listing",
    title: "Get one listing",
    description:
      "Read one listing by the slug that search_listings returned: everything its page shows. " +
      'Example: {"slug": "top-100-gyms-crossfit-mayhem"}.',
    inputSchema: {
      type: "object",
      properties: { slug: text("Listing slug.") },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: ANNOTATIONS,
  },
  {
    name: "list_types",
    title: "List types",
    description:
      "The listing types (gym, recovery, trainer) and the ranked lists, each with its id, name, count and page URL. " +
      "Use it before filtering by type. Example: {}.",
    inputSchema: NO_ARGS,
    annotations: ANNOTATIONS,
  },
  {
    name: "list_locations",
    title: "List locations",
    description:
      "Cities and countries with listings, most first (up to 200). Use it to see where the site has coverage. " +
      "Rankings of people carry no location. Example: {}.",
    inputSchema: NO_ARGS,
    annotations: ANNOTATIONS,
  },
  {
    name: "get_site_info",
    title: "About FitBodega",
    description:
      "What the site is, what it covers, how a business gets a free listing, which steps need a person, and the contact email. Example: {}.",
    inputSchema: NO_ARGS,
    annotations: ANNOTATIONS,
  },
];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

const CORS = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const failure = (id: unknown, code: number, message: string, status = 200, data?: unknown) =>
  reply({ jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data ? { data } : {}) } }, status);
const empty = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, { status, headers: { ...CORS, ...headers } });

const toolError = (message: string) => ({ content: [{ type: "text", text: message }], isError: true });
const toolResult = (data: object) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
  structuredContent: data,
  isError: false,
});

/** Run a tool. null means there is no tool by that name. */
function callTool(name: string, args: Obj) {
  if (name === "search_listings") {
    const parsed = parseSearchArgs(args);
    return "error" in parsed ? toolError(parsed.error) : toolResult(searchListings(parsed.args));
  }
  if (name === "get_listing") {
    const { slug, ...rest } = args;
    if (typeof slug !== "string" || !slug || Object.keys(rest).length) return toolError('Pass one argument, "slug", as text.');
    const listing = getListing(slug);
    return listing ? toolResult(listing) : toolError("No listing has that slug. Use search_listings to find one.");
  }
  if (!TOOLS.some((t) => t.name === name)) return null;
  if (Object.keys(args).length) return toolError(`${name} takes no arguments.`);
  if (name === "list_types") return toolResult({ types: listTypes() });
  if (name === "list_locations") return toolResult({ locations: listLocations() });
  return toolResult(getSiteInfo());
}

/** A header value, decoding the spec's =?base64?...?= wrapper. */
function header(request: Request, name: string): string | null {
  const v = request.headers.get(name);
  const wrapped = v?.match(/^=\?base64\?(.*)\?=$/);
  return wrapped ? Buffer.from(wrapped[1], "base64").toString("utf8") : v;
}

const MAX_BODY = 64 * 1024;

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return failure(null, -32600, "Request is too large.", 413);
  let message: unknown;
  try {
    message = JSON.parse(raw);
  } catch {
    return failure(null, -32700, "Parse error: the body is not JSON.", 400);
  }
  if (!isObj(message)) return failure(null, -32600, "Send one JSON-RPC message per request.", 400);

  const { id, method, params } = message;
  if (typeof method !== "string") {
    // A response from the client needs no answer.
    if ("result" in message || "error" in message) return empty(202);
    return failure(id, -32600, "Invalid request: no method.", 400);
  }
  if (id === undefined) return empty(202); // a notification
  if (params !== undefined && !isObj(params)) return failure(id, -32602, "params must be an object.");
  const p: Obj = (params as Obj | undefined) ?? {};

  const meta = isObj(p._meta) ? p._meta : {};
  const inBody = meta["io.modelcontextprotocol/protocolVersion"];
  const inHeader = request.headers.get("mcp-protocol-version");
  const legacy: readonly string[] = LEGACY_VERSIONS;
  const modern =
    method === "server/discover" ||
    inBody !== undefined ||
    (method !== "initialize" && inHeader !== null && !legacy.includes(inHeader));

  if (modern) {
    if (inBody !== undefined && inHeader !== null && inBody !== inHeader) {
      return failure(id, -32020, "Header mismatch: MCP-Protocol-Version differs from the body.", 400);
    }
    const requested = String(inBody ?? inHeader ?? "");
    if (requested && !SUPPORTED_VERSIONS.includes(requested)) {
      return failure(id, -32022, "Unsupported protocol version", 400, { supported: SUPPORTED_VERSIONS, requested });
    }
    if (typeof inBody !== "string" || !isObj(meta["io.modelcontextprotocol/clientCapabilities"])) {
      return failure(id, -32602, "_meta needs io.modelcontextprotocol/protocolVersion and clientCapabilities.", 400);
    }
    if (inHeader === null || header(request, "mcp-method") !== method) {
      return failure(id, -32020, "Header mismatch: MCP-Protocol-Version and Mcp-Method must match the body.", 400);
    }
    if (method === "tools/call" && header(request, "mcp-name") !== p.name) {
      return failure(id, -32020, "Header mismatch: Mcp-Name must match params.name.", 400);
    }
  }

  const ok = (result: Obj) =>
    reply({
      jsonrpc: "2.0",
      id,
      result: modern
        ? { resultType: "complete", ...result, _meta: { "io.modelcontextprotocol/serverInfo": SERVER_INFO } }
        : result,
    });
  const cache = modern ? { ttlMs: 300_000, cacheScope: "public" } : {};

  try {
    if (method === "tools/list") return ok({ tools: TOOLS, ...cache });
    if (method === "tools/call") {
      const args = p.arguments ?? {};
      if (typeof p.name !== "string" || !isObj(args)) {
        return failure(id, -32602, "tools/call needs a name and an arguments object.");
      }
      const result = callTool(p.name, args);
      return result ? ok(result) : failure(id, -32602, `Unknown tool: ${p.name}`);
    }
    if (modern) {
      if (method === "server/discover") {
        return ok({ supportedVersions: SUPPORTED_VERSIONS, capabilities: { tools: {} }, instructions: INSTRUCTIONS, ...cache });
      }
      return failure(id, -32601, `Method not found: ${method}`, 404);
    }
    if (method === "initialize") {
      if (typeof p.protocolVersion !== "string") return failure(id, -32602, "initialize needs protocolVersion.");
      return ok({
        protocolVersion: legacy.includes(p.protocolVersion) ? p.protocolVersion : LEGACY_VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    if (method === "ping") return ok({});
    return failure(id, -32601, `Method not found: ${method}`);
  } catch (e) {
    console.error("mcp", method, e);
    return failure(id, -32603, "Internal error.", 500);
  }
}

// No stream to open and no session to end, in any protocol version.
const notAllowed = () => empty(405, { Allow: "POST" });
export const GET = notAllowed;
export const DELETE = notAllowed;

export function OPTIONS() {
  return empty(204, {
    Allow: "POST",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id",
    "Access-Control-Max-Age": "86400",
  });
}
