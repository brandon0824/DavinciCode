import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildSoloJsonLd } from '@/lib/seo';
import SoloClient from '@/app/solo/SoloClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 혼자하기 — 무료 AI 봇 대전 (로그인 불필요)',
  },
  description:
    '회원가입 없이 브라우저에서 바로 즐기는 다빈치코드(다빈치 코드 / Coda / Algo) 솔로 AI 대전: 1v1·1v2·1v3 및 초급·중급·고급 공정 추리 봇, 26타일 쌍조커(-) 규칙 완벽 지원.',
  path: '/ko/solo',
  enPath: '/solo',
  zhPath: '/zh/solo',
  koPath: '/ko/solo',
  jaPath: '/ja/solo',
  locale: 'ko',
  ogType: 'website',
  ogTitle: '다빈치코드 혼자하기 — 무료 AI 봇 대전 (로그인 불필요)',
  ogDescription:
    '로그인 없이 바로 시작하는 1v1~1v3 공정 추리 AI 봇 연습 대국. 26타일 조커(-) 규칙과 중립 키패드 지원.',
  ogImage: {
    url: '/og/solo-ko.png',
    alt: '다빈치코드 혼자하기 — 무료 AI 봇 대전 (1v1~1v3)',
  },
  keywords: [
    '다빈치코드 혼자하기',
    '다빈치코드 AI',
    '다빈치코드 솔로',
    '다빈치코드 봇 대전',
    '다빈치 코드 혼자하기',
    '다빈치코드 무료 연습',
  ],
});

export default function KoSoloPage() {
  return (
    <>
      <JsonLd data={buildSoloJsonLd('ko')} />
      <SoloClient forcedLocale="ko" />
    </>
  );
}
