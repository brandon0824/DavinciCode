import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildComparisonJsonLd, buildPageMetadata } from '@/lib/seo';
import CodaVsAlgoClient from '@/app/coda-vs-algo/CodaVsAlgoClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（Algo）vs Coda vs ダ・ヴィンチ・コード違い比較',
  },
  description:
    '日本原版『アルゴ（Algo）』と海外版『Coda』『ダ・ヴィンチ・コード』は同じ？24枚版と26枚ジョーカー版のルール差・無料オンライン版の利点を徹底比較。',
  path: '/ja/coda-vs-algo',
  enPath: '/coda-vs-algo',
  zhPath: '/zh/coda-vs-algo',
  koPath: '/ko/coda-vs-algo',
  jaPath: '/ja/coda-vs-algo',
  locale: 'ja',
  ogType: 'article',
  ogTitle: 'アルゴ（Algo）vs Coda vs ダ・ヴィンチ・コード徹底比較',
  ogImage: {
    url: '/coda-vs-algo/opengraph-image',
    alt: 'アルゴ（Algo）・Coda・ダ・ヴィンチ・コード 24枚/26枚版比較',
  },
  articleSection: 'ボードゲーム比較',
  articleTags: ['アルゴ Coda 違い', 'ダ・ヴィンチ・コード アルゴ', '26枚ジョーカー版'],
});

export default function JaCodaVsAlgoPage() {
  return (
    <>
      <JsonLd data={buildComparisonJsonLd('ja')} />
      <CodaVsAlgoClient forcedLocale="ja" />
    </>
  );
}
