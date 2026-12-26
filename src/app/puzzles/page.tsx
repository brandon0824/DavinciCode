import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildPuzzlesJsonLd } from '@/lib/seo';
import PuzzlesClient from './PuzzlesClient';

export const metadata: Metadata = buildPageMetadata({
  title: '5 Deduction Puzzles & Logic Proofs',
  description:
    'Practice Da Vinci Code (Coda / Algo) logic with 5 verified deduction puzzles: half-step tiebreakers, forced wildcards (-), elimination, and pass-vs-chain EV.',
  path: '/puzzles',
  enPath: '/puzzles',
  zhPath: '/zh/puzzles',
  koPath: '/ko/puzzles',
  jaPath: '/ja/puzzles',
  locale: 'en',
  ogType: 'article',
  ogTitle: '5 Da Vinci Code Deduction Puzzles & Worked Logic Proofs',
  ogDescription:
    'Master Black-left-of-White brackets, guaranteed wildcard detection, expected value pass decisions, and endgame negative deduction with 5 worked scenarios.',
  articleSection: 'Deduction Puzzles',
  articleTags: [
    'Da Vinci Code puzzles',
    'Da Vinci Code examples',
    'Coda deduction scenarios',
    'wildcard logic proof',
  ],
});

export default function PuzzlesPage() {
  return (
    <>
      <JsonLd data={buildPuzzlesJsonLd('en')} />
      <PuzzlesClient forcedLocale="en" />
    </>
  );
}
