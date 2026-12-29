import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import CinePhoto from "@/components/ui/CinePhoto";
import { SITE, DEFAULT_OG_IMAGE } from "@/lib/config/site";
import { safeJsonLd } from "@/lib/jsonLd";
import { allListings, listingPath, LISTING_KINDS } from "@/lib/listings";

// The directory: every business in data/listings.json, and the one way to ask
// for a listing (an email; there is no form and no account). Added 2026-12-28.
// Rendered on request like the other pages under the locale layout.
export const dynamic = "force-dynamic";

const PAGE_TITLE = "The Directory: Gyms, Trainers and Recovery Spaces";
const PAGE_DESC =
  "Gyms, studios, trainers and recovery spaces listed with FitBodega. A listing is free and is not a ranking. To add your business, email us.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: `${SITE.url}/directory` },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: `${SITE.url}/directory`,
    images: [DEFAULT_OG_IMAGE],
    siteName: SITE.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

// What an owner should send, so one email is enough to build the page.
const SEND_US = [
  "The name of the business, and its city and country",
  "Your website and social links",
  "A few lines on what you do and who you train",
  "Address and phone, if people visit you",
  "Up to three photos of the place",
];

const MAIL_SUBJECT = "List my business on FitBodega";

export default function DirectoryPage() {
  // Newest first: the page shows who joined last.
  const listings = [...allListings()].sort((a, b) => b.listed.localeCompare(a.listed));
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(MAIL_SUBJECT)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "The FitBodega Directory",
    description: PAGE_DESC,
    url: `${SITE.url}/directory`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: listings.length,
      itemListElement: listings.map((l, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: l.name,
        url: `${SITE.url}${listingPath(l)}`,
      })),
    },
  };

  return (
    <main className="bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-48 pb-16 lg:pt-72 lg:pb-20 bg-bg">
        <CinePhoto photo="lift" priority push />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">Free to join</p>
          </div>
          <h1 className="font-serif text-display-lg lg:text-display-xl uppercase tracking-tight text-on-surface max-w-4xl">
            The <span className="text-primary">Directory</span>
          </h1>
          <p className="font-sans text-base lg:text-lg text-on-surface-variant mt-6 max-w-2xl">
            Gyms, studios, trainers and recovery spaces that asked to be listed.
            A listing is free and is not a ranking: the details on each page come
            from the business.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-10">
            <a
              href="#add"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-on text-label-md uppercase hover:opacity-90 transition-opacity duration-300"
            >
              Add your business
              <ArrowUpRight size={15} aria-hidden />
            </a>
            <p className="font-sans text-label-sm uppercase text-on-surface-variant">
              {listings.length} listed
            </p>
          </div>
        </div>
      </section>

      {/* ── The list: big typographic rows, whitespace between, no lines ── */}
      <section className="bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
          <div className="flex items-center gap-3 mb-10">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <h2 className="font-sans text-label-md uppercase text-primary">Listed</h2>
          </div>
          <ul className="space-y-2">
            {listings.map((l, i) => {
              const where = [l.city, l.country !== l.city ? l.country : null].filter(Boolean).join(", ");
              return (
                <li key={l.slug}>
                  <Link
                    href={listingPath(l)}
                    className="group flex items-baseline gap-4 lg:gap-6 py-5 px-6 lg:px-8 -mx-6 lg:-mx-8 hover:bg-surface-low transition-colors duration-300"
                  >
                    <span className="font-sans text-label-sm text-on-surface-variant w-8 flex-shrink-0 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-serif font-extrabold uppercase tracking-tight text-2xl lg:text-4xl text-on-surface group-hover:text-primary transition-colors duration-300">
                        {l.name}
                      </span>
                      <span className="font-sans text-label-sm uppercase text-on-surface-variant">
                        {LISTING_KINDS[l.type].label}{where ? ` / ${where}` : ""}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      aria-hidden
                      className="flex-shrink-0 self-center text-on-surface-variant group-hover:text-primary transition-colors duration-300"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Add your business: one email, no form, no account ── */}
      <section id="add" className="bg-surface-low scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-14">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="w-7 h-[3px] bg-primary" aria-hidden />
              <p className="font-sans text-label-md uppercase text-primary">Add your business</p>
            </div>
            <h2 className="font-serif text-display-md lg:text-display-lg uppercase text-on-surface max-w-xl">
              One email. <span className="italic text-primary">No form, no account.</span>
            </h2>
            <p className="font-sans text-base lg:text-lg text-on-surface-variant leading-relaxed mt-6 max-w-lg">
              Run a gym, a studio, a recovery space, or train people yourself?
              Email us and we build your page by hand. It costs nothing, and
              your page links to your website.
            </p>
            <a
              href={mailto}
              className="inline-flex items-center gap-2.5 mt-10 px-8 py-4 bg-primary text-primary-on text-label-md uppercase hover:opacity-90 transition-opacity duration-300"
            >
              <Mail size={15} aria-hidden />
              {SITE.email}
            </a>
          </div>

          <div className="bg-surface-card p-8 lg:p-10 self-start">
            <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-6">What to send</p>
            <ol className="space-y-5">
              {SEND_US.map((line, i) => (
                <li key={line} className="flex items-baseline gap-4">
                  <span className="font-sans text-label-sm text-primary tabular-nums flex-shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-sans text-base text-on-surface leading-relaxed">{line}</span>
                </li>
              ))}
            </ol>
            <p className="font-sans text-sm text-on-surface-variant leading-relaxed mt-8">
              Fitness, training and recovery businesses only. We read every
              request and write back when the page is up.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
