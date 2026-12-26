import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildPuzzlesJsonLd } from '@/lib/seo';
import PuzzlesClient from '@/app/puzzles/PuzzlesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（ダ・ヴィンチ・コード）実戦推理パズル5問と論理証明',
  },
  description:
    'アルゴ（Algo / Coda / ダ・ヴィンチ・コード）の詰み問題5問：同数字黒左白右の絞り込み、矛盾区間ジョーカー確定、既出消去、ステイ期待値と逆推論。',
  path: '/ja/puzzles',
  enPath: '/puzzles',
  zhPath: '/zh/puzzles',
  koPath: '/ko/puzzles',
  jaPath: '/ja/puzzles',
  locale: 'ja',
  ogType: 'article',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）実戦推理パズル5問（解答・証明付き）',
  ogImage: {
    url: '/puzzles/opengraph-image',
    alt: 'アルゴ（ダ・ヴィンチ・コード）実戦推理パズル5問と解答証明',
  },
  articleSection: '推理パズル',
  articleTags: ['アルゴ 問題', 'ダ・ヴィンチ・コード 推理問題', 'ジョーカー 見破り方'],
});

export default function JaPuzzlesPage() {
  return (
    <>
      <JsonLd data={buildPuzzlesJsonLd('ja')} />
      <PuzzlesClient forcedLocale="ja" />
    </>
  );
}
