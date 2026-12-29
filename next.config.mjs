import { readFileSync } from 'node:fs';

// Business listings that have their own page (data/listings.json). Their
// addresses are kept out of the directory redirects below, so /gyms/<slug>
// reaches the page while every other old directory address still redirects.
const LISTINGS = JSON.parse(readFileSync(new URL('./data/listings.json', import.meta.url), 'utf8'));
const LISTING_ROUTE = { gym: 'gyms', recovery: 'recovery', trainer: 'trainers' };
const restExcept = (route) => {
  const slugs = LISTINGS.filter((l) => LISTING_ROUTE[l.type] === route).map((l) => l.slug);
  return slugs.length ? `/${route}/:path((?!(?:${slugs.join('|')})$).+)` : `/${route}/:path*`;
};

import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { hostname: 'fitbodega.com' },
      { protocol: 'https', hostname: '**' },
    ],
  },

  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.fitbodega.com' }],
        destination: 'https://fitbodega.com/:path*',
        permanent: true,
      },

      // ── WordPress/WooCommerce-era URLs (old supplement store) ────────────
      // Blog posts already lived at root-level /:slug and keep serving there.
      // Store/category shapes consolidate into the closest directory hub.
      { source: '/shop',              destination: '/top-100-health-food-stores', permanent: true },
      { source: '/shop/:path*',       destination: '/top-100-health-food-stores', permanent: true },
      { source: '/product/:path*',    destination: '/top-100-health-food-stores', permanent: true },
      { source: '/product-category/:path*', destination: '/top-100-health-food-stores', permanent: true },
      { source: '/category/:path*',   destination: '/community', permanent: true },
      { source: '/tag/:path*',        destination: '/community', permanent: true },
      { source: '/author/:path*',     destination: '/community', permanent: true },
      { source: '/blog',              destination: '/community', permanent: true },
      { source: '/blogs/:path*',      destination: '/community', permanent: true },

      // ── The directory was removed 2026-12-21. Every old address lands on the
      // closest Top 100 list, except the listings owners asked for, which got
      // their pages back 2026-12-28 (data/listings.json; see restExcept above).
      // RÖK Spas had two rows; the one we wrote points at the one they wrote.
      { source: '/recovery/rok-spas-denver-6j1t9', destination: '/recovery/r-k-spas-denver-46ope', permanent: true },
      // /directory itself is a page again (2026-12-28); its old sub-pages still redirect.
      { source: '/directory/:path+', destination: '/directory', permanent: true },
      { source: '/listing', destination: '/top-100', permanent: true },
      { source: '/listing/:path*', destination: '/top-100', permanent: true },
      ...LISTINGS.map((l) => ({ source: `/claim/${l.slug}`, destination: `/${LISTING_ROUTE[l.type]}/${l.slug}`, permanent: true })),
      { source: '/claim', destination: '/directory', permanent: true },
      { source: '/claim/:path*', destination: '/directory', permanent: true },
      { source: '/submit', destination: '/directory', permanent: true },
      { source: '/submit/:path*', destination: '/directory', permanent: true },
      { source: '/search', destination: '/top-100', permanent: true },
      { source: '/search/:path*', destination: '/top-100', permanent: true },
      { source: '/youth-sports', destination: '/top-100', permanent: true },
      { source: '/youth-sports/:path*', destination: '/top-100', permanent: true },
      { source: '/gyms', destination: '/top-100-gyms', permanent: true },
      { source: restExcept('gyms'), destination: '/top-100-gyms', permanent: true },
      { source: '/recovery', destination: '/top-100-recovery-spaces', permanent: true },
      { source: restExcept('recovery'), destination: '/top-100-recovery-spaces', permanent: true },
      { source: '/trainers', destination: '/top-100-online-fitness-coaches', permanent: true },
      { source: restExcept('trainers'), destination: '/top-100-online-fitness-coaches', permanent: true },
      { source: '/clubs', destination: '/top-100-run-clubs', permanent: true },
      { source: '/clubs/:path*', destination: '/top-100-run-clubs', permanent: true },
      { source: '/nutritionists', destination: '/top-100-nutritionists', permanent: true },
      { source: '/nutritionists/:path*', destination: '/top-100-nutritionists', permanent: true },
      { source: '/health-food-stores', destination: '/top-100-health-food-stores', permanent: true },
      { source: '/health-food-stores/:path*', destination: '/top-100-health-food-stores', permanent: true },
      { source: '/llms-full.txt', destination: '/llms.txt', permanent: true },

      // ── The site went standalone 2026-12 (no database, no accounts, no
      // forms). The deal pages land on the fixed report built from their data;
      // the account pages go home and stay temporary in case sign-in returns.
      { source: '/deals', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/deals/:path*', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/creators', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/creators/:path*', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/for-brands', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/for-brands/:path*', destination: '/brands-that-pay-fitness-creators', permanent: true },
      { source: '/measure-up', destination: '/top-100', permanent: true },
      { source: '/measure-up/:path*', destination: '/top-100', permanent: true },
      { source: '/top-100/claim', destination: '/top-100', permanent: true },
      { source: '/top-100/claim/:path*', destination: '/top-100', permanent: true },
      { source: '/login', destination: '/', permanent: false },
      { source: '/signup', destination: '/', permanent: false },
      { source: '/forgot-password', destination: '/', permanent: false },
      { source: '/reset-password', destination: '/', permanent: false },
      { source: '/unsubscribe', destination: '/', permanent: false },
      { source: '/dashboard', destination: '/', permanent: false },
      { source: '/dashboard/:path*', destination: '/', permanent: false },
      { source: '/admin', destination: '/', permanent: false },
      { source: '/admin/:path*', destination: '/', permanent: false },
    ];
  },

  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://*.vercel-insights.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' https: data: blob:",
      "connect-src 'self' https://*.vercel-insights.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://stats.g.doubleclick.net",
      "frame-src 'none'",
      "worker-src 'self' blob:",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join('; ');

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
