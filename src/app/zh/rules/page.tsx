import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildZhRulesJsonLd } from '@/lib/seo';
import RulesClient from '@/app/rules/RulesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》完整规则与图解排序（Coda / Algo）',
  },
  description:
    '3 分钟看懂 2–4 人《达芬奇密码》（Coda / Algo）规则：26 张黑白 0–11 牌与双百搭（-）、同号黑左白右、私密整牌与 FAQ。',
  path: '/zh/rules',
  enPath: '/rules',
  zhPath: '/zh/rules',
  koPath: '/ko/rules',
  jaPath: '/ja/rules',
  locale: 'zh',
  ogType: 'article',
  ogTitle: '《达芬奇密码》完整规则与 FAQ（26 张牌双百搭版）',
  ogImage: {
    url: '/rules/opengraph-image',
    alt: '《达芬奇密码》完整 26 张牌排序规则与百搭牌图解',
  },
  articleSection: '桌游规则',
  articleTags: ['达芬奇密码规则', 'Coda 规则', 'Algo 规则', '百搭牌规则'],
});

export default function ZhRulesPage() {
  return (
    <>
      <JsonLd data={buildZhRulesJsonLd()} />
      <RulesClient forcedLocale="zh" />
    </>
  );
}
