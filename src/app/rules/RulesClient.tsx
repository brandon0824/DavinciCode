'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Trophy } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import { CORE_FAQ_ITEMS } from '@/lib/seo';
import { CORE_FAQ_ITEMS_EN, useLanguage } from '@/lib/i18n';

const QUICK_SPECS_ZH = [
  { label: '适合人数', value: '2 至 4 人实时在线同桌' },
  { label: '牌组总数', value: '26 张（黑 0–11、白 0–11、黑白百搭牌 - 各 1 张）' },
  { label: '起手张数', value: '2–3 人局每人 4 张；4 人局每人 3 张' },
  { label: '排列规则', value: '手牌从左至右严格升序，同数字时黑牌必在白牌左侧' },
  { label: '百搭牌（-）', value: '不遵循升序限制，可自由插入手牌任意缝隙位置' },
  { label: '胜利条件', value: '手牌全部公开即出局，场上最后保有暗牌者获胜' },
];

const QUICK_SPECS_EN = [
  { label: 'Players', value: '2 to 4 players in real-time online rooms' },
  { label: 'Total Tiles', value: '26 tiles (Black 0–11, White 0–11, plus 1 Black & 1 White Wildcard -)' },
  { label: 'Starting Hand', value: '4 tiles each for 2–3 players; 3 tiles each for 4 players' },
  { label: 'Sorting Rule', value: 'Strict ascending left-to-right; Black always left of White on ties' },
  { label: 'Wildcard (-)', value: 'Ignores ascending order and can be placed into any gap in your hand' },
  { label: 'Victory', value: 'Revealing all tiles eliminates a player; last player keeping a hidden tile wins' },
];

const GAMEPLAY_STEPS_ZH = [
  {
    title: '发牌与私密整牌',
    detail:
      '开赛后，2–3 人局每人获得 4 张初始牌，4 人局每人获得 3 张初始牌。系统自动将普通数字牌按升序排好（同号黑左白右）；若抽到百搭牌（-），可先私密插入任意缝隙后点击确认。此阶段对手收不到你的手牌数据，无法通过确认快慢判断你是否拿到了百搭牌。',
  },
  {
    title: '选择黑白牌堆摸牌',
    detail:
      '轮到你的回合时，先从黑色或白色公共牌堆中任选摸取 1 张暗牌。普通牌自动插入对应排序位置，百搭牌（-）可自由挑选任意插槽。若黑白两个公共牌堆均已耗尽，回合将直接跳过摸牌进入猜牌阶段。',
  },
  {
    title: '指认对手暗牌并猜测数字',
    detail:
      '观察场上所有已公开的牌面、左右排列顺序与同号黑左白右规则，点击任意一名对手的一张未公开暗牌，猜测它的准确数值（0–11 或百搭牌 -）。',
  },
  {
    title: '猜中连击或猜错受罚',
    detail:
      '猜中时对手该牌立即公开，你可以选择继续指认下一张暗牌追击，或主动点击「收手结束回合」保住本轮新摸的牌；猜错时作为惩罚，你本轮刚摸到的新牌会被强制公开，并立即结束你的回合。',
  },
  {
    title: '淘汰出局与全员底牌复盘',
    detail:
      '当某位玩家所有手牌均被公开（或主动认输）即出局。最后唯一仍保留暗牌的玩家赢得胜利，结算弹窗会公开所有玩家的最终手牌与本局击杀命中率，供全员复盘。',
  },
];

const GAMEPLAY_STEPS_EN = [
  {
    title: 'Dealing & Private Opening Setup',
    detail:
      'Each player starts with 4 tiles in a 2–3 player match, or 3 tiles in a 4-player match. Standard numbers sort automatically from left to right (Black left of White on ties). If you draw a Wildcard (-), privately place it into any slot and confirm. Opponents receive no hand data during setup so timing cannot leak who drew a wildcard.',
  },
  {
    title: 'Draw from Black or White Deck',
    detail:
      'On your turn, draw 1 hidden tile from either the Black or White deck. Standard tiles slide into sorted order automatically, while wildcards can be placed anywhere. When both decks are empty, turns skip straight to guessing.',
  },
  {
    title: 'Target & Deduce an Opponent’s Hidden Tile',
    detail:
      'Use visible revealed tiles, left-to-right ordering, and the Black-left-of-White tie rule to select any opponent’s hidden tile and call out its value (0–11 or Wildcard -).',
  },
  {
    title: 'Chain Guesses or Pass Safely',
    detail:
      'A correct guess reveals your opponent’s tile and lets you either keep guessing or pass to end your turn safely. A wrong guess forces you to reveal the tile you just drew and ends your turn immediately.',
  },
  {
    title: 'Elimination & Full-Hand Review',
    detail:
      'Once all of a player’s tiles are revealed (or they surrender), they are eliminated. The last survivor holding a hidden tile wins, and the settlement screen reveals every player’s final hand and guess accuracy.',
  },
];

export default function RulesClient() {
  const { isEn } = useLanguage();
  const specs = isEn ? QUICK_SPECS_EN : QUICK_SPECS_ZH;
  const steps = isEn ? GAMEPLAY_STEPS_EN : GAMEPLAY_STEPS_ZH;
  const faqs = isEn ? CORE_FAQ_ITEMS_EN : CORE_FAQ_ITEMS;

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Compact Single-Row Navigation */}
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors shrink-0"
              aria-label={isEn ? 'Back to Lobby' : '返回大厅'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Lobby' : '返回大厅'}</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <BrandMark className="w-7 h-7 shrink-0" />
              <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-foreground truncate">
                {isEn ? 'Da Vinci Code Rules' : '达芬奇密码规则指南'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/strategy"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <span>{isEn ? 'Strategy' : '策略攻略'}</span>
            </Link>
            <Link
              href="/stats"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Trophy className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Leaderboard' : '战绩榜'}</span>
            </Link>
            <LanguageToggleButton compact />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Direct Answer Summary */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? 'Da Vinci Code (Coda) — Complete Rules & How to Play'
              : '《达芬奇密码》（Da Vinci Code）完整规则与玩法指南'}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                <strong className="text-foreground">Da Vinci Code</strong> (also known as{' '}
                <strong className="text-foreground">Coda</strong>) is a classic 2-to-4 player
                deduction board game played with 26 black and white number tiles plus dual
                wildcards. Each player’s tiles stay strictly sorted from lowest to highest with
                Black placed left of White on equal numbers — deduce every opponent’s hidden code
                while protecting your own until the end.
              </>
            ) : (
              <>
                《达芬奇密码》（又名 <strong className="text-foreground">Coda</strong>）是一款经典的 2
                至 4 人数字暗牌逻辑推理桌游。全套由 26
                张黑白数字牌与百搭牌组成，每位玩家的手牌按从小到大严格升序排列、同号黑牌在白牌左侧；你需要通过摸牌、观察已公开信息与心理博弈，猜出所有对手隐藏的密码并守住自己的暗牌直到最后。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Play Free Online Now' : '立即免费在线开局'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/strategy"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Strategy & Tile Odds' : '进阶策略与概率'}</span>
            </Link>
            <Link
              href="/stats"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Trophy className="w-4 h-4 text-brass" />
              <span>{isEn ? 'View Global Leaderboard' : '查看全服胜率排行'}</span>
            </Link>
          </div>
        </article>

        {/* Core Parameters Quick-Reference Table */}
        <section aria-labelledby="specs-heading" className="space-y-4">
          <h2
            id="specs-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {isEn ? 'Quick Reference' : '核心参数速查表'}
          </h2>
          <div className="salon-panel rounded-2xl overflow-hidden">
            <dl className="divide-y divide-border/70">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="px-4 sm:px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                >
                  <dt className="sm:col-span-3 font-bold text-foreground">{row.label}</dt>
                  <dd className="sm:col-span-9 text-muted-foreground leading-relaxed">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Visual Tile Ordering Rules */}
        <section aria-labelledby="ordering-heading" className="space-y-4">
          <h2
            id="ordering-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {isEn ? 'Visual Tile Ordering & Wildcard Example' : '图解排序规则与百搭牌示例'}
          </h2>
          <div className="baize-felt rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-4 py-2">
              <GameTile color="black" value={2} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={2} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={7} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={10} revealed={false} size="sm" />
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed max-w-[65ch] mx-auto">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                <span>
                  {isEn ? (
                    <>
                      <strong className="text-foreground">Black Left of White on Ties</strong>:
                      Black 2 and White 2 share the same number, so Black always sits to the left of
                      White.
                    </>
                  ) : (
                    <>
                      <strong className="text-foreground">同数字黑左白右</strong>：上例中黑 2 与白 2
                      数字相同，黑牌必须排在白牌左侧。
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                <span>
                  {isEn ? (
                    <>
                      <strong className="text-foreground">Golden Wildcards (-) Fit Any Gap</strong>:
                      Both the Black and White wildcards can sit on the far left, between any two
                      tiles, or on the far right to break ascending order.
                    </>
                  ) : (
                    <>
                      <strong className="text-foreground">金色百搭牌（-）自由插槽</strong>：黑白各
                      1 张百搭牌可放在最左、任意两张牌之间或最右侧，打破正常数字排序。
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-foreground/70 shrink-0 mt-0.5" />
                <span>
                  {isEn ? (
                    <>
                      <strong className="text-foreground">Bottom Orientation Bar</strong>: Every
                      tile carries a bottom bar so 6 and 9 are never confused.
                    </>
                  ) : (
                    <>
                      <strong className="text-foreground">底部方向横条防混淆</strong>：每张数字牌底部的横线标明正向方向，帮助快速区分
                      6 与 9。
                    </>
                  )}
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* 5-Step HowTo Gameplay Flow */}
        <section aria-labelledby="steps-heading" className="space-y-4">
          <h2
            id="steps-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {isEn ? 'How a Match Plays (5 Steps)' : '完整对局步骤（5 步上手）'}
          </h2>
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="salon-panel rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4"
              >
                <span className="w-8 h-8 rounded-xl bg-jade-soft text-jade font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                  {index + 1}
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Frequently Asked Questions */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2
            id="faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Frequently Asked Questions' : '常见问题解答（FAQ）'}</span>
          </h2>
          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {faqs.map((item, idx) => (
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

      <Footer compact />
    </div>
  );
}
