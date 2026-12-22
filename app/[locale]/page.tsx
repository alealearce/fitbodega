import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { COPY, SITE } from "@/lib/config/site";
import { allPosts, latestPosts, JOURNAL_SECTIONS, type PostCard } from "@/lib/journal";
import { TOP100_LISTS } from "@/components/top100/lists";
import Top100Card from "@/components/top100/Top100Card";
import CinePhoto from "@/components/ui/CinePhoto";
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
      {/* ── Opening frame: one photograph, the masthead on top of it ── */}
      <section className="relative overflow-hidden bg-bg min-h-[100svh] flex flex-col justify-end">
        <CinePhoto photo="hero" priority push />
        <div className="relative w-full max-w-[1500px] mx-auto px-6 lg:px-10 pt-40 pb-10 lg:pb-14">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <p className="text-label-md uppercase text-primary">{SITE.tagline}</p>
          </div>
          <h1 className="font-serif text-display-2xl uppercase text-on-surface">
            Who leads fitness.
            <br />
            <span className="italic text-primary">What it pays.</span>
            <br />
            How to train.
          </h1>
          <div className="grid lg:grid-cols-[1fr_auto] lg:items-end gap-8 mt-10">
            <p className="font-sans text-base lg:text-lg text-on-surface/80 leading-relaxed max-w-xl">
              {TOP100_LISTS.length} rankings of the gyms, coaches, creators and recovery spaces
              at the top of the field. A report on what brands pay fitness creators, built
              from {payData.listings.length} paid listings. And {total} pieces on training,
              recovery and the business of both.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/community"
                className="px-8 py-4 bg-primary text-primary-on text-label-md uppercase hover:opacity-90 transition-opacity"
              >
                Read the Journal
              </Link>
              <Link
                href="/top-100"
                className="px-8 py-4 text-on-surface text-label-md uppercase hover:text-primary transition-colors backdrop-blur-sm"
                style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.35)" }}
              >
                See the Top 100
              </Link>
            </div>
          </div>
          {/* Slate line: what is in the issue, counted from the files */}
          <dl className="hidden sm:flex flex-wrap gap-x-10 gap-y-2 mt-12 pt-5 text-label-sm uppercase text-on-surface/60" style={{ boxShadow: "inset 0 1px 0 0 rgba(255,255,255,0.14)" }}>
            <div className="flex gap-2"><dt>Rankings</dt><dd className="text-on-surface tabular-nums">{String(TOP100_LISTS.length).padStart(2, "0")}</dd></div>
            <div className="flex gap-2"><dt>Names placed</dt><dd className="text-on-surface tabular-nums">{TOP100_LISTS.length * 100}</dd></div>
            <div className="flex gap-2"><dt>Paid listings read</dt><dd className="text-on-surface tabular-nums">{payData.listings.length}</dd></div>
            <div className="flex gap-2"><dt>Pieces in the Journal</dt><dd className="text-on-surface tabular-nums">{total}</dd></div>
          </dl>
        </div>
      </section>

      {/* ── The latest — one lead story, four headlines beside it ── */}
      {lead && (
        <section className="py-20 lg:py-28 bg-bg">
          <div className="max-w-[1500px] mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-3 mb-10">
              <span className="w-7 h-[3px] bg-primary" aria-hidden />
              <h2 className="text-label-md uppercase text-primary">The latest</h2>
            </div>
            <div className="grid lg:grid-cols-[1.5fr_1fr] gap-12 lg:gap-16">
              <Link
                href={`/${lead.slug}`}
                className="group relative overflow-hidden flex flex-col justify-end min-h-[460px] lg:min-h-[640px] p-6 lg:p-10 bg-surface-card"
              >
                <CinePhoto
                  photo="fogRoad"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                />
                <p className="relative text-label-sm uppercase text-on-surface/80 mb-4">
                  {sectionLabel(lead)}
                  <span className="text-on-surface/50"> / {fmtDate(lead)}</span>
                </p>
                <h3 className="relative font-serif text-3xl lg:text-[2.75rem] font-extrabold uppercase text-on-surface group-hover:text-primary transition-colors duration-300 leading-[0.98] max-w-2xl">
                  {lead.title}
                </h3>
                {lead.excerpt && (
                  <p className="relative font-sans text-base text-on-surface/75 leading-relaxed line-clamp-2 mt-5 max-w-2xl">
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
                    <span className="font-serif text-3xl font-extrabold tabular-nums text-outline-variant group-hover:text-primary transition-colors duration-300 w-10 flex-shrink-0 leading-none">
                      {String(i + 2).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-label-sm uppercase text-on-surface-variant mb-2">
                        {sectionLabel(p)}
                        {p.reading_time_minutes ? (
                          <span className="text-outline-variant"> / {p.reading_time_minutes} min</span>
                        ) : null}
                      </span>
                      <span className="block font-serif text-xl lg:text-2xl font-bold uppercase text-on-surface group-hover:text-primary transition-colors duration-300 leading-[1.08]">
                        {p.title}
                      </span>
                    </span>
                  </Link>
                ))}
                <Link
                  href="/community"
                  className="inline-flex items-center gap-2 mt-6 text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
                >
                  {COPY.communitySection.cta}
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── The line. A full frame, one sentence. DRAFT COPY for his review. ── */}
      <section className="relative overflow-hidden bg-bg">
        <CinePhoto photo="motion" scrim="scrim-flat" />
        <div className="relative max-w-[1500px] mx-auto px-6 lg:px-10 py-36 lg:py-60">
          <p className="font-serif text-display-2xl uppercase text-on-surface">
            Do the work.
            <br />
            <span className="italic text-primary">We keep the score.</span>
          </p>
          <div className="flex flex-wrap items-end justify-between gap-6 mt-10">
            <p className="font-sans text-base lg:text-lg text-on-surface/80 max-w-md">
              {TOP100_LISTS.length * 100} names, each one scored on six factors and placed.
              Reviewed every month.
            </p>
            <Link
              href="/top-100"
              className="inline-flex items-center gap-2 text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
            >
              See who placed
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── The FitBodega 100 — photo posters + view-all bar ── */}
      <section className="py-24 lg:py-32 bg-bg">
        <div className="max-w-[1500px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-7 h-[3px] bg-primary" aria-hidden />
                <p className="text-label-md uppercase text-primary">The rankings</p>
              </div>
              <h2 className="font-serif text-display-lg lg:text-display-xl uppercase text-on-surface">
                The FitBodega 100
              </h2>
              <p className="font-sans text-base text-on-surface-variant mt-4 max-w-xl">
                A hundred names per list, each one scored and placed. Creators, gyms,
                retreats, coaches, run clubs, recovery spaces and more.
              </p>
            </div>
            <Link
              href="/top-100"
              className="flex-shrink-0 inline-flex items-center gap-2 text-label-md uppercase text-on-surface hover:text-primary transition-colors duration-300"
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
                indexLabel={`${String(i + 1).padStart(2, "0")} / ${String(TOP100_LISTS.length).padStart(2, "0")}`}
                minH="min-h-[420px] lg:min-h-[560px]"
              />
            ))}
          </div>

          {/* View-all bar */}
          <Link
            href="/top-100"
            className="group relative overflow-hidden mt-3 flex items-center justify-between gap-6 bg-surface-card hover:bg-primary transition-colors duration-300 px-7 py-8 lg:px-10 lg:py-10"
          >
            <span className="relative font-serif text-2xl lg:text-3xl font-extrabold uppercase text-on-surface group-hover:text-primary-on transition-colors duration-300">
              View all {TOP100_LISTS.length} rankings
            </span>
            <ArrowUpRight
              size={28}
              className="relative flex-shrink-0 text-outline-variant group-hover:text-primary-on group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300"
            />
          </Link>
        </div>
      </section>

      {/* ── The report — what brands pay fitness creators ── */}
      <section className="relative overflow-hidden bg-surface-low">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[340px] lg:min-h-[760px]">
            <CinePhoto photo="portrait" scrim="" sizes="(min-width: 1024px) 50vw, 100vw" />
            <p className="absolute left-6 lg:left-10 bottom-6 text-label-sm uppercase text-on-surface/70">
              The report / {payData.meta.weeksScanned} weeks of paid listings
            </p>
          </div>
          <div className="px-6 lg:px-16 py-16 lg:py-24 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-7 h-[3px] bg-primary" aria-hidden />
              <p className="text-label-md uppercase text-primary">The report</p>
            </div>
            <h2 className="font-serif text-display-md lg:text-display-lg uppercase text-on-surface max-w-xl">
              What brands pay fitness creators
            </h2>
            <p className="font-sans text-base lg:text-lg text-on-surface-variant max-w-xl mt-6">
              For {payData.meta.weeksScanned} weeks we read every paid listing a fitness brand
              posted for creators and wrote down the price, the work and the fine print. The
              report has the numbers, the brands to pitch, and seven checks to run before you
              say yes.
            </p>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-10 mt-12 max-w-xl">
              {PAY_STATS.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="order-2 text-label-sm uppercase text-on-surface-variant mt-3">
                    {s.label}
                  </dt>
                  <dd className="order-1 font-serif text-5xl lg:text-6xl font-extrabold text-primary tabular-nums leading-[0.9]">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href="/brands-that-pay-fitness-creators"
              className="self-start inline-flex items-center gap-2 mt-12 px-8 py-4 bg-primary text-primary-on text-label-md uppercase transition-opacity duration-400 hover:opacity-90"
            >
              Read the report
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── The sections — every part of the Journal, with its size ── */}
      <section className="relative overflow-hidden py-24 lg:py-32 bg-bg">
        <CinePhoto photo="lift" scrim="scrim-left" />
        <div className="relative max-w-[1500px] mx-auto px-6 lg:px-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-7 h-[3px] bg-primary" aria-hidden />
            <h2 className="text-label-md uppercase text-primary">In the Journal</h2>
          </div>
          <div>
            {JOURNAL_SECTIONS.map((s) => (
              <Link
                key={s.id}
                href={`/community?category=${s.id}`}
                className="group flex items-baseline justify-between gap-6 py-4 lg:py-5 transition-colors duration-300"
              >
                <h3 className="font-serif text-3xl lg:text-5xl font-extrabold uppercase text-on-surface/90 group-hover:text-primary group-hover:italic transition-colors duration-300 leading-[0.95]">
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
          <div className="max-w-[1500px] mx-auto px-6 lg:px-10">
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
            className="w-full h-full object-cover cine-grade-soft group-hover:scale-[1.04] transition-transform duration-[1200ms]"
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
        <h3 className="font-serif text-xl lg:text-2xl font-bold uppercase text-on-surface group-hover:text-primary transition-colors duration-300 leading-[1.08]">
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
