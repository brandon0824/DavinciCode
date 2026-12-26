import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildPuzzlesJsonLd } from '@/lib/seo';
import PuzzlesClient from '@/app/puzzles/PuzzlesClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》5 道实战推理练习题与逻辑证明（附答案）',
  },
  description:
    '精选 5 道《达芬奇密码》（Coda / Algo）经典实战暗牌推理例题：同号黑左白右半格压缩、必中百搭识破、排除法、连猜收手期望与负信息反推。',
  path: '/zh/puzzles',
  enPath: '/puzzles',
  zhPath: '/zh/puzzles',
  koPath: '/ko/puzzles',
  jaPath: '/ja/puzzles',
  locale: 'zh',
  ogType: 'article',
  ogTitle: '《达芬奇密码》5 道实战推理练习题与严谨证明',
  ogImage: {
    url: '/puzzles/opengraph-image',
    alt: '《达芬奇密码》5 道实战逻辑推理谜题与证明',
  },
  articleSection: '推理练习题',
  articleTags: ['达芬奇密码推理题', '百搭牌识破例题', '逻辑推理练习'],
});

export default function ZhPuzzlesPage() {
  return (
    <>
      <JsonLd data={buildPuzzlesJsonLd('zh')} />
      <PuzzlesClient forcedLocale="zh" />
    </>
  );
}
