import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import {
  buildPageMetadata,
  buildZhHomeJsonLd,
  SITE_ZH_DESCRIPTION,
} from '@/lib/seo';
import ZhHomeClient from './ZhHomeClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: '《达芬奇密码》免费在线多人桌游（Coda / Algo 网页版）',
  },
  description: SITE_ZH_DESCRIPTION,
  path: '/zh',
  enPath: '/',
  zhPath: '/zh',
  koPath: '/ko',
  jaPath: '/ja',
  locale: 'zh',
  ogType: 'website',
  ogTitle: '《达芬奇密码》在线多人推理桌游（Coda / Algo）',
  ogDescription: SITE_ZH_DESCRIPTION,
  ogImage: {
    url: '/opengraph-image',
    alt: '《达芬奇密码》免费在线多人黑白数字推理桌游（Da Vinci Code Online）',
  },
  keywords: [
    '达芬奇密码',
    '达芬奇密码在线玩',
    '达芬奇密码网页版',
    '达芬奇密码桌游',
    '达芬奇密码规则',
    '达芬奇密码攻略',
    'Coda 桌游在线版',
    'Algo 桌游',
    '黑白数字推理桌游',
  ],
});

export default function ZhHomePage() {
  return (
    <>
      <JsonLd data={buildZhHomeJsonLd()} />
      <ZhHomeClient />
    </>
  );
}
