import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildKoRulesJsonLd, buildPageMetadata } from '@/lib/seo';
import RulesClient from '@/app/rules/RulesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 규칙 & 26타일 조커 배치 가이드 (다빈치 코드)',
  },
  description:
    '3분 만에 익히는 2~4인 다빈치코드(다빈치 코드 / Coda / Algo) 공식 규칙: 흑·백 0–11과 쌍조커(-), 동수 흑좌·백우 정렬, 비공개 초기 배치와 FAQ.',
  path: '/ko/rules',
  enPath: '/rules',
  zhPath: '/zh/rules',
  koPath: '/ko/rules',
  jaPath: '/ja/rules',
  locale: 'ko',
  ogType: 'article',
  ogTitle: '다빈치코드 공식 규칙 & FAQ (26타일 조커 버전)',
  ogImage: {
    url: '/rules/opengraph-image',
    alt: '다빈치코드 공식 26타일 정렬 규칙과 조커 배치 가이드',
  },
  articleSection: '보드게임 규칙',
  articleTags: ['다빈치코드 규칙', '다빈치코드 조커', '다빈치 코드 규칙', '코다 규칙', '알고 규칙'],
});

export default function KoRulesPage() {
  return (
    <>
      <JsonLd data={buildKoRulesJsonLd()} />
      <RulesClient forcedLocale="ko" />
    </>
  );
}
