import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight, Facebook, Globe, Instagram, MapPin, Phone, Youtube } from "lucide-react";
import { SITE, DEFAULT_OG_IMAGE } from "@/lib/config/site";
import { safeJsonLd } from "@/lib/jsonLd";
import { getListing, listingPath, LISTING_KINDS, type Listing } from "@/lib/listings";

// One page for every listing. The three routes (/gyms, /recovery, /trainers)
// each pass their own name, so a listing answers only at its own address.

// "Singapore, Singapore" reads as a mistake: a city-state is named once.
const place = (l: Listing) => [l.city, l.country !== l.city ? l.country : null].filter(Boolean).join(", ");

export function listingMetadata(route: string, slug: string): Metadata {
  const l = getListing(route, slug);
  if (!l) return { title: "Listing Not Found" };
  const kind = LISTING_KINDS[l.type];
  const where = place(l);
  const title = where ? `${l.name}, ${where}` : l.name;
  // Facts first: what it is and where, then the owner's own line.
  const lead = `${kind.label}${where ? ` in ${where}` : ""}.`;
  const raw = `${lead} ${l.tagline ?? l.description}`;
  const description = raw.length <= 160 ? raw : `${raw.slice(0, 157).replace(/\s+\S*$/, "")}...`;
  const canonical = `${SITE.url}${listingPath(l)}`;
  const image = l.images?.[0] ?? l.logo;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE.name,
      type: "website",
      images: image ? [{ url: image }] : [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [DEFAULT_OG_IMAGE.url],
    },
  };
}

// Links out to the business are followed links (never marked nofollow in rel), his call
// 2026-12-28: the link is what an owner asks for. scripts/check-standalone.mjs
// fails the build if nofollow appears in this file.
const chip = "inline-flex items-center gap-2 px-3.5 py-2 text-label-sm uppercase transition-colors duration-300";
const solid = "bg-primary text-primary-on hover:bg-primary-container";
const outline = "text-primary shadow-[inset_0_0_0_1px_rgba(209,252,0,0.55)] hover:bg-primary hover:text-primary-on";

function TikTokIcon() {
  return (
    <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="w-7 h-[3px] bg-primary" aria-hidden />
      <p className="font-sans text-label-md uppercase text-primary">{children}</p>
    </div>
  );
}

export default function ListingPage({ route, slug }: { route: string; slug: string }) {
  const l = getListing(route, slug);
  if (!l) notFound();

  const kind = LISTING_KINDS[l.type];
  const where = place(l);
  const cover = l.images?.[0];
  const more = l.images?.slice(1) ?? [];
  const socials = [
    l.instagram && { href: l.instagram, label: "Instagram", icon: <Instagram size={13} aria-hidden /> },
    l.facebook && { href: l.facebook, label: "Facebook", icon: <Facebook size={13} aria-hidden /> },
    l.tiktok && { href: l.tiktok, label: "TikTok", icon: <TikTokIcon /> },
    l.youtube && { href: l.youtube, label: "YouTube", icon: <Youtube size={13} aria-hidden /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": l.type === "recovery" ? "HealthAndBeautyBusiness" : "SportsActivityLocation",
    name: l.name,
    description: l.description,
    url: `${SITE.url}${listingPath(l)}`,
    ...(l.website && { sameAs: [l.website, ...socials.map((s) => s.href)] }),
    ...(l.phone && { telephone: l.phone }),
    ...(cover && { image: `${SITE.url}${cover}` }),
    ...(l.price_range && { priceRange: l.price_range }),
    ...((l.address || l.city) && {
      address: {
        "@type": "PostalAddress",
        ...(l.address && { streetAddress: l.address }),
        ...(l.city && { addressLocality: l.city }),
        ...(l.country && { addressCountry: l.country }),
      },
    }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />

      {/* Hero. The owner's photo when they sent one; type alone when they did
          not. A stock frame here would pass for the business, so there is none. */}
      <section
        className="relative bg-surface-low overflow-hidden"
        style={cover ? { minHeight: "clamp(420px, 56vw, 660px)" } : undefined}
      >
        {cover && (
          <div className="absolute inset-0" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="" className="w-full h-full object-cover cine-grade" fetchPriority="high" />
            <div className="absolute inset-0 scrim-bottom" />
          </div>
        )}
        <div
          className={`relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-end ${cover ? "pt-40 pb-12 lg:pb-16" : "pt-36 pb-16 lg:pt-48 lg:pb-20"}`}
          style={cover ? { minHeight: "clamp(420px, 56vw, 660px)" } : undefined}
        >
          <div className="flex items-center gap-3 mb-5">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">
              {kind.label}{where ? ` / ${where}` : ""}
            </p>
          </div>
          <h1 className="font-serif text-display-lg lg:text-display-xl uppercase text-on-surface max-w-4xl">
            {l.name}
          </h1>
          {l.tagline && (
            <p className="font-sans text-lg text-on-surface-variant leading-relaxed max-w-2xl mt-6">
              {l.tagline}
            </p>
          )}
        </div>
      </section>

      <section className="bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-3 gap-16">
          {/* Main */}
          <div className="lg:col-span-2 space-y-14">
            <div>
              <Kicker>About</Kicker>
              <div className="font-sans text-base text-on-surface-variant leading-relaxed max-w-2xl space-y-4">
                {l.description.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            {l.specialties && l.specialties.length > 0 && (
              <div>
                <Kicker>Specialties</Kicker>
                <div className="flex flex-wrap gap-2">
                  {l.specialties.map((s) => (
                    <span key={s} className="px-4 py-2.5 bg-surface-input text-on-surface font-sans text-label-sm uppercase">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {more.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {more.map((src) => (
                  <div key={src} className="relative overflow-hidden bg-surface-card aspect-[4/3]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`${l.name}${where ? `, ${where}` : ""}`} className="w-full h-full object-cover cine-grade" loading="lazy" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Facts */}
          <aside className="space-y-10">
            {l.logo && (
              <div className="bg-surface-card p-6 max-w-[260px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.logo} alt={`${l.name} logo`} className="w-full h-auto" loading="lazy" />
              </div>
            )}
            {(l.website || socials.length > 0) && (
              <div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-4">Find them</p>
                <div className="flex flex-wrap items-center gap-2 font-sans text-sm">
                  {l.website && (
                    <a href={l.website} target="_blank" rel="noopener noreferrer" className={`${chip} ${solid}`}>
                      <Globe size={13} aria-hidden />
                      Website
                      <ArrowUpRight size={12} aria-hidden />
                    </a>
                  )}
                  {socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={`${chip} ${outline}`}>
                      {s.icon}
                      {s.label}
                      <ArrowUpRight size={12} aria-hidden />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {(l.address || where) && (
              <div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-3">Where</p>
                <p className="flex items-start gap-2.5 font-sans text-sm text-on-surface leading-relaxed">
                  <MapPin size={14} className="text-primary flex-shrink-0 mt-1" aria-hidden />
                  <span>
                    {l.address && <>{l.address}<br /></>}
                    {/* Skip the city line when the address already ends with it. */}
                    {where && !(l.address && l.city && l.address.includes(l.city)) && where}
                  </span>
                </p>
              </div>
            )}

            {l.phone && (
              <div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-3">Phone</p>
                <a
                  href={`tel:${l.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-2.5 font-sans text-sm text-on-surface hover:text-primary transition-colors duration-300"
                >
                  <Phone size={14} className="text-primary" aria-hidden />
                  {l.phone}
                </a>
              </div>
            )}

            {l.languages && l.languages.length > 0 && (
              <div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-3">Languages</p>
                <p className="font-sans text-sm text-on-surface">{l.languages.join(", ")}</p>
              </div>
            )}

            {l.price_range && (
              <div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-3">Price</p>
                <p className="font-sans text-sm text-on-surface">{l.price_range}</p>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Base: where a listing comes from, and how to fix or ask for one. */}
      <section className="bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-2 gap-12">
          <div>
            <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-4">About this listing</p>
            <p className="font-sans text-base text-on-surface-variant leading-relaxed max-w-md">
              {l.name} asked to be listed, and the details here come from the business.
              A listing is free and is not a ranking. See{" "}
              <Link href="/directory" className="text-on-surface underline underline-offset-4 decoration-primary hover:text-primary transition-colors duration-300">
                everyone in the directory
              </Link>
              . To correct this page, or to ask for a listing for your own gym,
              studio or recovery space, write to{" "}
              <a
                href={`mailto:${SITE.email}`}
                className="text-on-surface underline underline-offset-4 decoration-primary hover:text-primary transition-colors duration-300"
              >
                {SITE.email}
              </a>
              .
            </p>
          </div>
          <div className="lg:justify-self-end">
            <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-4">The rankings</p>
            <Link
              href={kind.top100}
              className="inline-flex items-center gap-2 font-serif text-2xl lg:text-3xl font-extrabold uppercase tracking-tight text-on-surface hover:text-primary transition-colors duration-300"
            >
              {kind.top100Label}
              <ArrowUpRight size={20} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
