import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildSoloJsonLd } from '@/lib/seo';
import SoloClient from './SoloClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Play Da Vinci Code Single Player vs AI (Free, No Sign-In)',
  description:
    'Play Da Vinci Code (Coda / Algo) single player online free against 1–3 fair logic AI bots in Easy, Normal, or Hard mode — full 26 tiles with wildcards (-), instant start with no sign-in.',
  path: '/solo',
  enPath: '/solo',
  zhPath: '/zh/solo',
  koPath: '/ko/solo',
  jaPath: '/ja/solo',
  locale: 'en',
  ogType: 'website',
  ogTitle: 'Play Da Vinci Code Single Player vs AI (Free, No Sign-In)',
  ogDescription:
    'Practice Da Vinci Code (Coda / Algo) solo against 1–3 fair, zero-peek deduction AI bots. Full 26-tile wildcard ruleset, instant browser play.',
  ogImage: {
    url: '/og/solo-en.png',
    alt: 'Play Da Vinci Code Single Player vs AI — 26-Tile Deduction Practice',
  },
  keywords: [
    'Da Vinci Code single player',
    'Da Vinci Code vs AI',
    'play Da Vinci Code solo free',
    'Coda board game AI',
    'Algo single player online',
    'Da Vinci Code practice bot',
  ],
});

export default function SoloPage() {
  return (
    <>
      <JsonLd data={buildSoloJsonLd('en')} />
      <SoloClient forcedLocale="en" />
    </>
  );
}
