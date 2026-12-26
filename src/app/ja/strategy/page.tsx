import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildJaStrategyJsonLd, buildPageMetadata } from '@/lib/seo';
import StrategyClient from '@/app/strategy/StrategyClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（ダ・ヴィンチ・コード）必勝戦略・確率表(28.9%)とコツ',
  },
  description:
    'アルゴ（Algo / Coda / ダ・ヴィンチ・コード）勝率アップ攻略：初期ジョーカー確率(28.9%/22.2%/72.0%)、黒白ドロー、連続アタックvsステイ期待値。',
  path: '/ja/strategy',
  enPath: '/strategy',
  zhPath: '/zh/strategy',
  koPath: '/ko/strategy',
  jaPath: '/ja/strategy',
  locale: 'ja',
  ogType: 'article',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）必勝戦略と厳密確率表',
  ogImage: {
    url: '/strategy/opengraph-image',
    alt: 'アルゴ（ダ・ヴィンチ・コード）必勝戦略と厳密確率表・ジョーカー戦術',
  },
  articleSection: 'ボードゲーム戦略',
  articleTags: ['アルゴ 必勝法', 'アルゴ コツ', 'ダ・ヴィンチ・コード 攻略', 'ジョーカー心理戦'],
});

export default function JaStrategyPage() {
  return (
    <>
      <JsonLd data={buildJaStrategyJsonLd()} />
      <StrategyClient forcedLocale="ja" />
    </>
  );
}
