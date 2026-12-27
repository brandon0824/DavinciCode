import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildComparisonJsonLd, buildPageMetadata } from '@/lib/seo';
import CodaVsAlgoClient from '@/app/coda-vs-algo/CodaVsAlgoClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 vs 코다(Coda) vs 알고(Algo) 버전 비교',
  },
  description:
    '다빈치코드(다빈치 코드), 유럽판 Coda, 일본 원작 Algo는 같은 게임일까요? 24타일 기본판과 26타일 조커판 차이 및 무료 온라인 장점을 비교합니다.',
  path: '/ko/coda-vs-algo',
  enPath: '/coda-vs-algo',
  zhPath: '/zh/coda-vs-algo',
  koPath: '/ko/coda-vs-algo',
  jaPath: '/ja/coda-vs-algo',
  locale: 'ko',
  ogType: 'article',
  ogTitle: '다빈치코드 vs Coda vs Algo 에디션 완벽 비교',
  ogImage: {
    url: '/coda-vs-algo/opengraph-image',
    alt: '다빈치코드, Coda, Algo 에디션 및 26타일 조커 규칙 비교',
  },
  articleSection: '보드게임 에디션 비교',
  articleTags: ['다빈치코드 Coda 차이', '다빈치 코드 Coda 차이', '알고 보드게임', '26타일 조커'],
});

export default function KoCodaVsAlgoPage() {
  return (
    <>
      <JsonLd data={buildComparisonJsonLd('ko')} />
      <CodaVsAlgoClient forcedLocale="ko" />
    </>
  );
}
