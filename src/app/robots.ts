import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function resolveRuntimeOrigin(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim()) {
    return getSiteUrl();
  }
  try {
    const h = headers();
    const rawHost = h.get('x-forwarded-host') || h.get('host');
    const rawProto = h.get('x-forwarded-proto') || 'http';
    if (rawHost) {
      const host = rawHost.split(',')[0].trim();
      const proto = rawProto.split(',')[0].trim() === 'https' ? 'https' : 'http';
      return new URL(`${proto}://${host}`).origin;
    }
  } catch {
    // fallback below
  }
  return getSiteUrl();
}

export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveRuntimeOrigin();
  const privatePaths = ['/api/', '/admin', '/room/'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/rules', '/stats', '/llms.txt', '/llms-full.txt'],
        disallow: privatePaths,
      },
      // Explicitly welcome major search & AI answer/generative engines (GEO / AEO)
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'Baiduspider',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'ClaudeBot',
          'Claude-Web',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
        ],
        allow: ['/', '/rules', '/stats', '/llms.txt', '/llms-full.txt'],
        disallow: privatePaths,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
