import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CinePhoto from "@/components/ui/CinePhoto";
import { PHOTOS, type PhotoKey } from "@/lib/photos";

// Poster for a FitBodega 100 list: a graded photograph, the list's place in
// the series, its name, and the three names at the top. On hover the frame
// pushes in and the title turns lime. Used by the /top-100 hub and the
// homepage so the series reads the same everywhere.
export default function Top100Card({
  slug,
  navLabel,
  top3,
  indexLabel,
  minH = "min-h-[380px] lg:min-h-[460px]",
}: {
  slug: string;
  navLabel: string;
  top3?: readonly string[];
  /** Kept so older callers compile; the photo poster has no lime variant. */
  lime?: boolean;
  indexLabel?: string;
  minH?: string;
}) {
  const hasPhoto = slug in PHOTOS;
  return (
    <Link
      href={slug}
      className={`group relative overflow-hidden flex flex-col justify-between ${minH} p-6 lg:p-7 bg-surface-card`}
    >
      {hasPhoto && (
        <CinePhoto
          photo={slug as PhotoKey}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]"
        />
      )}

      <div className="relative flex items-start justify-between">
        <span className="text-label-sm uppercase tabular-nums text-on-surface/80">
          {indexLabel ?? "The FitBodega 100"}
        </span>
        <ArrowUpRight
          size={20}
          className="flex-shrink-0 text-on-surface/70 transition-all duration-300 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1"
        />
      </div>

      <div className="relative pt-10">
        {/* "Top 100" stays inside the heading so the heading still names the list */}
        <h3>
          <span className="block text-label-sm uppercase text-primary mb-2">Top 100</span>
          <span className="block font-serif text-3xl lg:text-4xl font-extrabold uppercase leading-[0.95] text-on-surface transition-colors duration-300 group-hover:text-primary">
            {navLabel}
          </span>
        </h3>
        {top3 && top3.length > 2 && (
          <ol className="mt-5 space-y-1 text-label-sm uppercase text-on-surface/75">
            {top3.slice(0, 3).map((n, i) => (
              <li key={n} className="flex gap-3">
                <span className="tabular-nums text-on-surface/45">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate">{n}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Link>
  );
}
