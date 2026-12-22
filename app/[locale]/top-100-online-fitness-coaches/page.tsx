import { safeJsonLd } from "@/lib/jsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ClipboardCheck,
  Mic,
  Megaphone,
  Award,
  Banknote,
  Activity,
  type LucideIcon,
} from "lucide-react";
import { SITE, DEFAULT_OG_IMAGE } from "@/lib/config/site";
import SeriesLinks from "@/components/top100/SeriesLinks";
import HeroClaimLines from "@/components/top100/HeroClaimLines";
import Top100Ledger, { type LedgerEntry } from "@/components/top100/Ledger";
import BubblingUnder from "@/components/top100/BubblingUnder";
import { getClaimedMap } from "@/lib/top100/claims";
import data from "@/data/top-100/coaches.json";

const WEIGHT_ICONS: Record<string, LucideIcon> = {
  coaching: ClipboardCheck,
  content: Mic,
  reach: Megaphone,
  credibility: Award,
  business: Banknote,
  engagement: Activity,
};

const PAGE_TITLE = "Top 100 Online Fitness Coaches 2026";
const PAGE_DESC =
  "The best online fitness coaches you can actually hire, ranked by the Coaching Influence Score — coaching depth, content, reach, credibility, business, and engagement. Includes podcasts and creators with real coaching arms. Reviewed monthly.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: `${SITE.url}/top-100-online-fitness-coaches` },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: `${SITE.url}/top-100-online-fitness-coaches`,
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

type Bubbling = Omit<LedgerEntry, "rank">;
type Meta = {
  title: string;
  subtitle: string;
  series: string;
  updated: string;
  reviewCadence: string;
  disclaimer: string;
  scoreModel: { name: string; gate: string; weights: Record<string, number>; notes: string };
};

// Claimed-state comes from Supabase — revalidate hourly.
export const revalidate = 3600;

export default async function Top100OnlineFitnessCoachesPage() {
  const meta = data.meta as unknown as Meta;
  const entries = data.entries as unknown as LedgerEntry[];
  const claimed = await getClaimedMap("coaches");
  const bubbling = (data.bubblingUnder ?? []) as unknown as Bubbling[];
  const weights = meta.scoreModel.weights;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: meta.title,
    description: PAGE_DESC,
    numberOfItems: entries.length,
    itemListElement: entries.map((e) => ({
      "@type": "ListItem",
      position: e.rank,
      name: e.name,
      ...(e.website ? { url: e.website } : {}),
    })),
  };

  return (
    <main className="bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* ── Hero ── */}
      <section className="pt-32 pb-20 lg:pt-40 lg:pb-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">{meta.series}</p>
          </div>
          <h1 className="font-serif text-display-lg lg:text-display-xl uppercase tracking-tight text-on-surface max-w-5xl">
            Top 100 Online Fitness <span className="text-primary">Coaches</span> 2026
          </h1>
          <p className="font-sans text-base lg:text-lg text-on-surface-variant mt-6 max-w-2xl">
            {meta.subtitle}
          </p>
          <HeroClaimLines />
          <p className="font-sans text-label-sm uppercase text-on-surface-variant mt-8">
            Reviewed {meta.reviewCadence} · Updated {meta.updated}
          </p>
        </div>
      </section>

      {/* ── Methodology ── */}
      <section className="py-20 lg:py-24 bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">How we rank</p>
          </div>
          <h2 className="font-serif text-display-md uppercase text-on-surface mb-6">
            The {meta.scoreModel.name}
          </h2>
          <p className="font-sans text-base text-on-surface-variant max-w-3xl mb-12">
            {meta.scoreModel.gate}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(weights).map(([k, v]) => {
              const Icon = WEIGHT_ICONS[k];
              return (
                <div key={k} className="bg-surface-card px-5 py-6">
                  {Icon && <Icon size={16} className="mb-4 text-primary" aria-hidden />}
                  <div className="font-serif text-3xl font-extrabold tabular-nums text-on-surface leading-none">
                    {Math.round(v * 100)}
                    <span className="text-primary">%</span>
                  </div>
                  <div className="font-sans text-label-sm uppercase text-on-surface-variant mt-3">
                    {k}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="font-sans text-sm text-on-surface-variant max-w-3xl mt-8">
            {meta.scoreModel.notes}
          </p>
          <p className="font-sans text-xs text-on-surface-variant/70 max-w-3xl mt-3">
            {meta.disclaimer}
          </p>
        </div>
      </section>

      {/* ── The ranking ── */}
      <section className="py-20 lg:py-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">The ranking</p>
          </div>
          <h2 className="font-serif text-display-md uppercase text-on-surface mb-14">The 100</h2>
          <Top100Ledger
            entries={entries}
            claim={{ list: "coaches", claimed }}
            config={{
              scoreName: meta.scoreModel.name,
              kicker: "Steal this",
              tierChips: { media: "Media" },
              tierNotes: {
                media:
                  "Media brand with a genuine coaching arm — that arm is what qualifies it here.",
              },
            }}
          />
        </div>
      </section>

      {/* ── Bubbling under ── */}
      {bubbling.length > 0 && (
        <section id="bubbling-under" className="py-20 lg:py-24 bg-surface-low">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-7 h-[3px] bg-primary" aria-hidden />
              <p className="font-sans text-label-md uppercase text-primary">On the radar</p>
            </div>
            <h2 className="font-serif text-display-md uppercase text-on-surface mb-6">
              Bubbling Under
            </h2>
            <p className="font-sans text-base text-on-surface-variant max-w-2xl mb-10">
              Researched and scored, currently outside the 100. The monthly review promotes and
              relegates.
            </p>
            <BubblingUnder entries={bubbling} />
          </div>
        </section>
      )}

      <SeriesLinks current="/top-100-online-fitness-coaches" />

      {/* ── Outro CTA ── */}
      <section className="pb-20 lg:pb-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="bg-primary px-8 py-12 lg:px-14 lg:py-16">
            <h2 className="font-serif text-display-md uppercase text-primary-on max-w-2xl">
              Coach online and belong here?
            </h2>
            <p className="font-sans text-base text-primary-on/80 mt-4 max-w-xl">
              The ranking is reviewed {meta.reviewCadence}. Corrections, disputes, and coaches we
              should be tracking:{" "}
              <a href={`mailto:${SITE.email}`} className="font-bold underline underline-offset-4">
                {SITE.email}
              </a>
            </p>
            <Link
              href="/submit"
              className="inline-block mt-8 px-8 py-4 bg-bg text-on-surface font-sans text-sm font-bold tracking-wide uppercase hover:opacity-90 transition-opacity"
            >
              List yourself on FitBodega
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
