import type { Metadata } from "next";
import ListingPage, { listingMetadata } from "@/components/listings/ListingPage";

// A business listing at /trainers/<slug>, read from data/listings.json.
// Rendered on request, like the article pages: a build-time page list under
// the locale layout makes Vercel answer 500.
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return listingMetadata("trainers", slug);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ListingPage route="trainers" slug={slug} />;
}
