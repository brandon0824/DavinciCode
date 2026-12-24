import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getSiteUrl, SITE_LAST_MODIFIED } from '@/lib/seo';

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

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveRuntimeOrigin();
  const contentLastMod = new Date(SITE_LAST_MODIFIED);

  return [
    {
      url: `${siteUrl}/`,
      lastModified: contentLastMod,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/rules`,
      lastModified: contentLastMod,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/strategy`,
      lastModified: contentLastMod,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/stats`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    },
  ];
}
