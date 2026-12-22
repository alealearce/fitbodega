import { SITE } from '@/lib/config/site';
import { allPosts, JOURNAL_SECTIONS } from '@/lib/journal';
import { TOP100_LISTS } from '@/components/top100/lists';
import payData from '@/data/deal-radar/brands-that-pay.json';

const BASE = SITE.url;

export const dynamic = 'force-static';

export function GET() {
  const posts = allPosts().length;
  const lists = TOP100_LISTS.map((l) => `- [${l.title}](${BASE}${l.slug}): ${l.desc}.`).join('\n');
  const sections = JOURNAL_SECTIONS.map(
    (s) => `- [${s.label}](${BASE}/community?category=${s.id}): ${s.count} ${s.count === 1 ? 'article' : 'articles'}.`,
  ).join('\n');
  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a fitness and recovery magazine. It publishes three things: the FitBodega 100 (ranked lists of creators, gyms, coaches, retreats and recovery spaces, each with its scoring method), the Journal (${posts} articles on training, recovery and the creator business), and a report on what brands pay fitness creators. The site has no accounts, no forms and nothing for sale.

## Rankings

- [The FitBodega 100](${BASE}/top-100): The index of every ranked list.
${lists}
- [Vancouver 50](${BASE}/top-50-fitness-influencers-vancouver): The 50 people who move fitness in Vancouver.

## The report

- [Brands that pay fitness creators](${BASE}/brands-that-pay-fitness-creators): What ${payData.listings.length} paid listings from fitness brands offered creators over ${payData.meta.weeksScanned} weeks of 2026: price per video, monthly deals, contract terms, the brands to pitch, and seven checks before saying yes.

## The Journal

- [The Journal](${BASE}/community): Every article, newest first.
${sections}
- [RSS feed](${BASE}/feed.xml)

## About

- [About ${SITE.name}](${BASE}/about): Who makes the magazine.

## Contact

- Email: ${SITE.supportEmail}
- Web: ${BASE}
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400',
    },
  });
}
