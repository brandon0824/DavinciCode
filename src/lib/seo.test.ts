import { describe, it, expect, afterEach } from 'vitest';
import {
  buildHomeJsonLd,
  buildRulesJsonLd,
  buildStatsJsonLd,
  CORE_FAQ_ITEMS,
  getAbsoluteUrl,
  getSiteUrl,
} from './seo';

describe('SEO / GEO / AEO helpers', () => {
  const originalPublicUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalSiteUrl = process.env.SITE_URL;

  afterEach(() => {
    if (originalPublicUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalPublicUrl;
    if (originalSiteUrl === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = originalSiteUrl;
  });

  it('normalizes NEXT_PUBLIC_SITE_URL and falls back cleanly on invalid input', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://davinci.example.com/sub/path/';
    expect(getSiteUrl()).toBe('https://davinci.example.com');
    expect(getAbsoluteUrl('/rules')).toBe('https://davinci.example.com/rules');

    process.env.NEXT_PUBLIC_SITE_URL = 'not-a-valid-url';
    delete process.env.SITE_URL;
    expect(getSiteUrl()).toBe('http://localhost:60824');
  });

  it('builds valid Home JSON-LD (WebSite, VideoGame, FAQPage)', () => {
    const schemas = buildHomeJsonLd();
    const types = schemas.map((item) => item['@type']);
    expect(types).toEqual(['WebSite', 'VideoGame', 'FAQPage']);

    const faq = schemas.find((item) => item['@type'] === 'FAQPage') as {
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(faq.mainEntity).toHaveLength(CORE_FAQ_ITEMS.length);
  });

  it('builds valid Rules JSON-LD (BreadcrumbList, HowTo, FAQPage)', () => {
    const schemas = buildRulesJsonLd();
    const types = schemas.map((item) => item['@type']);
    expect(types).toEqual(['BreadcrumbList', 'HowTo', 'FAQPage']);
  });

  it('builds valid Stats JSON-LD (BreadcrumbList, CollectionPage)', () => {
    const schemas = buildStatsJsonLd();
    const types = schemas.map((item) => item['@type']);
    expect(types).toEqual(['BreadcrumbList', 'CollectionPage']);
  });
});
