import { getListing } from "@/lib/agent";
import { agentJson } from "@/lib/agent/http";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = getListing(slug);
  return listing ? agentJson(listing) : agentJson({ error: "No listing has that slug." }, 404);
}
