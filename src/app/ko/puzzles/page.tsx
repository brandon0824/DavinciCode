import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildPuzzlesJsonLd } from '@/lib/seo';
import PuzzlesClient from '@/app/puzzles/PuzzlesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 실전 추리 연습 문제 5선 & 논리 해설',
  },
  description:
    '다빈치코드(다빈치 코드 / Coda / Algo) 핵심 추리 퍼즐 5선: 반 칸 경계 소거, 불가능 구간 조커 확정, 단일 후보 도출, 패스 기대값과 역추론 실전 연습.',
  path: '/ko/puzzles',
  enPath: '/puzzles',
  zhPath: '/zh/puzzles',
  koPath: '/ko/puzzles',
  jaPath: '/ja/puzzles',
  locale: 'ko',
  ogType: 'article',
  ogTitle: '다빈치코드 실전 추리 연습 문제 5선 (정답·논리 증명)',
  ogImage: {
    url: '/puzzles/opengraph-image',
    alt: '다빈치코드 실전 추리 퍼즐 5선 및 논리 해설',
  },
  articleSection: '추리 연습 문제',
  articleTags: ['다빈치코드 문제', '다빈치 코드 문제', '조커 추리 연습', '논리 퍼즐'],
});

export default function KoPuzzlesPage() {
  return (
    <>
      <JsonLd data={buildPuzzlesJsonLd('ko')} />
      <PuzzlesClient forcedLocale="ko" />
    </>
  );
}
