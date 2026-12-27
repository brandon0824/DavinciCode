import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildKoStrategyJsonLd, buildPageMetadata } from '@/lib/seo';
import StrategyClient from '@/app/strategy/StrategyClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 공략 · 필승 전략 & 초기 확률표(28.9%)',
  },
  description:
    '다빈치코드(다빈치 코드 / Coda / Algo) 승률 높이는 공략: 초기 조커 확률(28.9% / 22.2% / 72.0%), 흑백 드로우 선택, 연속 추리 vs 패스 기대값과 조커 함정.',
  path: '/ko/strategy',
  enPath: '/strategy',
  zhPath: '/zh/strategy',
  koPath: '/ko/strategy',
  jaPath: '/ja/strategy',
  locale: 'ko',
  ogType: 'article',
  ogTitle: '다빈치코드 공략 · 필승 전략과 정확한 초기 확률표',
  ogImage: {
    url: '/strategy/opengraph-image',
    alt: '다빈치코드 필승 전략과 정확한 초기 확률표·조커 심리전',
  },
  articleSection: '보드게임 전략',
  articleTags: ['다빈치코드 공략', '다빈치코드 필승법', '다빈치 코드 공략', '조커 심리전', '추리 확률'],
});

export default function KoStrategyPage() {
  return (
    <>
      <JsonLd data={buildKoStrategyJsonLd()} />
      <StrategyClient forcedLocale="ko" />
    </>
  );
}
