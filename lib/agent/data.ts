// Every row an agent can read, built from the same files the pages render:
// the ranked lists (data/top-100/*.json) and the businesses that asked for a
// listing (data/listings.json). Only what a page shows is copied across.
import { SITE } from "@/lib/config/site";
import { TOP100_LISTS } from "@/components/top100/lists";
import { allListings, listingPath, LISTING_KINDS, type ListingType } from "@/lib/listings";
import influencers from "@/data/top-100/fitness-influencers.json";
import gyms from "@/data/top-100/gyms.json";
import retreats from "@/data/top-100/retreats.json";
import hyrox from "@/data/top-100/hyrox.json";
import coaches from "@/data/top-100/coaches.json";
import recovery from "@/data/top-100/recovery.json";
import runclubs from "@/data/top-100/runclubs.json";
import stores from "@/data/top-100/stores.json";
import nutritionists from "@/data/top-100/nutritionists.json";
import van50 from "@/data/top-100/van50.json";

export type Listing = {
  slug: string;
  name: string;
  type: string;
  type_name: string;
  summary?: string;
  url: string;
  address?: { street?: string; city?: string; region?: string; country?: string; postal_code?: string };
  phone?: string;
  website?: string;
  languages?: string[];
  price_range?: string;
  updated_at?: string;
  details?: Record<string, unknown>;
};

export type TypeInfo = { id: string; name: string; url: string };

type Entry = {
  rank: number;
  name: string;
  segment?: string;
  city?: string;
  country?: string;
  score?: number;
  who?: string;
  why?: string;
  takeaway?: string;
  warning?: string | null;
  reach?: string;
  website?: string | null;
  handles?: Record<string, string>;
};
type List = { meta: { updated: string }; entries: Entry[] };

// Keyed by the registry's slugs, so a list added to lists.ts without its data
// here fails the type check at build.
// Places show their city on the page; lists of people do not, so their rows
// carry no city or country.
const SERIES: Record<(typeof TOP100_LISTS)[number]["slug"], { data: List; place: boolean }> = {
  "/top-100-fitness-influencers":    { data: influencers as unknown as List,   place: false },
  "/top-100-gyms":                   { data: gyms as unknown as List,          place: true },
  "/top-100-fitness-retreats":       { data: retreats as unknown as List,      place: true },
  "/top-100-hyrox-athletes":         { data: hyrox as unknown as List,         place: false },
  "/top-100-online-fitness-coaches": { data: coaches as unknown as List,       place: false },
  "/top-100-recovery-spaces":        { data: recovery as unknown as List,      place: true },
  "/top-100-run-clubs":              { data: runclubs as unknown as List,      place: true },
  "/top-100-health-food-stores":     { data: stores as unknown as List,        place: true },
  "/top-100-nutritionists":          { data: nutritionists as unknown as List, place: false },
};

export const RANKED_LISTS: { id: string; name: string; path: string; data: List; place: boolean }[] = [
  ...TOP100_LISTS.map((l) => ({ id: l.slug.slice(1), name: l.title, path: l.slug, ...SERIES[l.slug] })),
  {
    id: "top-50-fitness-influencers-vancouver",
    name: "Top 50 Fitness Influencers in Vancouver",
    path: "/top-50-fitness-influencers-vancouver",
    data: van50 as unknown as List,
    place: false,
  },
];

// The files write a country several ways ("DE", "Germany", "UK", "GB").
// One English name per country, so filters and counts agree.
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const ALIASES: Record<string, string> = {
  UK: "United Kingdom",
  USA: "United States",
  AUS: "Australia",
  CAN: "Canada",
  HK: "Hong Kong",
};

export function countryName(raw: string): string {
  return raw
    .split("/")
    .map((part) => {
      const p = part.trim();
      const up = p.toUpperCase();
      if (ALIASES[up]) return ALIASES[up];
      return /^[A-Z]{2}$/.test(up) ? regionNames.of(up) ?? p : p;
    })
    .join("/");
}

/** Drop keys that hold nothing. */
function compact<T extends object>(o: T): T {
  return Object.fromEntries(
    Object.entries(o).filter(([, v]) => {
      if (v === undefined || v === null || v === "") return false;
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === "object") return Object.keys(v).length > 0;
      return true;
    }),
  ) as T;
}

// Some owners quote their Google rating in their own text. The API gives
// on-site ratings only, and the site has none, so that sentence is left out.
const GOOGLE_RATING = /\s*[^.!?]*\b(?:rated\b[^!?]*?\bon Google|Google (?:rating|reviews?))\b[^.!?]*[.!?]/gi;

function plain(text: string, max = 500): string {
  const t = text.replace(GOOGLE_RATING, "").replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 3).replace(/\s+\S*$/, "")}...`;
}

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function rankedRows(): Listing[] {
  const seen = new Set<string>();
  return RANKED_LISTS.flatMap((list) =>
    list.data.entries.map((e) => {
      // From the name, not the rank: the monthly review moves ranks.
      let slug = `${list.id}-${slugify(e.name) || `rank-${e.rank}`}`;
      if (seen.has(slug)) slug = `${slug}-${e.rank}`;
      seen.add(slug);
      return compact<Listing>({
        slug,
        name: e.name,
        type: list.id,
        type_name: list.name,
        summary: e.who ? plain(e.who) : undefined,
        // The list page opens that row when the address ends in its rank.
        url: `${SITE.url}${list.path}#rank-${e.rank}`,
        address: list.place
          ? compact({ city: e.city, country: e.country ? countryName(e.country) : undefined })
          : undefined,
        website: e.website ?? undefined,
        updated_at: list.data.meta.updated,
        details: compact({
          rank: e.rank,
          list_url: `${SITE.url}${list.path}`,
          score: e.score,
          segment: e.segment,
          why: e.why,
          takeaway: e.takeaway,
          warning: e.warning,
          reach: e.reach,
          links: compact(e.handles ?? {}),
        }),
      });
    }),
  );
}

export const LISTING_TYPES = Object.keys(LISTING_KINDS) as ListingType[];

function directoryRows(): Listing[] {
  // Newest first, as /directory shows them.
  return [...allListings()]
    .sort((a, b) => b.listed.localeCompare(a.listed))
    .map((l) =>
      compact<Listing>({
        slug: l.slug,
        name: l.name,
        type: l.type,
        type_name: LISTING_KINDS[l.type].label,
        summary: plain(l.description),
        url: `${SITE.url}${listingPath(l)}`,
        address: compact({ street: l.address, city: l.city, country: l.country }),
        phone: l.phone,
        website: l.website,
        languages: l.languages,
        price_range: l.price_range,
        details: compact({
          tagline: l.tagline ? plain(l.tagline) : undefined,
          specialties: l.specialties,
          links: compact({ instagram: l.instagram, facebook: l.facebook, youtube: l.youtube, tiktok: l.tiktok }),
          listed: l.listed,
        }),
      }),
    );
}

/** Ranked lists in the series' order and by rank, then the listed businesses. */
export const ROWS: Listing[] = [...rankedRows(), ...directoryRows()];

export const TYPES: TypeInfo[] = [
  ...LISTING_TYPES.map((id) => ({ id: id as string, name: LISTING_KINDS[id].label, url: `${SITE.url}/directory` })),
  ...RANKED_LISTS.map((l) => ({ id: l.id, name: l.name, url: `${SITE.url}${l.path}` })),
];
