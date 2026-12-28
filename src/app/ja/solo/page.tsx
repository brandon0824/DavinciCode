import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildSoloJsonLd } from '@/lib/seo';
import SoloClient from '@/app/solo/SoloClient';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'アルゴ（ダ・ヴィンチ・コード）一人プレイ無料AI対戦',
  },
  description:
    '登録不要・アプリ不要ですぐ遊べるアルゴ（Algo / Coda / ダ・ヴィンチ・コード）の一人用CPU対戦。1対1〜1対3、初級・中級・上級の完全公平な推理AI、全26枚ジョーカー(-)対応。',
  path: '/ja/solo',
  enPath: '/solo',
  zhPath: '/zh/solo',
  koPath: '/ko/solo',
  jaPath: '/ja/solo',
  locale: 'ja',
  ogType: 'website',
  ogTitle: 'アルゴ（ダ・ヴィンチ・コード）一人プレイ無料AI対戦',
  ogDescription:
    '登録不要ですぐ開始できる1対1〜1対3の公平な推理CPU対戦。ジョーカー(-)入り全26枚ルール完全対応。',
  ogImage: {
    url: '/og/solo-ja.png',
    alt: 'アルゴ一人プレイ — 無料 AI・CPU 対戦（全26枚）',
  },
  keywords: [
    'アルゴ 一人 プレイ',
    'アルゴ CPU',
    'アルゴ AI 対戦',
    'ダ・ヴィンチ・コード 一人プレイ',
    'アルゴ 無料 練習',
    'アルゴ ボードゲーム ソロ',
  ],
});

export default function JaSoloPage() {
  return (
    <>
      <JsonLd data={buildSoloJsonLd('ja')} />
      <SoloClient forcedLocale="ja" />
    </>
  );
}
