import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import {
  buildJaHomeJsonLd,
  buildPageMetadata,
  SITE_JA_DESCRIPTION,
} from '@/lib/seo';
import JaHomeClient from './JaHomeClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦 — 2〜4人推理ゲーム',
  },
  description: SITE_JA_DESCRIPTION,
  path: '/ja',
  enPath: '/',
  zhPath: '/zh',
  koPath: '/ko',
  jaPath: '/ja',
  locale: 'ja',
  ogType: 'website',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦ゲーム',
  ogDescription: SITE_JA_DESCRIPTION,
  ogImage: {
    url: '/opengraph-image',
    alt: 'アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦 2〜4人白黒数字推理ゲーム',
  },
  keywords: [
    'アルゴ',
    'アルゴ ボードゲーム',
    'アルゴ オンライン',
    'アルゴ 無料',
    'アルゴ ブラウザ',
    'アルゴ ルール',
    'アルゴ 必勝法',
    'ダ・ヴィンチ・コード ボードゲーム',
    'ダヴィンチコード オンライン',
    'Coda ボードゲーム',
  ],
});

export default function JaHomePage() {
  return (
    <>
      <JsonLd data={buildJaHomeJsonLd()} />
      <JaHomeClient />
    </>
  );
}
