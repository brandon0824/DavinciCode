import { OG_IMAGE_SIZE, renderOgCard } from '@/lib/ogImage';

export const runtime = 'nodejs';
export const alt = 'Da Vinci Code Strategy Guide, Exact Hypergeometric Odds & Wildcard Tactics';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function StrategyOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'STRATEGY & EXACT ODDS',
    badge: '28.9% / 22.2% / 72.0% MATH',
    title: 'How to Win Da Vinci Code',
    titleLines: ['How to Win', 'Da Vinci Code'],
    subtitle:
      'Hypergeometric opening odds, Black vs White draw density, guess-vs-pass expected value, and spotting forced wildcards (-).',
    tiles: [
      { label: '5', dark: true },
      { label: '5', dark: false },
      { label: '?', dark: true, hidden: true },
      { label: '6', dark: true },
    ],
    footerLeft: 'White 5 < ? < Black 6 = Wildcard (-)',
    footerCenter: 'Protect Middle Anchors (4–7)',
  });
}
