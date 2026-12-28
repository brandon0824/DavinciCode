/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    const publicSecurityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
    ];

    const enPublicHeaders = [
      {
        key: 'Link',
        value: '</llms.txt>; rel="alternate"; type="text/plain"; title="LLMs.txt"',
      },
      { key: 'Content-Language', value: 'en' },
    ];

    const zhPublicHeaders = [
      {
        key: 'Link',
        value: '</llms.txt>; rel="alternate"; type="text/plain"; title="LLMs.txt"',
      },
      { key: 'Content-Language', value: 'zh-CN' },
    ];

    const koPublicHeaders = [
      {
        key: 'Link',
        value: '</llms.txt>; rel="alternate"; type="text/plain"; title="LLMs.txt"',
      },
      { key: 'Content-Language', value: 'ko' },
    ];

    const jaPublicHeaders = [
      {
        key: 'Link',
        value: '</llms.txt>; rel="alternate"; type="text/plain"; title="LLMs.txt"',
      },
      { key: 'Content-Language', value: 'ja' },
    ];

    const staticAssetCacheHeaders = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=604800, stale-while-revalidate=2592000',
      },
    ];

    return [
      {
        source: '/(.*)',
        headers: publicSecurityHeaders,
      },
      {
        source: '/',
        headers: enPublicHeaders,
      },
      {
        source: '/rules',
        headers: enPublicHeaders,
      },
      {
        source: '/strategy',
        headers: enPublicHeaders,
      },
      {
        source: '/coda-vs-algo',
        headers: enPublicHeaders,
      },
      {
        source: '/puzzles',
        headers: enPublicHeaders,
      },
      {
        source: '/solo',
        headers: enPublicHeaders,
      },
      {
        source: '/zh',
        headers: zhPublicHeaders,
      },
      {
        source: '/zh/:path*',
        headers: zhPublicHeaders,
      },
      {
        source: '/ko',
        headers: koPublicHeaders,
      },
      {
        source: '/ko/:path*',
        headers: koPublicHeaders,
      },
      {
        source: '/ja',
        headers: jaPublicHeaders,
      },
      {
        source: '/ja/:path*',
        headers: jaPublicHeaders,
      },
      {
        source: '/llms.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/llms-full.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      {
        source: '/d70994021eee99d218cdb3c1f96de035.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600' },
        ],
      },
      {
        source: '/:asset(favicon\\.ico|icon\\.svg|apple-touch-icon\\.png|icon-48x48\\.png|icon-96x96\\.png|icon-192x192\\.png|icon-512x512\\.png)',
        headers: staticAssetCacheHeaders,
      },
      {
        source: '/og/:path*',
        headers: staticAssetCacheHeaders,
      },
      {
        source: '/stats',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/room/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  webpack: (config) => {
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      'bufferutil': 'commonjs bufferutil',
    });
    return config;
  },
};

module.exports = nextConfig;
