/**
 * lib/config/site.ts — FitBodega
 * Single source of truth for all brand, copy, and configuration.
 * Design system: "The Brutalist Sanctuary" — see tailwind.config.ts
 */

// ── Colors (must stay in sync with tailwind.config.ts) ──────────────────────
export const COLORS = {
  bg:               "#0e0e0e",
  surfaceLow:       "#131313",
  surfaceCard:      "#1a1a1a",
  primary:          "#d1fc00",
  primaryContainer: "#f4ffc6",
  onPrimary:        "#161900",
  secondaryContainer: "#262626",
  onSurface:        "#ffffff",
  onSurfaceVariant: "#9a9a9a",
  outlineVariant:   "#484847",
} as const;

// ── Site Identity ────────────────────────────────────────────────────────────
export const SITE = {
  name:        "FitBodega",
  shortName:   "FitBodega",
  tagline:     "The Magazine of Training Culture",
  description: "FitBodega is a fitness magazine. Top 100 rankings of the gyms, coaches, creators and recovery spaces that lead the field, a report on what brands pay fitness creators, and guides to training and recovery.",
  domain:      "fitbodega.com",
  url:         "https://fitbodega.com",
  email:       "hello@fitbodega.com",
  supportEmail:"hello@fitbodega.com",
  social: {
    instagram: "https://www.instagram.com/fitbodegashop/",
    tiktok: "https://www.tiktok.com/@fitbodegashop",
    instagramSports: "https://www.instagram.com/fitbodegavancouverfc/",
  },
  logo:    "/images/logo.svg",
  favicon: "/images/favicon.png",
} as const;

// ── Default social share image ───────────────────────────────────────────────
// Served by app/[locale]/opengraph-image.tsx (Brutalist Sanctuary brand card).
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE.name} — ${SITE.tagline}`,
} as const;

// ── Copy shared by more than one page ────────────────────────────────────────
export const COPY = {
  communitySection: {
    kicker:   "The Magazine",
    title:    "The Journal",
    subtitle: "Training, recovery, and the business of both. Guides, reporting and profiles, written straight.",
    cta:      "Read the Journal",
  },
  footer: {
    tagline: "The Magazine of Training Culture",
  },
} as const;
