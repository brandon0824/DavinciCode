import { OG_IMAGE_SIZE, renderOgCard } from '@/lib/ogImage';

export const runtime = 'nodejs';
export const alt = '5 Da Vinci Code Deduction Puzzles & Worked Logic Proofs';
export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';

export default function PuzzlesOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'DEDUCTION PUZZLES',
    badge: '5 WORKED SCENARIOS & PROOFS',
    title: 'Da Vinci Code Logic Puzzles',
    titleLines: ['Da Vinci Code', 'Logic Puzzles'],
    subtitle:
      'Practice half-step tiebreakers, forced wildcards (-), cross-hand elimination, pass-vs-chain EV, and missed-guess reads.',
    tiles: [
      { label: '3', dark: true },
      { label: '?', dark: true, hidden: true },
      { label: '4', dark: false },
      { label: '8', dark: false },
    ],
    footerLeft: 'Step-by-Step Mathematical Proofs',
    footerCenter: 'Pure Fair Manual Deduction',
  });
}
