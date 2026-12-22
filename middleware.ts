import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './routing';

// Locale routing only. There are no accounts, so there is no session to refresh.
export default createIntlMiddleware(routing);

export const config = {
  matcher: ['/((?!api|_next|_vercel|en/opengraph-image|en/twitter-image|icon|sitemap|robots|.*\\..*).*)'],
};
