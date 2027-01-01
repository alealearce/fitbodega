import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './routing';

// Locale routing only. There are no accounts, so there is no session to refresh.
// /mcp is left out: rewritten to /en/mcp it would reach the article catch-all.
export default createIntlMiddleware(routing);

export const config = {
  matcher: ['/((?!api|mcp(?:/server-card)?$|_next|_vercel|en/opengraph-image|en/twitter-image|icon|sitemap|robots|.*\\..*).*)'],
};
