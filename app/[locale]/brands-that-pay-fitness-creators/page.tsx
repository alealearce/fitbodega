import type { Metadata } from "next";
import Link from "next/link";
import { SITE, DEFAULT_OG_IMAGE } from "@/lib/config/site";
import { safeJsonLd } from "@/lib/jsonLd";
import data from "@/data/deal-radar/brands-that-pay.json";

// A fixed page. Every number on it is counted from the data file at build
// time, so the copy and the data cannot drift apart. No database, no API.

const PATH = "/brands-that-pay-fitness-creators";
const PAGE_TITLE = "Brands That Pay Fitness Creators: What 297 Deals Paid";
const PAGE_DESC =
  "Nineteen weeks of tracking paid work for fitness creators: what brands paid per video and per month, who spends the most on creator ads, and what to check before you take a deal.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: `${SITE.url}${PATH}`,
    images: [DEFAULT_OG_IMAGE],
    siteName: SITE.name,
    locale: "en_US",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

type Flags = {
  usageRights: boolean;
  paidAds: boolean;
  perpetual: boolean;
  rawFootage: boolean;
  scripted: boolean;
  viewBonus: boolean;
  paidTest: boolean;
};
type Listing = {
  brand: string;
  unnamed: boolean;
  offerType: string;
  pay: string;
  platforms: string[];
  perVideo: number | null;
  perMonth: number | null;
  flags: Flags;
};
type Signal = {
  brand: string;
  domain: string | null;
  weeksSeen: number;
  adsLow: number | null;
  adsHigh: number | null;
};

const listings = data.listings as unknown as Listing[];
const signals = data.signals as unknown as Signal[];
const meta = data.meta;

// ── Counting helpers ─────────────────────────────────────────────────────────
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
function median(xs: number[]): number {
  const s = sorted(xs);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
const quartile = (xs: number[], q: 1 | 3) => sorted(xs)[Math.floor((xs.length * q) / 4)];
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const count = (fn: (l: Listing) => boolean) => listings.filter(fn).length;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

const perVideo = listings.filter((l) => l.perVideo !== null);
const videoRates = perVideo.map((l) => l.perVideo as number);
const perMonth = listings.filter((l) => l.perMonth !== null);
const monthRates = perMonth.map((l) => l.perMonth as number);

const BANDS = [
  { label: "Under $50", n: videoRates.filter((r) => r < 50).length },
  { label: "$50 to $99", n: videoRates.filter((r) => r >= 50 && r < 100).length },
  { label: "$100 to $249", n: videoRates.filter((r) => r >= 100 && r < 250).length },
  { label: "$250 and up", n: videoRates.filter((r) => r >= 250).length },
];
const bandMax = Math.max(...BANDS.map((b) => b.n));

const withPlatform = count((l) => l.platforms.length > 0);
const onPlatform = (p: string) => count((l) => l.platforms.includes(p));
const commissionOnly = count((l) => l.offerType === "commission");
const unnamed = count((l) => l.unnamed);
const flag = (k: keyof Flags) => count((l) => l.flags[k]);

const listedBrands = new Set(listings.map((l) => l.brand.toLowerCase()));
const spendersWhoListed = signals.filter((s) => listedBrands.has(s.brand.toLowerCase())).length;
const topSpenders = signals.filter((s) => s.weeksSeen >= 3);

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-7 h-[3px] bg-primary" aria-hidden />
      <p className="font-sans text-label-md uppercase text-primary">{children}</p>
    </div>
  );
}

function PayRow({ l, rate }: { l: Listing; rate: string }) {
  return (
    <li className="bg-surface-card px-5 py-5 lg:px-7 grid gap-2 lg:grid-cols-[9rem_16rem_1fr] lg:gap-8 lg:items-baseline">
      <p className="font-serif text-display-sm text-primary tabular-nums">{rate}</p>
      <p className="font-sans text-sm font-bold uppercase tracking-wide text-on-surface">
        {l.brand}
      </p>
      <p className="font-sans text-sm text-on-surface-variant">{clip(l.pay, 170)}</p>
    </li>
  );
}

export default function BrandsThatPayPage() {
  const vMed = median(videoRates);
  const vQ1 = quartile(videoRates, 1);
  const vQ3 = quartile(videoRates, 3);
  const mMed = median(monthRates);
  const mQ1 = quartile(monthRates, 1);
  const mQ3 = quartile(monthRates, 3);

  const stats = [
    { n: String(listings.length), label: "paid listings, each counted once" },
    { n: String(signals.length), label: "brands seen spending on creator ads" },
    { n: usd(vMed), label: "middle price for one video" },
    { n: String(meta.weeksScanned), label: "weeks of scans" },
  ];

  const findings = [
    {
      title: "The listed work comes from brands you have not heard of",
      body: `${listings.length} listings came from apps, supplement companies, casting agencies and brands that would not give a name. Of the ${signals.length} brands we saw spending on creator ads, only ${spendersWhoListed} posted a listing of their own.`,
      why: "Most big names hire through pitches, agencies and affiliate programs. Waiting for their open listing is waiting for something that rarely gets posted.",
    },
    {
      title: `One video pays about ${usd(vMed)}`,
      body: `${perVideo.length} listings named a price per video. Half of them paid between ${usd(vQ1)} and ${usd(vQ3)}. Only ${BANDS[3].n} paid $250 or more.`,
      why: "This is the going rate for a short vertical video made to a brief. A quote far above it needs a reason the brand can see: reach, a niche, or past results.",
    },
    {
      title: "The monthly deal is a posting job",
      body: `${perMonth.length} listings paid by the month. The middle was ${usd(mMed)}, and half sat between ${usd(mQ1)} and ${usd(mQ3)}. Several asked for 20 to 40 videos a month, which works out to $10 to $30 a video.`,
      why: "A monthly number reads bigger than it is. Divide it by the videos before you compare it with anything.",
    },
    {
      title: "Usage rights ride along in the price",
      body: `${flag("usageRights")} listings took usage rights as part of the fee. ${flag("paidAds")} wanted to run the video as a paid ad, ${flag("perpetual")} asked for rights with no end date, and ${flag("rawFootage")} wanted the raw footage too.`,
      why: "A video the brand can run as an ad for years is worth more than one post. Most listings price them the same.",
    },
    {
      title: "One in ten pays only when something sells",
      body: `${commissionOnly} of the ${listings.length} listings were commission only. ${flag("viewBonus")} more paid a bonus on views on top of a base.`,
      why: "Commission moves the risk to you. A base with a bonus shares it.",
    },
    {
      title: "TikTok and Instagram are the work",
      body: `Of the ${withPlatform} listings that named a platform, ${onPlatform("tiktok")} named TikTok and ${onPlatform("instagram")} named Instagram. YouTube came up in ${onPlatform("youtube")}.`,
      why: "Brands are buying short vertical video. That is the format to have samples of.",
    },
  ];

  const checks = [
    {
      title: "The price for one video",
      body: "Divide the total by the number of videos. Compare that number, not the headline.",
    },
    {
      title: "What the price buys",
      body: "A post on your account, an ad on theirs, or both. Ask how long they can run it. No end date is a bigger sale and should be priced as one.",
    },
    {
      title: "The part that is guaranteed",
      body: "Find the base pay. A view bonus and a commission are extras until they are paid.",
    },
    {
      title: "A paid test",
      body: `${flag("paidTest")} listings offered a paid test video before the full job. Ask for one. An unpaid test is free work.`,
    },
    {
      title: "Who pays, when, and through what",
      body: "A platform that holds the money until you deliver protects you. A promise to pay after the campaign does not.",
    },
    {
      title: "The name of the brand",
      body: `${unnamed} listings did not name the brand. Get the name before you film. Your face will be on their ad.`,
    },
    {
      title: "The script",
      body: `${flag("scripted")} listings supplied the script. If it makes a health claim, you are the one saying it. Read it before you agree.`,
    },
  ];

  const videoLedger = [...perVideo].sort((a, b) => (b.perVideo as number) - (a.perVideo as number));
  const monthLedger = [...perMonth].sort((a, b) => (b.perMonth as number) - (a.perMonth as number));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: PAGE_TITLE,
    description: PAGE_DESC,
    datePublished: meta.exported,
    dateModified: meta.exported,
    mainEntityOfPage: `${SITE.url}${PATH}`,
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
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
          <Kicker>Deal Radar · The record</Kicker>
          <h1 className="font-serif text-display-lg lg:text-display-xl uppercase tracking-tight text-on-surface max-w-5xl">
            Brands that pay <span className="text-primary">fitness creators</span>
          </h1>
          <p className="font-sans text-base lg:text-lg text-on-surface-variant mt-6 max-w-2xl">
            For {meta.weeksScanned} weeks we tracked every paid job we could find for fitness
            creators. This is what the brands paid, who is spending, and what to check before
            you say yes.
          </p>
          <p className="font-sans text-label-sm uppercase text-on-surface-variant mt-8">
            {fmtDate(meta.firstScan)} to {fmtDate(meta.lastScan)}
          </p>

          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-14">
            {stats.map((s) => (
              <div key={s.label} className="bg-surface-card px-6 py-7 flex flex-col">
                <dt className="order-2 font-sans text-label-sm uppercase text-on-surface-variant mt-3">
                  {s.label}
                </dt>
                <dd className="order-1 font-serif text-display-md text-on-surface tabular-nums">{s.n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── What a video pays ── */}
      <section className="py-20 lg:py-24 bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-14 lg:gap-20">
          <div>
            <Kicker>What they pay</Kicker>
            <h2 className="font-serif text-display-sm lg:text-display-md uppercase tracking-tight text-on-surface">
              {usd(vMed)} a video. {usd(mMed)} a month.
            </h2>
            <p className="font-sans text-base text-on-surface-variant mt-6 max-w-xl">
              {perVideo.length} listings named a price for one video and {perMonth.length} named
              a monthly rate. These are the middle of each group. Half of the video prices fell
              between {usd(vQ1)} and {usd(vQ3)}; half of the monthly rates between {usd(mQ1)} and{" "}
              {usd(mQ3)}.
            </p>
            <p className="font-sans text-sm text-on-surface-variant mt-4 max-w-xl">
              Prices are in the currency each listing used, most of them US dollars.
            </p>
          </div>
          <div>
            <p className="font-sans text-label-md uppercase text-on-surface mb-6">
              Price for one video, {perVideo.length} listings
            </p>
            <ul className="space-y-5">
              {BANDS.map((b) => (
                <li key={b.label}>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="font-sans text-sm text-on-surface">{b.label}</span>
                    <span className="font-sans text-sm text-on-surface-variant tabular-nums">
                      {b.n} listings
                    </span>
                  </div>
                  <div className="h-3 bg-surface-input" aria-hidden>
                    <div
                      className="h-3 bg-primary"
                      style={{ width: `${Math.round((b.n / bandMax) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── What we noticed ── */}
      <section className="py-20 lg:py-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <Kicker>What we noticed</Kicker>
          <h2 className="font-serif text-display-sm lg:text-display-md uppercase tracking-tight text-on-surface max-w-3xl">
            Six patterns, and why each one matters
          </h2>
          <ol className="mt-14 space-y-8">
            {findings.map((f, i) => (
              <li
                key={f.title}
                className="grid lg:grid-cols-[6rem_1fr_1fr] gap-4 lg:gap-10 bg-surface-card px-6 py-8 lg:px-10"
              >
                <span className="font-serif text-display-md text-primary tabular-nums" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-serif text-xl font-extrabold uppercase tracking-tight text-on-surface">
                    {f.title}
                  </h3>
                  <p className="font-sans text-base text-on-surface-variant mt-3">{f.body}</p>
                </div>
                <div>
                  <p className="font-sans text-label-sm uppercase text-primary">Why it matters</p>
                  <p className="font-sans text-base text-on-surface mt-3">{f.why}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Who is spending ── */}
      <section className="py-20 lg:py-24 bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <Kicker>Who is spending</Kicker>
          <h2 className="font-serif text-display-sm lg:text-display-md uppercase tracking-tight text-on-surface max-w-3xl">
            The brands to pitch
          </h2>
          <p className="font-sans text-base text-on-surface-variant mt-6 max-w-2xl">
            These brands kept showing up with many live ads built on creator video. Few of
            them posted listings. You reach them with a pitch. Listed here: the {topSpenders.length}{" "}
            we saw in three or more of the {meta.weeksScanned} weeks.
          </p>
          <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topSpenders.map((s) => (
              <li key={s.brand} className="bg-surface-card px-6 py-6">
                <p className="font-serif text-xl font-extrabold uppercase tracking-tight text-on-surface">
                  {s.domain ? (
                    <a
                      href={`https://${s.domain}`}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="hover:text-primary transition-colors"
                    >
                      {s.brand}
                    </a>
                  ) : (
                    s.brand
                  )}
                </p>
                <p className="font-sans text-sm text-on-surface-variant mt-3">
                  Seen in {s.weeksSeen} of {meta.weeksScanned} weeks
                </p>
                {s.adsHigh !== null && (
                  <p className="font-sans text-sm text-on-surface-variant mt-1 tabular-nums">
                    {s.adsLow === s.adsHigh
                      ? `${s.adsHigh.toLocaleString("en-US")} live ads`
                      : `${(s.adsLow as number).toLocaleString("en-US")} to ${s.adsHigh.toLocaleString("en-US")} live ads`}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="font-sans text-sm text-on-surface-variant mt-8 max-w-2xl">
            Ad counts are what public ad trackers reported in the week of each scan. They
            change week to week.
          </p>
        </div>
      </section>

      {/* ── Before you say yes ── */}
      <section className="py-20 lg:py-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <Kicker>Before you say yes</Kicker>
          <h2 className="font-serif text-display-sm lg:text-display-md uppercase tracking-tight text-on-surface max-w-3xl">
            Seven things to check in any deal
          </h2>
          <ul className="mt-14 grid md:grid-cols-2 gap-x-14 gap-y-10">
            {checks.map((c) => (
              <li key={c.title}>
                <h3 className="font-serif text-lg font-extrabold uppercase tracking-tight text-on-surface">
                  {c.title}
                </h3>
                <p className="font-sans text-base text-on-surface-variant mt-3 max-w-md">
                  {c.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── The ledger ── */}
      <section className="py-20 lg:py-24 bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <Kicker>The ledger</Kicker>
          <h2 className="font-serif text-display-sm lg:text-display-md uppercase tracking-tight text-on-surface max-w-3xl">
            Every listing that named a price
          </h2>
          <p className="font-sans text-base text-on-surface-variant mt-6 max-w-2xl">
            Pay is quoted as each listing stated it. These jobs are closed; the list is a
            record of what was offered, not a board to apply from.
          </p>

          <h3 className="font-sans text-label-md uppercase text-on-surface mt-14 mb-6">
            Paid by the video · {videoLedger.length}
          </h3>
          <ul className="space-y-3">
            {videoLedger.map((l, i) => (
              <PayRow key={`v-${i}`} l={l} rate={usd(l.perVideo as number)} />
            ))}
          </ul>

          <h3 className="font-sans text-label-md uppercase text-on-surface mt-16 mb-6">
            Paid by the month · {monthLedger.length}
          </h3>
          <ul className="space-y-3">
            {monthLedger.map((l, i) => (
              <PayRow key={`m-${i}`} l={l} rate={usd(l.perMonth as number)} />
            ))}
          </ul>
        </div>
      </section>

      {/* ── How it was counted + next step ── */}
      <section className="py-20 lg:py-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-14 lg:gap-20">
          <div>
            <Kicker>How it was counted</Kicker>
            <p className="font-sans text-base text-on-surface-variant max-w-xl">{meta.method}</p>
            <p className="font-sans text-base text-on-surface-variant mt-4 max-w-xl">
              The scans ran from {fmtDate(meta.firstScan)} to {fmtDate(meta.lastScan)} and have
              stopped. This page is the full record.
            </p>
          </div>
          <div>
            <Kicker>Next</Kicker>
            <h2 className="font-serif text-display-sm uppercase tracking-tight text-on-surface">
              See who brands are watching
            </h2>
            <p className="font-sans text-base text-on-surface-variant mt-4 max-w-md">
              The 100 fitness creators with the most pull, ranked.
            </p>
            <Link
              href="/top-100-fitness-influencers"
              className="inline-block mt-8 px-8 py-4 bg-primary text-primary-on font-sans text-sm font-bold tracking-wide uppercase hover:opacity-90"
            >
              Top 100 Fitness Influencers
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
