import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildDailyJsonLd, buildPageMetadata } from '@/lib/seo';
import DailyPuzzleClient from './DailyPuzzleClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Daily Da Vinci Code Deduction Puzzle — One Unique Solution',
  description:
    'Solve today’s verified Da Vinci Code (Coda / Algo) daily logic puzzle in 3 tries. Real 26-tile dual-wildcard rules, zero guessing, streak tracking, and shareable results.',
  path: '/daily',
  enPath: '/daily',
  zhPath: '/zh/daily',
  koPath: '/ko/daily',
  jaPath: '/ja/daily',
  locale: 'en',
  ogType: 'website',
  ogTitle: 'Daily Da Vinci Code Deduction Puzzle — Today’s Unique Logic Challenge',
  ogDescription:
    'One solver-verified 26-tile deduction puzzle every day at 00:00 UTC. Zero guessing required — keep your streak alive.',
  ogImage: {
    url: '/og/daily-en.png',
    alt: 'Today’s Da Vinci Code Daily Deduction Puzzle — Unique Solution',
  },
  keywords: [
    'Da Vinci Code daily puzzle',
    'daily logic deduction puzzle',
    'Coda puzzle daily',
    'Algo puzzle online',
    'black and white tile puzzle',
  ],
});

export default function DailyPage() {
  return (
    <>
      <JsonLd data={buildDailyJsonLd('en')} />
      <DailyPuzzleClient forcedLocale="en" />
    </>
  );
}
