import { describe, it, expect, afterEach } from 'vitest';
import {
  buildHomeJsonLd,
  buildRulesJsonLd,
  buildStatsJsonLd,
  buildStrategyJsonLd,
  CORE_FAQ_ITEMS_EN,
  getAbsoluteUrl,
  getSiteUrl,
  STRATEGY_FAQ_ITEMS_EN,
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
    expect(getAbsoluteUrl('/strategy')).toBe('https://davinci.example.com/strategy');

    process.env.NEXT_PUBLIC_SITE_URL = 'not-a-valid-url';
    delete process.env.SITE_URL;
    expect(getSiteUrl()).toBe('https://davinci.brandonng.cc');
  });

  it('builds English-aligned Home JSON-LD (WebSite, Organization, VideoGame+WebApplication, FAQPage)', () => {
    const schemas = buildHomeJsonLd();
    expect(schemas.map((item) => item['@type'])).toEqual([
      'WebSite',
      'Organization',
      ['VideoGame', 'WebApplication'],
      'FAQPage',
    ]);

    const faq = schemas.find((item) => item['@type'] === 'FAQPage') as {
      inLanguage: string;
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(faq.inLanguage).toBe('en');
    expect(faq.mainEntity).toHaveLength(CORE_FAQ_ITEMS_EN.length);
  });

  it('builds valid Rules JSON-LD (BreadcrumbList, HowTo, FAQPage)', () => {
    const schemas = buildRulesJsonLd();
    const types = schemas.map((item) => item['@type']);
    expect(types).toEqual(['BreadcrumbList', 'HowTo', 'FAQPage']);
  });

  it('builds valid Strategy JSON-LD (BreadcrumbList, Article with Speakable, FAQPage)', () => {
    const schemas = buildStrategyJsonLd();
    expect(schemas.map((item) => item['@type'])).toEqual([
      'BreadcrumbList',
      'Article',
      'FAQPage',
    ]);

    const article = schemas.find((item) => item['@type'] === 'Article') as {
      speakable?: { '@type': string; cssSelector: string[] };
    };
    expect(article.speakable?.['@type']).toBe('SpeakableSpecification');

    const faq = schemas.find((item) => item['@type'] === 'FAQPage') as {
      mainEntity: Array<{ name: string }>;
    };
    expect(faq.mainEntity).toHaveLength(STRATEGY_FAQ_ITEMS_EN.length);
  });

  it('builds valid Stats JSON-LD (BreadcrumbList, CollectionPage)', () => {
    const schemas = buildStatsJsonLd();
    const types = schemas.map((item) => item['@type']);
    expect(types).toEqual(['BreadcrumbList', 'CollectionPage']);
  });
});
