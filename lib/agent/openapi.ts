// OpenAPI 3.1 for the five REST routes under /api/agent/.
import { SITE } from "@/lib/config/site";
import { DEFAULT_LIMIT, MAX_LIMIT, MAX_QUERY } from "./index";
import { AGENT_DESCRIPTION, AGENT_VERSION } from "./meta";

const str = { type: "string" };
const int = { type: "integer" };
const uri = { type: "string", format: "uri" };
const strings = { type: "array", items: str };
const object = (properties: object, required: string[] = []) => ({ type: "object", properties, required });
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (description: string, schema: object) => ({ description, content: { "application/json": { schema } } });
const param = (name: string, description: string, schema: object = { type: "string", maxLength: MAX_QUERY }) => ({
  name,
  in: "query",
  required: false,
  description,
  schema,
});

export function openApi() {
  return {
    openapi: "3.1.0",
    info: { title: `${SITE.name} agent API`, version: AGENT_VERSION, description: AGENT_DESCRIPTION, contact: { email: SITE.email } },
    servers: [{ url: SITE.url }],
    paths: {
      "/api/agent/listings": {
        get: {
          operationId: "searchListings",
          summary: "Search ranked entries and listed businesses",
          parameters: [
            param("query", "Phrase matched as written against name, type, city and short description."),
            param("type", "A type id from /api/agent/types."),
            param("city", "Part of a city name."),
            param("region", "State or province as the site writes it."),
            param("country", "Country name or two-letter code."),
            param("limit", "Page size.", { type: "integer", minimum: 1, maximum: MAX_LIMIT, default: DEFAULT_LIMIT }),
            param("offset", "Rows to skip.", { type: "integer", minimum: 0, default: 0 }),
          ],
          responses: {
            "200": json("A page of results", object({ total: int, limit: int, offset: int, results: { type: "array", items: ref("Listing") } }, ["total", "limit", "offset", "results"])),
            "400": json("A bad argument", ref("Error")),
          },
        },
      },
      "/api/agent/listings/{slug}": {
        get: {
          operationId: "getListing",
          summary: "One listing",
          parameters: [{ name: "slug", in: "path", required: true, schema: str }],
          responses: { "200": json("The listing", ref("Listing")), "404": json("No such listing", ref("Error")) },
        },
      },
      "/api/agent/types": {
        get: {
          operationId: "listTypes",
          summary: "Listing types and ranked lists",
          responses: { "200": json("Types", object({ types: { type: "array", items: object({ id: str, name: str, count: int, url: uri }) } }, ["types"])) },
        },
      },
      "/api/agent/locations": {
        get: {
          operationId: "listLocations",
          summary: "Cities and countries with listings, up to 200",
          responses: { "200": json("Locations", object({ locations: { type: "array", items: object({ city: str, country: str, count: int, url: uri }) } }, ["locations"])) },
        },
      },
      "/api/agent/site": {
        get: {
          operationId: "getSiteInfo",
          summary: "What the site is and how to get listed",
          responses: { "200": json("Site information", ref("SiteInfo")) },
        },
      },
    },
    components: {
      schemas: {
        Listing: object(
          {
            slug: str,
            name: str,
            type: str,
            type_name: str,
            summary: { type: "string", maxLength: 500 },
            url: uri,
            address: object({ street: str, city: str, region: str, country: str, postal_code: str }),
            phone: str,
            website: str,
            languages: strings,
            price_range: str,
            updated_at: { type: "string", format: "date" },
            details: { type: "object", description: "Facts specific to this site: rank, score, segment, links, specialties." },
          },
          ["slug", "name", "type", "type_name", "url"],
        ),
        SiteInfo: object(
          {
            site: str,
            url: uri,
            about: str,
            coverage: object({ listings: int, types: int, countries: strings }),
            offers: { type: "array", items: object({ name: str, price: { type: "number" }, currency: str, billing: str, url: uri, includes: strings }) },
            how_to_get_listed: object({ url: uri, steps: strings, cost: str }),
            needs_a_person: strings,
            contact: str,
            endpoints: object({ mcp: uri, openapi: uri, llms: uri }),
          },
          ["site", "url", "about", "coverage", "offers", "contact", "endpoints"],
        ),
        Error: object({ error: str }, ["error"]),
      },
    },
  };
}
