import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildDailyJsonLd, buildPageMetadata } from '@/lib/seo';
import DailyPuzzleClient from '@/app/daily/DailyPuzzleClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》每日一题 — 唯一解推理挑战与连胜打卡',
  },
  description:
    '每天一道经 26 张双百搭穷举校验的《达芬奇密码》唯一解推理题，3 次作答机会，零靠蒙纯逻辑，支持连胜记录与一键分享成绩。',
  path: '/zh/daily',
  enPath: '/daily',
  zhPath: '/zh/daily',
  koPath: '/ko/daily',
  jaPath: '/ja/daily',
  locale: 'zh',
  ogType: 'website',
  ogTitle: '《达芬奇密码》每日一题 — 26 张双百搭唯一解挑战',
  ogDescription:
    '每日 UTC 00:00 更新一道纯逻辑残局，3 次机会破译暗牌并分享连胜成绩。',
  ogImage: {
    url: '/og/daily-zh.png',
    alt: '《达芬奇密码》每日推理挑战 — 唯一解连胜打卡',
  },
  keywords: [
    '达芬奇密码每日一题',
    '达芬奇密码推理题',
    '每日逻辑谜题',
    '黑白牌推理挑战',
  ],
});

export default function ZhDailyPage() {
  return (
    <>
      <JsonLd data={buildDailyJsonLd('zh')} />
      <DailyPuzzleClient forcedLocale="zh" />
    </>
  );
}
