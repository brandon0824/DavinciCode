import { OG_IMAGE_SIZE, renderOgCard } from '@/lib/ogImage';

export const runtime = 'nodejs';
export const alt = 'Da Vinci Code vs Coda vs Algo — Editions, 24 vs 26 Tiles & Online Comparison';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function ComparisonOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'EDITION COMPARISON',
    badge: 'DA VINCI CODE · CODA · ALGO',
    title: 'Da Vinci Code vs Coda vs Algo',
    titleLines: ['Da Vinci Code', 'vs Coda vs Algo'],
    subtitle:
      'Regional editions explained side-by-side: 24-tile classic vs 26-tile dual wildcards (-), tiebreaker rules, and online fair play.',
    tiles: [
      { label: '0', dark: true },
      { label: '—', dark: false, joker: true },
      { label: '—', dark: true, joker: true },
      { label: '11', dark: false },
    ],
    footerLeft: 'Same Core Ascending Deduction Rules',
    footerCenter: '24-Tile Base vs 26-Tile Wildcards',
  });
}
