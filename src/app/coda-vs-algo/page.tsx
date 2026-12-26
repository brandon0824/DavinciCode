import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildComparisonJsonLd, buildPageMetadata } from '@/lib/seo';
import CodaVsAlgoClient from './CodaVsAlgoClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'Da Vinci Code vs Coda vs Algo — Editions & Rules Compared',
  },
  description:
    'Are Da Vinci Code, Coda, and Algo the same board game? Compare every edition, 24 vs 26 wildcard tiles, Black-left-of-White tie rules, and free online play.',
  path: '/coda-vs-algo',
  enPath: '/coda-vs-algo',
  zhPath: '/zh/coda-vs-algo',
  koPath: '/ko/coda-vs-algo',
  jaPath: '/ja/coda-vs-algo',
  locale: 'en',
  ogType: 'article',
  ogTitle: 'Da Vinci Code vs Coda vs Algo — Complete Edition Comparison',
  ogDescription:
    'Compare Da Vinci Code, Coda, and Algo side-by-side: tile counts (24 vs 26 with wildcards), Black-left-of-White tie rules, and physical tabletop vs online multiplayer.',
  articleSection: 'Board Game Editions',
  articleTags: ['Da Vinci Code vs Coda', 'Coda vs Algo', 'Alga Coda', '26 tile wildcard edition'],
});

export default function CodaVsAlgoPage() {
  return (
    <>
      <JsonLd data={buildComparisonJsonLd('en')} />
      <CodaVsAlgoClient forcedLocale="en" />
    </>
  );
}
