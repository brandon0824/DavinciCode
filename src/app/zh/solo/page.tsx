import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildSoloJsonLd } from '@/lib/seo';
import SoloClient from '@/app/solo/SoloClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》单机人机对战（免登录免费玩）',
  },
  description:
    '免注册免下载，打开浏览器 3 秒开启《达芬奇密码》（Coda / Algo）单机 AI 陪练：支持 1v1 / 1v2 / 1v3 与入门、标准、大师三档公平不偷牌推理机器人，完整 26 张双百搭规则。',
  path: '/zh/solo',
  enPath: '/solo',
  zhPath: '/zh/solo',
  koPath: '/ko/solo',
  jaPath: '/ja/solo',
  locale: 'zh',
  ogType: 'website',
  ogTitle: '《达芬奇密码》单机人机对战（免登录免费玩）',
  ogDescription:
    '1v1 至 1v3 公平不作弊 AI 推理陪练，完整 26 张含黑白双百搭（-）规则，网页免登录即开即玩。',
  ogImage: {
    url: '/og/solo-zh.png',
    alt: '《达芬奇密码》单机人机对战 — 1v1 至 1v3 公平 AI 推理陪练',
  },
  keywords: [
    '达芬奇密码单机',
    '达芬奇密码人机对战',
    '达芬奇密码 AI',
    '达芬奇密码单人模式',
    '达芬奇密码免登录',
    '达芬奇密码练习',
  ],
});

export default function ZhSoloPage() {
  return (
    <>
      <JsonLd data={buildSoloJsonLd('zh')} />
      <SoloClient forcedLocale="zh" />
    </>
  );
}
