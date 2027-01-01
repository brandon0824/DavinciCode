'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  Layers,
  Puzzle,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { InteractiveTileShowcase } from '@/components/InteractiveTileShowcase';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import Footer from '@/components/Footer';
import { CORE_FAQ_ITEMS_JA } from '@/lib/seo';
import { buildLocaleRouteMap, useLanguage } from '@/lib/i18n';

const HIGHLIGHTS = [
  {
    icon: Users,
    title: '2〜4人リアルタイム無料オンライン対戦',
    detail:
      '公開ロビーでの即時対戦も、パスワード付きプライベートルームでの友人戦も対応。SSEリアルタイム同期でスマホ・PCブラウザからアプリ不要ですぐ遊べます。',
  },
  {
    icon: Layers,
    title: 'ジョーカー（-）含む完全26枚ルール',
    detail:
      '黒0〜11・白0〜11に加え黒白ジョーカー（-）各1枚を収録。昇順・同数字は黒左白右の自動整列と、未公開ジョーカーの自由な配置変更に対応しています。',
  },
  {
    icon: ShieldCheck,
    title: '非公開初期配置＋完全ノーヒント推理',
    detail:
      '開始時の配置確定フェーズでは相手に手札データが送られないため確定速度での読み合いを防止。アタック入力も自動候補ハイライトなしの純粋な論理勝負です。',
  },
  {
    icon: Sparkles,
    title: '図解ルール・厳密確率・詰みパズル完備',
    detail:
      '3分でわかる公式ルール、初期ジョーカー超幾何確率（28.9% / 22.2% / 72.0%）、Algo/Coda比較、5問の実戦推理パズルまで日本語で徹底解説しています。',
  },
];

const HOME_ROUTE_MAP = buildLocaleRouteMap('');

export default function JaHomeClient() {
  const { setLang } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = 'ja';
  }, []);

  return (
    <div
      lang="ja"
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 xl:gap-5 min-w-0">
            <Link href="/ja" className="flex items-center gap-2 sm:gap-2.5 min-w-0 lg:shrink-0">
              <BrandMark className="w-8 h-8 xl:w-9 xl:h-9 shrink-0" />
              <span className="font-display text-base sm:text-lg xl:text-xl font-bold tracking-tight text-foreground truncate lg:overflow-visible whitespace-nowrap">
                アルゴ
                <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                  Da Vinci Code
                </span>
              </span>
            </Link>
            <nav aria-label="日本語メインナビゲーション" className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
              <Link
                href="/ja/solo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-jade hover:bg-jade-soft/75 transition-colors whitespace-nowrap shrink-0"
              >
                AI対戦
              </Link>
              <Link
                href="/ja/daily"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-brass hover:bg-brass-soft/65 transition-colors whitespace-nowrap shrink-0"
              >
                デイリー
              </Link>
              <Link
                href="/ja/rules"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                公式ルール
              </Link>
              <Link
                href="/ja/strategy"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                必勝戦略
              </Link>
              <Link
                href="/ja/puzzles"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                推理パズル
              </Link>
              <Link
                href="/ja/coda-vs-algo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                版本比較
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              onClick={() => setLang('ja')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground text-[13px] font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>対戦ロビーへ</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <LanguageToggleButton compact forcedLocale="ja" routeMap={HOME_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12"
      >
        <article className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10 pb-8 border-b border-border/70">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-foreground leading-[1.18]">
              アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦
            </h1>
            <p
              id="ja-home-summary"
              className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl"
            >
              日本発の名作論理推理ボードゲーム <strong className="text-foreground">アルゴ（Algo / Coda / ダ・ヴィンチ・コード）</strong>の無料Webオンライン版です。インストール不要でスマホ・PCブラウザから2〜4人リアルタイム対戦が可能。黒白0〜11＋両ジョーカー（-）全26枚、昇順・同数字は黒左白右の公式ルールを完全再現しています。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/"
                onClick={() => setLang('ja')}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
              >
                <span>今すぐ無料でオンライン対戦（日本語ロビー）</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/ja/solo"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-jade/45 bg-jade-soft/45 hover:bg-jade-soft text-foreground font-bold text-sm transition-colors"
              >
                <Bot className="w-4 h-4 text-jade" />
                <span>一人プレイ AI対戦（登録不要）</span>
              </Link>
              <Link
                href="/ja/rules"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-jade" />
                <span>3分でわかる公式ルール</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <InteractiveTileShowcase forcedLocale="ja" />
          </div>
        </article>

        <section aria-labelledby="ja-highlights-heading" className="space-y-4">
          <h2
            id="ja-highlights-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            当オンライン版アルゴが選ばれる理由
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="salon-panel rounded-2xl p-5 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-jade-soft text-jade flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="ja-guides-heading" className="space-y-4">
          <h2
            id="ja-guides-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            ルール・必勝戦略・実戦推理ガイド
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/ja/rules"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <BookOpen className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">図解公式ルール</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                全26枚構成、2〜4人初期手札、同数字の黒左・白右、5ステップの手番と細則を網羅。
              </p>
            </Link>
            <Link
              href="/ja/strategy"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Compass className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">必勝戦略と確率表</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                初期ジョーカー確率（28.9% / 22.2% / 72.0%）、黒白ドロー選択、ステイ期待値と用語集。
              </p>
            </Link>
            <Link
              href="/ja/puzzles"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Puzzle className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">実戦推理パズル5問</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                3Dカード盤面と論理証明付き：半ステップ絞り込み、ジョーカー断定、逆推論を実践学習。
              </p>
            </Link>
            <Link
              href="/ja/coda-vs-algo"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Scale className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">Algo / Coda 比較</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                日本原版『アルゴ』と海外版『Coda』『ダ・ヴィンチ・コード』の系譜・24枚/26枚比較。
              </p>
            </Link>
          </div>
        </section>

        <section aria-labelledby="ja-faq-heading" className="space-y-4">
          <h2
            id="ja-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            アルゴ（ダ・ヴィンチ・コード）よくある質問（FAQ）
          </h2>
          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {CORE_FAQ_ITEMS_JA.map((item, idx) => (
              <details key={item.question} open={idx < 2} className="group p-4 sm:p-5">
                <summary className="cursor-pointer list-none font-bold text-sm sm:text-base text-foreground flex items-center justify-between gap-3 select-none">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground font-display text-lg leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer forcedLocale="ja" currentGuideRoute="" />
    </div>
  );
}
