import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/config/site';

export default function robots(): MetadataRoute.Robots {
  const aiAgents = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-Web',
    'anthropic-ai',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
  ];
  // The public, read-only agent routes; everything else under /api/ stays closed.
  const agentRoutes = ['/api/agent/', '/mcp', '/openapi.json'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', ...agentRoutes],
        disallow: ['/api/'],
      },
      ...aiAgents.map((userAgent) => ({
        userAgent,
        allow: ['/', '/llms.txt', ...agentRoutes],
        disallow: ['/api/'],
      })),
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
