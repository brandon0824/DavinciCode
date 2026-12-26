import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildJaRulesJsonLd, buildPageMetadata } from '@/lib/seo';
import RulesClient from '@/app/rules/RulesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（ダ・ヴィンチ・コード）公式ルール＆ジョーカー26枚図解',
  },
  description:
    '3分でわかる2〜4人アルゴ（Algo / Coda / ダ・ヴィンチ・コード）公式ルール：黒白0〜11と両ジョーカー(-)、同数字黒左白右、非公開初期配置とFAQ。',
  path: '/ja/rules',
  enPath: '/rules',
  zhPath: '/zh/rules',
  koPath: '/ko/rules',
  jaPath: '/ja/rules',
  locale: 'ja',
  ogType: 'article',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）公式ルール＆FAQ（全26枚版）',
  ogImage: {
    url: '/rules/opengraph-image',
    alt: 'アルゴ（ダ・ヴィンチ・コード）26枚公式ルール・昇順とジョーカー図解',
  },
  articleSection: 'ボードゲームルール',
  articleTags: ['アルゴ ルール', 'ダ・ヴィンチ・コード ルール', 'ジョーカー ルール', 'Coda ルール'],
});

export default function JaRulesPage() {
  return (
    <>
      <JsonLd data={buildJaRulesJsonLd()} />
      <RulesClient forcedLocale="ja" />
    </>
  );
}
