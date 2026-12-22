import { NextResponse } from 'next/server';
import { allPosts } from '@/lib/journal';
import { SITE } from '@/lib/config/site';

export const dynamic = 'force-static';

function escapeXml(str: string): string {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

const abs = (u: string) => (u.startsWith('/') ? `${SITE.url}${u}` : u);
const mime = (u: string) =>
  /\.png(\?|$)/i.test(u) ? 'image/png' : /\.webp(\?|$)/i.test(u) ? 'image/webp' : 'image/jpeg';

export function GET() {
  const posts = allPosts().slice(0, 50);
  const stamp = (p: (typeof posts)[number]) => new Date(p.published_at ?? p.created_at).toUTCString();
  const lastBuildDate = posts[0] ? stamp(posts[0]) : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url        = `${SITE.url}/${post.slug}`;
      const categories = (post.tags ?? [])
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join('\n        ');

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.excerpt ?? '')}</description>
      <author>${escapeXml(SITE.email)} (${escapeXml(post.author ?? SITE.name)})</author>
      <pubDate>${stamp(post)}</pubDate>
      ${categories}
      ${post.cover_image ? `<enclosure url="${escapeXml(abs(post.cover_image))}" type="${mime(post.cover_image)}" length="0"/>` : ''}
    </item>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.name)} — The Journal</title>
    <link>${SITE.url}/community</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>${SITE.url}${SITE.logo}</url>
      <title>${escapeXml(SITE.name)}</title>
      <link>${SITE.url}</link>
    </image>
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
