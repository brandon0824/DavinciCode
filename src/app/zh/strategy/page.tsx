import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildZhStrategyJsonLd } from '@/lib/seo';
import StrategyClient from '@/app/strategy/StrategyClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》高胜率进阶攻略、精确概率表与百搭技巧',
  },
  description:
    '《达芬奇密码》（Coda / Algo）进阶攻略：28.9% / 22.2% / 72.0% 精确超几何概率、黑白选色、连猜收手期望、百搭陷阱与推理术语表。',
  path: '/zh/strategy',
  enPath: '/strategy',
  zhPath: '/zh/strategy',
  koPath: '/ko/strategy',
  jaPath: '/ja/strategy',
  locale: 'zh',
  ogType: 'article',
  ogTitle: '《达芬奇密码》高胜率策略攻略与精确概率表',
  ogImage: {
    url: '/strategy/opengraph-image',
    alt: '《达芬奇密码》精确超几何概率表与百搭心理战攻略',
  },
  articleSection: '桌游策略',
  articleTags: ['达芬奇密码技巧', '达芬奇密码攻略', '百搭牌心理战', '超几何概率'],
});

export default function ZhStrategyPage() {
  return (
    <>
      <JsonLd data={buildZhStrategyJsonLd()} />
      <StrategyClient forcedLocale="zh" />
    </>
  );
}
