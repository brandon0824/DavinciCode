import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildStrategyJsonLd } from '@/lib/seo';
import StrategyClient from './StrategyClient';

export const metadata: Metadata = {
  title: 'Da Vinci Code Strategy Guide, Tile Odds & Wildcard Tactics',
  description:
    'How to win Da Vinci Code (Coda / Algo): Black vs White draw probabilities, bracket squeezing, when to keep guessing vs pass, and wildcard (-) bluffing & detection.',
  alternates: {
    canonical: '/strategy',
  },
  openGraph: {
    title: 'How to Win Da Vinci Code (Coda): Strategy Guide & Tile Odds',
    description:
      'Master Da Vinci Code (Coda / Algo) with opening heuristics, draw probabilities, guess-vs-pass expected value, and wildcard tactics.',
    url: '/strategy',
    type: 'article',
  },
};

export default function StrategyPage() {
  return (
    <>
      <JsonLd data={buildStrategyJsonLd()} />
      <StrategyClient />
    </>
  );
}
