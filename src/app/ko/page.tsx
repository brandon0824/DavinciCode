import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import {
  buildKoHomeJsonLd,
  buildPageMetadata,
  SITE_KO_DESCRIPTION,
} from '@/lib/seo';
import KoHomeClient from './KoHomeClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 온라인 — 무료 2~4인 보드게임 (다빈치 코드 / Coda)',
  },
  description: SITE_KO_DESCRIPTION,
  path: '/ko',
  enPath: '/',
  zhPath: '/zh',
  koPath: '/ko',
  jaPath: '/ja',
  locale: 'ko',
  ogType: 'website',
  ogTitle: '다빈치코드 온라인 — 무료 2~4인 실시간 흑백 숫자 추리 보드게임',
  ogDescription: SITE_KO_DESCRIPTION,
  ogImage: {
    url: '/opengraph-image',
    alt: '다빈치코드 온라인 2~4인 무료 멀티플레이 흑백 숫자 추리 보드게임',
  },
  keywords: [
    '다빈치코드 온라인',
    '다빈치코드',
    '다빈치코드 보드게임',
    '다빈치코드 게임',
    '다빈치코드 규칙',
    '다빈치코드 공략',
    '다빈치 코드',
    '다빈치 코드 온라인',
    '다빈치 코드 보드게임',
    '다빈치 코드 웹게임',
    '다빈치 코드 무료',
    '코다 보드게임',
    '알고 보드게임',
  ],
});

export default function KoHomePage() {
  return (
    <>
      <JsonLd data={buildKoHomeJsonLd()} />
      <KoHomeClient />
    </>
  );
}
