import { NextResponse } from 'next/server';
import { allPosts } from '@/lib/journal';

// Totals for the weekly growth report. The site has no database since
// 2026-12, so the only live number is the post count; the rest stay in the
// payload as null so the report's columns keep lining up.
export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json({
    site: 'fitbodega',
    ts: new Date().toISOString(),
    metrics: {
      listings_total: null,
      listings_verified: null,
      leads_total: null,
      newsletter_subscribers: null,
      profiles_total: null,
      profiles_signed_in: null,
      blog_posts_published: allPosts().length,
      reviews_total: null,
      social_posts_published: null,
    },
  });
}
