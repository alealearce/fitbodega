import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { COPY, SITE } from "@/lib/config/site";
import { allPosts, latestPosts, JOURNAL_SECTIONS, type PostCard } from "@/lib/journal";
import { TOP100_LISTS } from "@/components/top100/lists";
import Top100Card from "@/components/top100/Top100Card";
import influencersList from "@/data/top-100/fitness-influencers.json";
import gymsList from "@/data/top-100/gyms.json";
import retreatsList from "@/data/top-100/retreats.json";
import payData from "@/data/deal-radar/brands-that-pay.json";

// The front page of a magazine (2026-12): masthead → the latest → the report
// on what brands pay → the FitBodega 100 → the sections → more to read.
// Everything on it comes from files in this repo. One action: read.

// Three featured rankings on the homepage; the /top-100 hub carries all nine.
const FEATURED_TOP100 = [
  { ...TOP100_LISTS[0], top3: influencersList.entries.slice(0, 3).map((e) => e.name) },
  { ...TOP100_LISTS[1], top3: gymsList.entries.slice(0, 3).map((e) => e.name) },
  { ...TOP100_LISTS[2], top3: retreatsList.entries.slice(0, 3).map((e) => e.name) },
];

// The report's headline numbers, worked out from the same file the report reads.
function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}
const rates = (key: "perVideo" | "perMonth") =>
  payData.listings.map((l) => l[key]).filter((n): n is number => n !== null);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const PAY_STATS = [
  { value: String(payData.listings.length),  label: "Paid listings read" },
  { value: usd(median(rates("perVideo"))),   label: "Middle price for one video" },
  { value: usd(median(rates("perMonth"))),   label: "Middle monthly deal" },
  { value: String(payData.signals.length),   label: "Brands buying creator ads" },
];

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: SITE.url },
  openGraph: {
    url: SITE.url,
  },
};

const fmtDate = (p: PostCard) =>
  new Date(p.published_at ?? p.created_at).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });

const sectionLabel = (p: PostCard) =>
  JOURNAL_SECTIONS.find((s) => s.id === p.category)?.label ?? "Journal";

export default function HomePage() {
  // Our own articles only: creator spotlights live in their section, not on the front.
  const posts = latestPosts(11, { editorialOnly: true });
  const lead = posts[0];
  const next = posts.slice(1, 5);
  const more = posts.slice(5, 11);
  const total = allPosts().length;

  return (
    <>
      {/* ── Masthead ── */}
      <section className="relative overflow-hidden bg-bg">
        {/* Ambient lime glow — 4% tint, the only "shadow" this system allows */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 85% 10%, rgba(209,252,0,0.06) 0%, transparent 60%)",
          }}
        />
        <div className="relative w-full max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-24">
          <div className="flex items-center gap-3 mb-8">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary">{SITE.tagline}</p>
          </div>
          <h1 className="font-serif text-display-xl uppercase tracking-tight text-on-surface max-w-5xl">
            Who leads fitness.{" "}
            <span className="text-primary">What it pays.</span>{" "}
            How to train.
          </h1>
          <p className="font-sans text-lg text-on-surface-variant leading-relaxed max-w-2xl mt-8">
            {TOP100_LISTS.length} rankings of the gyms, coaches, creators and recovery spaces
            at the top of the field. A report on what brands pay fitness creators, built
            from {payData.listings.length} paid listings. And {total} pieces on training,
            recovery and the business of both.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-10">
            <Link
              href="/community"
              className="px-8 py-4 bg-primary text-primary-on font-sans text-sm font-bold tracking-wide uppercase hover:opacity-90 transition-opacity"
            >
              Read the Journal
            </Link>
            <Link
              href="/top-100"
              className="px-8 py-4 text-on-surface font-sans text-sm font-bold tracking-wide uppercase hover:text-primary transition-colors"
              style={{ boxShadow: "inset 0 0 0 1px rgba(72,72,71,0.3)" }}
            >
              See the Top 100
            </Link>
          </div>
        </div>
      </section>

      {/* ── The latest — one lead story, four headlines beside it ── */}
      {lead && (
        <section className="py-20 lg:py-28 bg-surface-low">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-10">
              <span className="w-7 h-[3px] bg-primary" aria-hidden />
              <h2 className="font-sans text-label-md uppercase text-primary">The latest</h2>
            </div>
            <div className="grid lg:grid-cols-[1.35fr_1fr] gap-12 lg:gap-16">
              <Link href={`/${lead.slug}`} className="group block">
                <div className="relative aspect-[16/10] bg-surface-card overflow-hidden">
                  {lead.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={lead.cover_image}
                      alt={lead.title}
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[800ms]"
                    />
                  ) : (
                    <Initial title={lead.title} />
                  )}
                </div>
                <p className="font-sans text-label-sm uppercase text-on-surface-variant mt-6 mb-3">
                  {sectionLabel(lead)}
                  <span className="text-outline-variant"> / {fmtDate(lead)}</span>
                </p>
                <h3 className="font-serif text-3xl lg:text-5xl font-extrabold tracking-tight text-on-surface group-hover:text-primary transition-colors duration-300 leading-[1.05]">
                  {lead.title}
                </h3>
                {lead.excerpt && (
                  <p className="font-sans text-base text-on-surface-variant leading-relaxed line-clamp-3 mt-4 max-w-2xl">
                    {lead.excerpt}
                  </p>
                )}
              </Link>

              <div className="flex flex-col">
                {next.map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/${p.slug}`}
                    className={`group flex gap-5 py-6 -mx-4 px-4 hover:bg-surface-card transition-colors duration-300 ${i === 0 ? "lg:pt-0" : ""}`}
                  >
                    <span className="font-serif text-2xl font-extrabold tabular-nums text-outline-variant group-hover:text-primary transition-colors duration-300 w-9 flex-shrink-0">
                      {String(i + 2).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-sans text-label-sm uppercase text-on-surface-variant mb-2">
                        {sectionLabel(p)}
                        {p.reading_time_minutes ? (
                          <span className="text-outline-variant"> / {p.reading_time_minutes} min</span>
                        ) : null}
                      </span>
                      <span className="block font-serif text-xl font-extrabold tracking-tight text-on-surface group-hover:text-primary transition-colors duration-300 leading-snug">
                        {p.title}
                      </span>
                    </span>
                  </Link>
                ))}
                <Link
                  href="/community"
                  className="inline-flex items-center gap-2 mt-6 font-sans text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
                >
                  {COPY.communitySection.cta}
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── The report — what brands pay fitness creators ── */}
      <section className="bg-lime-gradient">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-20">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-7 h-[3px] bg-primary-on" aria-hidden />
            <p className="font-sans text-label-md uppercase text-primary-on">The report</p>
          </div>
          <h2 className="font-serif text-3xl lg:text-5xl font-extrabold uppercase tracking-tight text-primary-on max-w-4xl">
            What brands pay fitness creators
          </h2>
          <p className="font-sans text-lg text-primary-on/80 max-w-2xl mt-6">
            For {payData.meta.weeksScanned} weeks we read every paid listing a fitness brand
            posted for creators and wrote down the price, the work and the fine print. The
            report has the numbers, the brands to pitch, and seven checks to run before you
            say yes.
          </p>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 mt-12">
            {PAY_STATS.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dt className="order-2 font-sans text-label-sm uppercase text-primary-on/70 mt-2">
                  {s.label}
                </dt>
                <dd className="order-1 font-serif text-5xl lg:text-6xl font-extrabold tracking-tighter text-primary-on tabular-nums">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            href="/brands-that-pay-fitness-creators"
            className="inline-flex items-center gap-2 mt-12 px-8 py-4 bg-bg text-on-surface font-sans text-sm font-bold tracking-wide uppercase transition-opacity duration-400 hover:opacity-90"
          >
            Read the report
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── The FitBodega 100 — featured poster cards + view-all bar ── */}
      <section className="py-24 lg:py-32 bg-bg">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-7 h-[3px] bg-primary" aria-hidden />
                <p className="font-sans text-label-md uppercase text-primary">The rankings</p>
              </div>
              <h2 className="font-serif text-display-md uppercase text-on-surface">
                The FitBodega 100
              </h2>
              <p className="font-sans text-base text-on-surface-variant mt-4 max-w-xl">
                A hundred names per list, each one scored and placed. Creators, gyms,
                retreats, coaches, run clubs, recovery spaces and more.
              </p>
            </div>
            <Link
              href="/top-100"
              className="flex-shrink-0 inline-flex items-center gap-2 font-sans text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
            >
              The full index
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {FEATURED_TOP100.map((f, i) => (
              <Top100Card
                key={f.slug}
                slug={f.slug}
                navLabel={f.navLabel}
                top3={f.top3}
                lime={i === 1}
                indexLabel={`${String(i + 1).padStart(2, "0")} / ${String(TOP100_LISTS.length).padStart(2, "0")}`}
              />
            ))}
          </div>

          {/* View-all bar — same watermark language, full width */}
          <Link
            href="/top-100"
            className="group relative overflow-hidden mt-3 flex items-center justify-between gap-6 bg-surface-card hover:bg-primary transition-colors duration-300 px-7 py-8 lg:px-10 lg:py-10"
          >
            <span
              aria-hidden
              className="pointer-events-none select-none absolute -top-16 right-6 font-serif font-extrabold leading-none tracking-tighter text-[11rem] text-on-surface/[0.05] group-hover:text-primary-on/10 transition-colors duration-300"
            >
              100
            </span>
            <span className="relative font-serif text-xl lg:text-3xl font-extrabold uppercase tracking-tight text-on-surface group-hover:text-primary-on transition-colors duration-300">
              View all {TOP100_LISTS.length} rankings
            </span>
            <ArrowUpRight
              size={22}
              className="relative flex-shrink-0 text-outline-variant group-hover:text-primary-on group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300"
            />
          </Link>
        </div>
      </section>

      {/* ── The sections — every part of the Journal, with its size ── */}
      <section className="py-20 lg:py-24 bg-surface-low">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <h2 className="font-sans text-label-md uppercase text-primary">In the Journal</h2>
          </div>
          <div>
            {JOURNAL_SECTIONS.map((s) => (
              <Link
                key={s.id}
                href={`/community?category=${s.id}`}
                className="group flex items-baseline justify-between gap-6 py-6 hover:bg-surface-card -mx-6 lg:-mx-8 px-6 lg:px-8 transition-colors duration-300"
              >
                <h3 className="font-serif text-2xl lg:text-4xl font-extrabold uppercase tracking-tight text-on-surface group-hover:text-primary transition-colors duration-300">
                  {s.label}
                </h3>
                <span className="flex items-baseline gap-4 flex-shrink-0">
                  <span className="font-sans text-label-sm uppercase text-on-surface-variant tabular-nums">
                    {s.count} {s.count === 1 ? "piece" : "pieces"}
                  </span>
                  <ArrowUpRight
                    size={20}
                    className="self-center text-outline-variant group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── More to read ── */}
      {more.length > 0 && (
        <section className="py-24 lg:py-32 bg-bg">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-7 h-[3px] bg-primary" aria-hidden />
                  <p className="font-sans text-label-md uppercase text-primary">
                    {COPY.communitySection.kicker}
                  </p>
                </div>
                <h2 className="font-serif text-display-md uppercase text-on-surface">
                  More to read
                </h2>
              </div>
              <Link
                href="/community"
                className="flex-shrink-0 inline-flex items-center gap-2 font-sans text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
              >
                {COPY.communitySection.cta}
                <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-14">
              {more.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Initial({ title }: { title: string }) {
  return (
    <div className="w-full h-full flex items-end p-5">
      <span className="font-serif text-6xl font-extrabold text-surface-bright select-none">
        {title.charAt(0)}
      </span>
    </div>
  );
}

// ── Blog Card — image-led, open layout, no container chrome ─────────────────

function BlogCard({ post }: { post: PostCard }) {
  return (
    <Link href={`/${post.slug}`} className="group block">
      <div className="relative aspect-[16/10] bg-surface-card overflow-hidden">
        {post.cover_image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_image}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[800ms]"
          />
        ) : (
          <Initial title={post.title} />
        )}
      </div>
      <div className="pt-5">
        <p className="font-sans text-label-sm uppercase text-on-surface-variant mb-3">
          {sectionLabel(post)}
          {post.reading_time_minutes ? (
            <span className="text-outline-variant"> / {post.reading_time_minutes} min</span>
          ) : null}
        </p>
        <h3 className="font-serif text-xl font-extrabold tracking-tight text-on-surface group-hover:text-primary transition-colors duration-300 leading-snug">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="font-sans text-sm text-on-surface-variant leading-relaxed line-clamp-2 mt-3">
            {post.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}
