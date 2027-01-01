// What an agent can ask. POST /mcp and /api/agent/* both call these, so the
// two cannot drift. Read-only; everything comes from files in this repo.
import { SITE } from "@/lib/config/site";
import { LISTING_REQUEST } from "@/lib/listings";
import { ROWS, TYPES, countryName, type Listing } from "./data";
import { ENDPOINTS } from "./meta";

export type { Listing };

export type SearchArgs = {
  query?: string;
  type?: string;
  city?: string;
  region?: string;
  country?: string;
  limit?: number;
  offset?: number;
};

export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 25;
export const MAX_QUERY = 200;

const TEXT_ARGS = ["query", "type", "city", "region", "country"] as const;
const NUMBER_ARGS = ["limit", "offset"] as const;

/** Check arguments from a tool call or a query string. */
export function parseSearchArgs(raw: Record<string, unknown>): { args: SearchArgs } | { error: string } {
  const args: SearchArgs = {};
  const known: readonly string[] = [...TEXT_ARGS, ...NUMBER_ARGS];
  const unknown = Object.keys(raw).find((k) => !known.includes(k));
  if (unknown) return { error: `Unknown argument "${unknown}". Use: ${known.join(", ")}.` };
  for (const k of TEXT_ARGS) {
    const v = raw[k];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string") return { error: `"${k}" must be text.` };
    if (v.length > MAX_QUERY) return { error: `"${k}" is longer than ${MAX_QUERY} characters.` };
    args[k] = v.trim();
  }
  for (const k of NUMBER_ARGS) {
    const v = raw[k];
    if (v === undefined || v === null || v === "") continue;
    const n = typeof v === "string" ? Number(v) : v;
    // limit starts at 1 (above MAX_LIMIT it is cut to it, not refused); offset at 0.
    const min = k === "limit" ? 1 : 0;
    if (typeof n !== "number" || !Number.isInteger(n) || n < min) return { error: `"${k}" must be a whole number, ${min} or more.` };
    args[k] = n;
  }
  if (args.type && !TYPES.some((t) => t.id === args.type!.toLowerCase())) {
    return { error: `Unknown type "${args.type}". Use one of: ${TYPES.map((t) => t.id).join(", ")}.` };
  }
  return { args };
}

const has = (hay: string | undefined, needle: string) => !!hay && hay.toLowerCase().includes(needle);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function searchListings(a: SearchArgs = {}) {
  const limit = Math.min(a.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
  const offset = a.offset ?? 0;
  const q = a.query?.toLowerCase();
  const type = a.type?.toLowerCase();
  const city = a.city?.toLowerCase();
  // No row has a separate region field: it is matched as a whole word in the
  // city or street ("Tennessee", "AZ").
  const region = a.region ? new RegExp(`(^|[^\\p{L}])${escapeRe(a.region)}($|[^\\p{L}])`, "iu") : null;
  const country = a.country ? countryName(a.country).toLowerCase() : null;

  const found = ROWS.filter((r) => {
    if (type && r.type !== type) return false;
    if (city && !has(r.address?.city, city)) return false;
    if (region && !region.test(`${r.address?.city ?? ""}, ${r.address?.street ?? ""}`)) return false;
    if (country && !(r.address?.country ?? "").toLowerCase().split("/").includes(country)) return false;
    if (q && ![r.name, r.type, r.type_name, r.address?.city, r.summary].some((t) => has(t, q))) return false;
    return true;
  });
  return { total: found.length, limit, offset, results: found.slice(offset, offset + limit) };
}

const BY_SLUG = new Map(ROWS.map((r) => [r.slug, r]));

export function getListing(slug: string): Listing | null {
  return BY_SLUG.get(slug) ?? null;
}

export function listTypes() {
  return TYPES.map((t) => ({ id: t.id, name: t.name, count: ROWS.filter((r) => r.type === t.id).length, url: t.url }))
    .filter((t) => t.count > 0);
}

export function listLocations() {
  const places = new Map<string, { city?: string; country?: string; count: number }>();
  for (const { address } of ROWS) {
    if (!address?.city && !address?.country) continue;
    const key = `${address.city?.toLowerCase() ?? ""}|${address.country ?? ""}`;
    const at = places.get(key) ?? { city: address.city, country: address.country, count: 0 };
    at.count += 1;
    places.set(key, at);
  }
  return [...places.values()]
    .sort((a, b) => b.count - a.count || `${a.city ?? ""}${a.country ?? ""}`.localeCompare(`${b.city ?? ""}${b.country ?? ""}`))
    .slice(0, 200)
    .map((p) => {
      // There are no place pages, so the address is the search that lists them.
      const params = new URLSearchParams();
      if (p.city) params.set("city", p.city);
      if (p.country) params.set("country", p.country.split("/")[0]);
      return { ...p, url: `${SITE.url}/api/agent/listings?${params}` };
    });
}

export function getSiteInfo() {
  const countries = new Set(ROWS.flatMap((r) => r.address?.country?.split("/") ?? []));
  return {
    site: SITE.name,
    url: SITE.url,
    about:
      "FitBodega is a fitness magazine with ranked lists of gyms, coaches, creators, athletes and recovery spaces. " +
      "It also lists businesses that asked for a free listing; a listing is not a ranking, and nothing is for sale.",
    coverage: { listings: ROWS.length, types: listTypes().length, countries: [...countries].sort() },
    offers: [] as never[],
    how_to_get_listed: {
      url: `${SITE.url}/directory`,
      steps: [
        `Email ${SITE.email} with the subject "${LISTING_REQUEST.subject}"`,
        ...LISTING_REQUEST.send.map((s) => `Include: ${s}`),
        "FitBodega builds the page by hand and writes back when it is up",
      ],
      cost: "free",
    },
    needs_a_person: [
      "Asking for a listing: it is an email, and there is no form or account",
      "Correcting a listing or disputing a ranking: email FitBodega",
    ],
    contact: SITE.email,
    endpoints: ENDPOINTS,
  };
}
