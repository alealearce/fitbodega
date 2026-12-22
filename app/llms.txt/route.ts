import { SITE } from '@/lib/config/site';

const BASE = SITE.url;

export const revalidate = 86400;

export async function GET() {
  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is the fitness creator network: we rank fitness creators (the FitBodega 100, reviewed monthly), track the brands actively paying for creator content (the Deal Radar, updated weekly), and connect the two. Brands post deals free; creators join the Deal Radar email and complete a profile so brands can find them.

## About

- [About ${SITE.name}](${BASE}/about): Mission, story, and the team behind the network.
- [The Journal](${BASE}/community): Stories on the creators, coaches, and industry shaping training culture.

## Rankings

- [The FitBodega 100](${BASE}/top-100): Monthly world rankings across nine lists — influencers, gyms, retreats, coaches, and more.
- [Measure Up](${BASE}/measure-up): Free audit of any fitness presence, benchmarked against the 100.

## The Deal Radar

- [The Deal Board](${BASE}/deals): Fitness brand deals creators can take today, kept separate from weekly intelligence on the brands buying creator content elsewhere.
- [For Brands](${BASE}/for-brands): Post a brand deal, UGC brief, or ambassador program — free, reviewed by hand before it goes live.
- [For Creators](${BASE}/creators): Join the weekly Deal Radar email, then complete a profile so brands browsing the network can find you.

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
