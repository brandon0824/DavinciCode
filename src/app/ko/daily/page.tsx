import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildDailyJsonLd, buildPageMetadata } from '@/lib/seo';
import DailyPuzzleClient from '@/app/daily/DailyPuzzleClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '다빈치코드 데일리 퍼즐 — 오늘의 유일해 추리 도전',
  },
  description:
    '매일 UTC 00:00 업데이트되는 다빈치코드(코다 / 알고) 26타일 쌍조커(-) 유일해 추리 퍼즐. 찍기 없는 100% 논리 문제, 3번의 기회와 연속 기록 공유.',
  path: '/ko/daily',
  enPath: '/daily',
  zhPath: '/zh/daily',
  koPath: '/ko/daily',
  jaPath: '/ja/daily',
  locale: 'ko',
  ogType: 'website',
  ogTitle: '다빈치코드 오늘의 추리 퍼즐 — 매일 1문제 유일해 도전',
  ogDescription:
    '검증된 26타일 논리 추리 문제를 매일 풀고 연속 성공 기록을 친구와 공유하세요.',
  ogImage: {
    url: '/og/daily-ko.png',
    alt: '다빈치코드 데일리 퍼즐 — 오늘의 유일해 추리 문제',
  },
  keywords: [
    '다빈치코드 데일리 퍼즐',
    '다빈치코드 추리 문제',
    '다빈치코드 오늘의 문제',
    '논리 추리 퍼즐 무료',
  ],
});

export default function KoDailyPage() {
  return (
    <>
      <JsonLd data={buildDailyJsonLd('ko')} />
      <DailyPuzzleClient forcedLocale="ko" />
    </>
  );
}
