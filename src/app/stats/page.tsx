import type { Metadata } from 'next';
import StatsClient from './StatsClient';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildStatsJsonLd } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Stats & Global Win Rate Leaderboard',
  description:
    'Sign in to explore live global win-rate rankings, championship podium, recent form, and personal match history on Da Vinci Code Online.',
  path: '/stats',
  locale: 'en',
  ogType: 'website',
  ogTitle: 'Stats & Leaderboard | Da Vinci Code Online',
  ogImage: {
    url: '/opengraph-image',
    alt: 'Da Vinci Code Online Global Leaderboard & Player Stats',
  },
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
});

export default function StatsPage() {
  return (
    <>
      <JsonLd data={buildStatsJsonLd()} />
      <StatsClient />
    </>
  );
}
