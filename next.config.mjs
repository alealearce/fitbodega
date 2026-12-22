import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Ensure the social-card logo PNGs are bundled into the serverless function
  // (the image route reads them from public/social via fs at render time).
  outputFileTracingIncludes: {
    '/api/social/image': ['./public/social/**'],
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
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

      // ── The directory was removed 2026-12-21 (24 listings, none claimed, no
      // search visits). Every old address lands on the closest Top 100 list.
      { source: '/directory', destination: '/top-100', permanent: true },
      { source: '/directory/:path*', destination: '/top-100', permanent: true },
      { source: '/listing', destination: '/top-100', permanent: true },
      { source: '/listing/:path*', destination: '/top-100', permanent: true },
      { source: '/claim', destination: '/top-100', permanent: true },
      { source: '/claim/:path*', destination: '/top-100', permanent: true },
      { source: '/submit', destination: '/top-100', permanent: true },
      { source: '/submit/:path*', destination: '/top-100', permanent: true },
      { source: '/search', destination: '/top-100', permanent: true },
      { source: '/search/:path*', destination: '/top-100', permanent: true },
      { source: '/youth-sports', destination: '/top-100', permanent: true },
      { source: '/youth-sports/:path*', destination: '/top-100', permanent: true },
      { source: '/gyms', destination: '/top-100-gyms', permanent: true },
      { source: '/gyms/:path*', destination: '/top-100-gyms', permanent: true },
      { source: '/recovery', destination: '/top-100-recovery-spaces', permanent: true },
      { source: '/recovery/:path*', destination: '/top-100-recovery-spaces', permanent: true },
      { source: '/trainers', destination: '/top-100-online-fitness-coaches', permanent: true },
      { source: '/trainers/:path*', destination: '/top-100-online-fitness-coaches', permanent: true },
      { source: '/clubs', destination: '/top-100-run-clubs', permanent: true },
      { source: '/clubs/:path*', destination: '/top-100-run-clubs', permanent: true },
      { source: '/nutritionists', destination: '/top-100-nutritionists', permanent: true },
      { source: '/nutritionists/:path*', destination: '/top-100-nutritionists', permanent: true },
      { source: '/health-food-stores', destination: '/top-100-health-food-stores', permanent: true },
      { source: '/health-food-stores/:path*', destination: '/top-100-health-food-stores', permanent: true },
      { source: '/llms-full.txt', destination: '/llms.txt', permanent: true },
    ];
  },

  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://*.vercel-insights.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' https: data: blob:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.vercel-insights.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://stats.g.doubleclick.net",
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
