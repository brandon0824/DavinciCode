import { OG_IMAGE_SIZE, renderOgCard } from '@/lib/ogImage';

export const runtime = 'nodejs';
export const alt = 'Da Vinci Code (Coda) Official 26-Tile Rules & Black-Left-of-White Ordering Guide';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function RulesOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'OFFICIAL RULES & FAQ',
    badge: '2–4 PLAYERS · 26 TILES',
    title: 'How to Play Da Vinci Code',
    titleLines: ['How to Play', 'Da Vinci Code'],
    subtitle:
      'Complete 0–11 Black & White ascending ordering, Black-left-of-White tiebreaker, dual wildcards (-), and 5-step turn flow.',
    tiles: [
      { label: '2', dark: true },
      { label: '2', dark: false },
      { label: '—', dark: true, joker: true },
      { label: '7', dark: false },
    ],
    footerLeft: 'Black 0–11 · White 0–11 · Dual (-)',
    footerCenter: '2–3P: 4 Tiles · 4P: 3 Tiles',
  });
}
