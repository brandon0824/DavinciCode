import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildComparisonJsonLd, buildPageMetadata } from '@/lib/seo';
import CodaVsAlgoClient from '@/app/coda-vs-algo/CodaVsAlgoClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》vs Coda vs Algo：版本与双百搭规则对比',
  },
  description:
    '《达芬奇密码》、欧美 Coda 与日本原版 Algo 是同一款游戏吗？全面对比各发行版本、24 张经典版与 26 张双百搭规则差异及免费在线联机优势。',
  path: '/zh/coda-vs-algo',
  enPath: '/coda-vs-algo',
  zhPath: '/zh/coda-vs-algo',
  koPath: '/ko/coda-vs-algo',
  jaPath: '/ja/coda-vs-algo',
  locale: 'zh',
  ogType: 'article',
  ogTitle: '《达芬奇密码》vs Coda vs Algo 全版本对比',
  ogImage: {
    url: '/coda-vs-algo/opengraph-image',
    alt: '《达芬奇密码》、Coda 与 Algo 版本与 26 张百搭规则对比',
  },
  articleSection: '桌游版本对比',
  articleTags: ['达芬奇密码 Coda 区别', 'Algo 桌游', '26 张百搭版'],
});

export default function ZhCodaVsAlgoPage() {
  return (
    <>
      <JsonLd data={buildComparisonJsonLd('zh')} />
      <CodaVsAlgoClient forcedLocale="zh" />
    </>
  );
}
