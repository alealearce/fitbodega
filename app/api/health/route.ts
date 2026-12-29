import { NextResponse } from 'next/server';
import { allPosts } from '@/lib/journal';
import { TOP100_LISTS } from '@/components/top100/lists';
import { allListings } from '@/lib/listings';

// Health check for a site with no outside services (no database, no email,
// no AI calls since 2026-12). It proves the content shipped with the build:
// the Journal has posts and the Top 100 registry has lists. Read by the daily
// health-check runner and by ops/error-sweep/ship.py after each release.
export const dynamic = 'force-static';

const SITE_ID = 'fitbodega';

export function GET() {
  const checks = {
    journal: allPosts().length > 0 ? 'ok' : 'fail',
    top100: TOP100_LISTS.length > 0 ? 'ok' : 'fail',
    listings: allListings().length > 0 ? 'ok' : 'fail',
  };
  const ok = Object.values(checks).every((v) => v === 'ok');
  return NextResponse.json(
    { status: ok ? 'ok' : 'degraded', ok, site: SITE_ID, ts: new Date().toISOString(), checks },
    { status: ok ? 200 : 503 },
  );
}
