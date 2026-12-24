import type { Metadata } from 'next';
import StatsClient from './StatsClient';
import { JsonLd } from '@/components/JsonLd';
import { buildStatsJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Stats & Global Win Rate Leaderboard',
  description:
    'Explore global win-rate rankings, championship podium, recent form, and personal match history on Da Vinci Code Online.',
  alternates: {
    canonical: '/stats',
  },
  openGraph: {
    title: 'Stats & Leaderboard | Da Vinci Code Online',
    description:
      'Explore global win-rate rankings, championship podium, recent form, and personal match history on Da Vinci Code Online.',
    url: '/stats',
  },
};

export default function StatsPage() {
  return (
    <>
      <JsonLd data={buildStatsJsonLd()} />
      <StatsClient />
    </>
  );
}
