import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import {
  buildComparisonJsonLd,
  buildHomeJsonLd,
  buildHreflangAlternates,
  buildPageMetadata,
  buildPuzzlesJsonLd,
  buildRobotsConfig,
  buildRulesJsonLd,
  buildSitemapEntries,
  buildStatsJsonLd,
  buildStrategyJsonLd,
  buildZhHomeJsonLd,
  buildZhRulesJsonLd,
  buildZhStrategyJsonLd,
  CORE_FAQ_ITEMS,
  CORE_FAQ_ITEMS_EN,
  getAbsoluteUrl,
  getSiteUrl,
  SITE_BILINGUAL_NAME,
  SITE_DEFAULT_DESCRIPTION,
  SITE_LAST_MODIFIED,
  SITE_PUBLISHED_DATE,
  SITE_ZH_DESCRIPTION,
  STRATEGY_FAQ_ITEMS_EN,
  STRATEGY_FAQ_ITEMS_ZH,
  STRATEGY_GLOSSARY_EN,
  STRATEGY_GLOSSARY_ZH,
} from './seo';

function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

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

    const howTo = schemas.find((item) => item['@type'] === 'HowTo') as {
      author?: { name?: string };
      publisher?: { name?: string };
      step: Array<{ url: string }>;
    };
    expect(howTo.author?.name).toBe('Da Vinci Code Online');
    expect(howTo.publisher?.name).toBe('Da Vinci Code Online');
    expect(howTo.step.map((s) => s.url)).toEqual([
      'https://davinci.brandonng.cc/rules#step-1',
      'https://davinci.brandonng.cc/rules#step-2',
      'https://davinci.brandonng.cc/rules#step-3',
      'https://davinci.brandonng.cc/rules#step-4',
      'https://davinci.brandonng.cc/rules#step-5',
    ]);
  });

  it('builds valid Strategy JSON-LD (BreadcrumbList, Article with Speakable, DefinedTermSet, FAQPage)', () => {
    const schemas = buildStrategyJsonLd();
    expect(schemas.map((item) => item['@type'])).toEqual([
      'BreadcrumbList',
      'Article',
      'DefinedTermSet',
      'FAQPage',
    ]);

    const article = schemas.find((item) => item['@type'] === 'Article') as {
      author?: { '@type': string; name: string };
      publisher?: { '@type': string; name: string; logo?: { url: string } };
      image?: { '@type': string; width: number; height: number };
      speakable?: { '@type': string; cssSelector: string[] };
    };
    expect(article.speakable?.['@type']).toBe('SpeakableSpecification');
    expect(article.author?.['@type']).toBe('Organization');
    expect(article.author?.name).toBe('Da Vinci Code Online');
    expect(article.publisher?.logo?.url).toBe('https://davinci.brandonng.cc/icon-512x512.png');
    expect(article.image?.['@type']).toBe('ImageObject');
    expect(article.image?.width).toBe(1200);
    expect(article.image?.height).toBe(630);

    const glossary = schemas.find((item) => item['@type'] === 'DefinedTermSet') as {
      hasDefinedTerm: Array<{ '@type': string; name: string }>;
    };
    expect(glossary.hasDefinedTerm).toHaveLength(STRATEGY_GLOSSARY_EN.length);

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

  it('preserves OpenGraph siteName/locale, sets page-specific Twitter tags, and emits bidirectional hreflang', () => {
    const meta = buildPageMetadata({
      title: 'Strategy Guide',
      description: 'Exact tile odds and tactics.',
      path: '/strategy',
      enPath: '/strategy',
      zhPath: '/zh/strategy',
      locale: 'en',
      ogType: 'article',
      ogTitle: 'Strategy Guide OG',
      ogImage: { url: '/strategy/opengraph-image', alt: 'Strategy Card' },
      articleSection: 'Board Game Strategy',
    });

    expect(meta.alternates?.canonical).toBe('/strategy');
    expect(meta.alternates?.types?.['text/plain']).toEqual([
      {
        url: '/llms.txt',
        title: 'LLMs.txt — AI Search & Answer Engine Reference',
      },
    ]);
    expect(meta.alternates?.languages).toEqual({
      en: '/strategy',
      'zh-Hans': '/zh/strategy',
      'zh-CN': '/zh/strategy',
      'x-default': '/strategy',
    });

    const og = meta.openGraph as Record<string, unknown>;
    expect(og.siteName).toBe(SITE_BILINGUAL_NAME);
    expect(og.locale).toBe('en_US');
    expect(og.alternateLocale).toEqual(['zh_CN']);
    expect(og.type).toBe('article');
    expect(og.title).toBe('Strategy Guide OG');
    expect(og.images).toHaveLength(1);

    const tw = meta.twitter as Record<string, unknown>;
    expect(tw.card).toBe('summary_large_image');
    expect(tw.title).toBe('Strategy Guide OG');
    expect(tw.description).toBe('Exact tile odds and tactics.');
    expect(tw.images).toHaveLength(1);
  });

  it('builds valid Chinese JSON-LD schemas (zh home, zh rules, zh strategy) with inLanguage zh-CN', () => {
    const zhHome = buildZhHomeJsonLd();
    expect(zhHome.map((item) => item['@type'])).toEqual([
      'WebPage',
      'BreadcrumbList',
      ['VideoGame', 'WebApplication'],
      'FAQPage',
    ]);
    const zhHomeFaq = zhHome[3] as { inLanguage: string; mainEntity: unknown[] };
    expect(zhHomeFaq.inLanguage).toBe('zh-CN');
    expect(zhHomeFaq.mainEntity).toHaveLength(CORE_FAQ_ITEMS.length);

    const zhRules = buildZhRulesJsonLd();
    expect(zhRules.map((item) => item['@type'])).toEqual(['BreadcrumbList', 'HowTo', 'FAQPage']);
    expect((zhRules[1] as { tool?: unknown[]; speakable?: { '@type': string } }).tool?.length).toBe(1);
    expect((zhRules[1] as { speakable?: { '@type': string } }).speakable?.['@type']).toBe(
      'SpeakableSpecification'
    );

    const zhStrategy = buildZhStrategyJsonLd();
    expect(zhStrategy.map((item) => item['@type'])).toEqual([
      'BreadcrumbList',
      'Article',
      'DefinedTermSet',
      'FAQPage',
    ]);
    const zhGlossary = zhStrategy[2] as { hasDefinedTerm: unknown[] };
    expect(zhGlossary.hasDefinedTerm).toHaveLength(STRATEGY_GLOSSARY_ZH.length);
    const zhStratFaq = zhStrategy[3] as { mainEntity: unknown[] };
    expect(zhStratFaq.mainEntity).toHaveLength(STRATEGY_FAQ_ITEMS_ZH.length);
  });

  it('builds valid Comparison and Puzzles JSON-LD in both en and zh with all 5 quiz puzzles', () => {
    const enComp = buildComparisonJsonLd('en');
    const zhComp = buildComparisonJsonLd('zh');
    expect(enComp.map((item) => item['@type'])).toEqual(['BreadcrumbList', 'Article', 'FAQPage']);
    expect((zhComp[1] as { inLanguage: string }).inLanguage).toBe('zh-CN');
    expect((enComp[1] as { about: unknown[] }).about).toHaveLength(3);

    const enPuzzles = buildPuzzlesJsonLd('en');
    const zhPuzzles = buildPuzzlesJsonLd('zh');
    expect(enPuzzles.map((item) => item['@type'])).toEqual(['BreadcrumbList', 'Quiz', 'FAQPage']);
    expect((zhPuzzles[1] as { inLanguage: string }).inLanguage).toBe('zh-CN');
    expect((enPuzzles[1] as { hasPart: unknown[] }).hasPart).toHaveLength(5);
    expect((zhPuzzles[1] as { hasPart: unknown[] }).hasPart).toHaveLength(5);
    expect((enPuzzles[1] as { speakable?: { '@type': string } }).speakable?.['@type']).toBe(
      'SpeakableSpecification'
    );
  });

  it('keeps publication/modification dates non-future and default descriptions within SERP budgets', () => {
    const pub = Date.parse(SITE_PUBLISHED_DATE);
    const mod = Date.parse(SITE_LAST_MODIFIED);
    expect(pub).toBeLessThanOrEqual(mod);
    expect(mod).toBeLessThanOrEqual(Date.now());
    expect(SITE_DEFAULT_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(SITE_ZH_DESCRIPTION.length).toBeLessThanOrEqual(85);
  });

  it('builds consistent hreflang maps for relative and absolute origins', () => {
    expect(buildHreflangAlternates('/', '/zh', 'https://davinci.brandonng.cc')).toEqual({
      en: 'https://davinci.brandonng.cc/',
      'zh-Hans': 'https://davinci.brandonng.cc/zh',
      'zh-CN': 'https://davinci.brandonng.cc/zh',
      'x-default': 'https://davinci.brandonng.cc/',
    });
  });

  it('emits bilingual sitemap without auth-gated /stats and keeps robots.txt aligned', () => {
    const entries = buildSitemapEntries('https://davinci.brandonng.cc');
    const urls = entries.map((e) => e.url);

    expect(urls).toHaveLength(10);
    expect(urls).toContain('https://davinci.brandonng.cc/');
    expect(urls).toContain('https://davinci.brandonng.cc/zh');
    expect(urls).toContain('https://davinci.brandonng.cc/coda-vs-algo');
    expect(urls).toContain('https://davinci.brandonng.cc/zh/puzzles');
    expect(urls).not.toContain('https://davinci.brandonng.cc/stats');

    for (const entry of entries) {
      expect(entry.alternates?.languages?.en).toBeTruthy();
      expect(entry.alternates?.languages?.['zh-Hans']).toBeTruthy();
      expect(entry.alternates?.languages?.['x-default']).toBe(entry.alternates?.languages?.en);
    }

    const robotsConfig = buildRobotsConfig('https://davinci.brandonng.cc');
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules];
    expect(rules.length).toBe(2);
    for (const rule of rules) {
      expect(rule.disallow).toEqual(['/api/', '/admin', '/room/']);
      expect(rule.disallow).not.toContain('/stats');
      expect(rule.allow).toContain('/zh');
      expect(rule.allow).toContain('/puzzles');
      expect(rule.allow).toContain('/coda-vs-algo');
    }
  });

  it('verifies exact hypergeometric opening wildcard probabilities cited in strategy/llms copy', () => {
    const p4Tiles = 1 - combinations(24, 4) / combinations(26, 4);
    const p3Tiles = 1 - combinations(24, 3) / combinations(26, 3);
    const pTable2P = 1 - combinations(24, 8) / combinations(26, 8);
    const pTable34P = 1 - combinations(24, 12) / combinations(26, 12);

    expect((p4Tiles * 100).toFixed(1)).toBe('28.9');
    expect((p3Tiles * 100).toFixed(1)).toBe('22.2');
    expect((pTable2P * 100).toFixed(1)).toBe('52.9');
    expect((pTable34P * 100).toFixed(1)).toBe('72.0');
  });

  it('keeps IndexNow verification key file and fallback URLs aligned with sitemap', () => {
    const key = 'd70994021eee99d218cdb3c1f96de035';
    const rootDir = path.resolve(__dirname, '../..');
    const keyFile = path.join(rootDir, 'public', `${key}.txt`);
    const scriptFile = path.join(rootDir, 'scripts', 'indexnow.mjs');

    expect(fs.existsSync(keyFile)).toBe(true);
    expect(fs.readFileSync(keyFile, 'utf8').trim()).toBe(key);

    const scriptContent = fs.readFileSync(scriptFile, 'utf8');
    expect(scriptContent).toContain(`const KEY = '${key}';`);
    for (const entry of buildSitemapEntries('https://davinci.brandonng.cc')) {
      const pathPart = entry.url.replace('https://davinci.brandonng.cc', '');
      expect(scriptContent).toContain(`\`\${ORIGIN}${pathPart}\``);
    }
  });
});
