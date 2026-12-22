import { PHOTOS, photoUrl, photoSrcSet, type PhotoKey } from "@/lib/photos";

// A graded photograph that fills its (relative, overflow-hidden) parent, with
// a scrim on top so type stays readable. Decorative by default: the heading
// beside it carries the meaning, so the alt is empty unless `described`.
export default function CinePhoto({
  photo,
  scrim = "scrim-bottom",
  priority = false,
  push = false,
  described = false,
  sizes = "100vw",
  className = "",
}: {
  photo: PhotoKey;
  scrim?: "scrim-bottom" | "scrim-left" | "scrim-flat" | "";
  priority?: boolean;
  push?: boolean;
  described?: boolean;
  sizes?: string;
  className?: string;
}) {
  const p = PHOTOS[photo];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden={!described}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl(photo, 2000)}
        srcSet={photoSrcSet(photo)}
        sizes={sizes}
        alt={described ? p.alt : ""}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        style={{ objectPosition: p.pos }}
        className={`w-full h-full object-cover cine-grade ${push ? "animate-push-in" : ""}`}
      />
      {scrim && <div className={`absolute inset-0 ${scrim}`} />}
    </div>
  );
}
