import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { buildSitemapEntries, getSiteUrl } from '@/lib/seo';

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
  return buildSitemapEntries(resolveRuntimeOrigin());
}
