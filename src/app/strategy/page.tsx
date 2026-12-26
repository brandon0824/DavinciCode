import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildStrategyJsonLd } from '@/lib/seo';
import StrategyClient from './StrategyClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Strategy Guide & Exact Tile Odds',
  description:
    'Win more Da Vinci Code (Coda / Algo) matches with exact hypergeometric wildcard odds (28.9% / 22.2% / 72.0%), draw tactics, pass-vs-chain EV, and glossary.',
  path: '/strategy',
  enPath: '/strategy',
  zhPath: '/zh/strategy',
  koPath: '/ko/strategy',
  jaPath: '/ja/strategy',
  locale: 'en',
  ogType: 'article',
  ogTitle: 'How to Win Da Vinci Code (Coda): Strategy Guide & Exact Tile Odds',
  ogDescription:
    'Master Da Vinci Code (Coda / Algo) with exact hypergeometric wildcard odds (28.9% / 22.2% / 72.0%), bracket squeezing, pass-vs-chain math, and deduction glossary.',
  articleSection: 'Board Game Strategy',
  articleTags: [
    'Da Vinci Code strategy',
    'Coda strategy',
    'Da Vinci Code probability',
    'wildcard bluffing',
  ],
});

export default function StrategyPage() {
  return (
    <>
      <JsonLd data={buildStrategyJsonLd()} />
      <StrategyClient forcedLocale="en" />
    </>
  );
}
