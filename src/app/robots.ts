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
  const publicPaths = ['/', '/rules', '/strategy', '/stats', '/llms.txt', '/llms-full.txt'];
  const privatePaths = ['/api/', '/admin', '/room/'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: publicPaths,
        disallow: privatePaths,
      },
      // Explicitly welcome major search & AI answer/generative engines (SEO / GEO / AEO)
      {
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Bingbot',
          'DuckDuckBot',
          'Baiduspider',
          'Applebot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'ClaudeBot',
          'Claude-SearchBot',
          'Claude-User',
          'Claude-Web',
          'PerplexityBot',
          'Perplexity-User',
          'Google-Extended',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'Amazonbot',
          'MistralAI-User',
        ],
        allow: publicPaths,
        disallow: privatePaths,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
