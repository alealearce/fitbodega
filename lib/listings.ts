// Business listings, read from a file. The directory was removed 2026-12-21;
// these are the businesses that asked for a listing and were told it was live,
// put back at their old addresses 2026-12-28. No database, no accounts.
//
// To add one: add a row to data/listings.json (photos in
// public/listings/<slug>/) and push. New requests arrive by email at
// SITE.email. Never put an owner's email address in the file: the repo is public.
import raw from "@/data/listings.json";

export type ListingType = "gym" | "recovery" | "trainer";

export type Listing = {
  slug: string;
  type: ListingType;
  name: string;
  tagline?: string;
  description: string;
  website?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  specialties?: string[];
  languages?: string[];
  price_range?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tiktok?: string;
  /** Photos of the place. The first one is the page's cover. */
  images?: string[];
  /** The business's logo: shown small beside the facts, never as the cover. */
  logo?: string;
  /** The day the listing was first approved (YYYY-MM-DD). */
  listed: string;
};

/** type -> the first part of the address, the label on the page, and the Top 100 list beside it. */
export const LISTING_KINDS: Record<ListingType, { route: string; label: string; top100: string; top100Label: string }> = {
  gym:      { route: "gyms",     label: "Gym",            top100: "/top-100-gyms",                   top100Label: "The Top 100 Gyms" },
  recovery: { route: "recovery", label: "Recovery space", top100: "/top-100-recovery-spaces",        top100Label: "The Top 100 Recovery Spaces" },
  trainer:  { route: "trainers", label: "Trainer",        top100: "/top-100-online-fitness-coaches", top100Label: "The Top 100 Online Fitness Coaches" },
};

// How an owner asks for a listing: shown on /directory and given to agents.
export const LISTING_REQUEST = {
  subject: "List my business on FitBodega",
  // What an owner should send, so one email is enough to build the page.
  send: [
    "The name of the business, and its city and country",
    "Your website and social links",
    "A few lines on what you do and who you train",
    "Address and phone, if people visit you",
    "Up to three photos of the place",
  ],
};

const LISTINGS = raw as Listing[];

export const allListings = (): Listing[] => LISTINGS;

export const listingPath = (l: Pick<Listing, "type" | "slug">) => `/${LISTING_KINDS[l.type].route}/${l.slug}`;

/** The listing at /<route>/<slug>, or null. A slug under the wrong route is not a page. */
export function getListing(route: string, slug: string): Listing | null {
  return LISTINGS.find((l) => l.slug === slug && LISTING_KINDS[l.type].route === route) ?? null;
}
