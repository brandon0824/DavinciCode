import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildDailyJsonLd, buildPageMetadata } from '@/lib/seo';
import DailyPuzzleClient from '@/app/daily/DailyPuzzleClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ デイリーパズル — 今日の論理推理・一意解チャレンジ',
  },
  description:
    '毎日UTC 00:00更新。全26枚ジョーカー(-)対応のアルゴ（ダ・ヴィンチ・コード）一意解検証済み推理パズルを1日1問・チャンス3回で挑戦しよう。',
  path: '/ja/daily',
  enPath: '/daily',
  zhPath: '/zh/daily',
  koPath: '/ko/daily',
  jaPath: '/ja/daily',
  locale: 'ja',
  ogType: 'website',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）今日の論理推理パズル',
  ogDescription:
    '勘に頼らない確定推論のみで構成された一意解パズル。連続記録をシェアして友達と競おう。',
  ogImage: {
    url: '/og/daily-ja.png',
    alt: 'アルゴ デイリーパズル — 今日の論理推理・一意解',
  },
  keywords: [
    'アルゴ デイリーパズル',
    'アルゴ 問題 毎日',
    'ダ・ヴィンチ・コード 推理パズル',
    '論理パズル 無料 毎日',
  ],
});

export default function JaDailyPage() {
  return (
    <>
      <JsonLd data={buildDailyJsonLd('ja')} />
      <DailyPuzzleClient forcedLocale="ja" />
    </>
  );
}
