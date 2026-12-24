'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Lightbulb,
  Scale,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import { STRATEGY_FAQ_ITEMS_EN, STRATEGY_FAQ_ITEMS_ZH } from '@/lib/seo';
import { useLanguage } from '@/lib/i18n';

const ODDS_TABLE_EN = [
  {
    metric: 'Total Deck',
    value: '26 tiles',
    takeaway: '13 Black (0–11 + Wildcard) and 13 White (0–11 + Wildcard).',
  },
  {
    metric: 'Opening Wildcard Odds (2–3 Players)',
    value: '~29.2% per player',
    takeaway: 'With 4 starting tiles each, expect roughly 1 in 3 hands to begin with a Wildcard (-).',
  },
  {
    metric: 'Opening Wildcard Odds (4 Players)',
    value: '~22.2% per player',
    takeaway: 'With 3 starting tiles each, 14 tiles remain in the draw piles at turn 1.',
  },
  {
    metric: 'High-Leverage Middle Numbers',
    value: '4, 5, 6, 7',
    takeaway: 'Exposing a middle number cuts an opponent’s entire hand in half; protect yours by passing early.',
  },
  {
    metric: 'Low-Risk Extreme Numbers',
    value: '0, 1, 10, 11',
    takeaway: 'If you just drew an extreme tile, chasing a 50/50 guess carries far less downside than risking a 5 or 6.',
  },
];

const ODDS_TABLE_ZH = [
  {
    metric: '总牌组构成',
    value: '26 张牌',
    takeaway: '黑牌 13 张（0–11 + 百搭）、白牌 13 张（0–11 + 百搭）。',
  },
  {
    metric: '2–3 人局起手摸到百搭概率',
    value: '约 29.2% / 人',
    takeaway: '每人起手 4 张牌，平均每 3 副起手里就有约 1 副暗藏百搭牌（-）。',
  },
  {
    metric: '4 人局起手摸到百搭概率',
    value: '约 22.2% / 人',
    takeaway: '每人起手 3 张牌，开局公共牌堆仍余 14 张，中盘信息变化更快。',
  },
  {
    metric: '高危中间枢纽数',
    value: '4、5、6、7',
    takeaway: '一旦暴露会把你整手牌一分为二；摸到这些牌猜中一手后优先收手保平安。',
  },
  {
    metric: '低风险边缘数',
    value: '0、1、10、11',
    takeaway: '刚摸到边缘牌时即便猜错公开，对邻居区间压缩也很小，适合适度博一把高概率连猜。',
  },
];

const TACTICS_EN = [
  {
    title: '1. Concentrate One Color to Sharpen Elimination',
    detail:
      'Every tile you hold is a number opponents cannot hold in that color. Holding 5 Black tiles removes 5 out of 13 Black candidates immediately—making every Black hidden tile across the table far easier to pinpoint than splitting evenly between Black and White.',
  },
  {
    title: '2. Exploit the Black-Left-of-White Tiebreaker',
    detail:
      'A Black tile to the right of a revealed White 4 must be at least 5 (it can never be 4). Conversely, a White tile to the right of a revealed Black 4 can still be 4. Always count those half-step boundaries first—they frequently collapse a slot to a single forced number.',
  },
  {
    title: '3. Decide Guess vs. Pass by the Tile You Just Drew',
    detail:
      'Passing is an active defensive weapon. After a correct guess, check the tile you drew this turn: if revealing it would expose a central anchor (4–7) or a hidden wildcard, pass immediately. Only chain a risky second guess when your drawn tile is an extreme value (0, 1, 10, 11) or the target is mathematically forced.',
  },
  {
    title: '4. Place Wildcards (-) to Create Plausible Traps',
    detail:
      'Inserting a Wildcard (-) into a 1-number gap (like between Black 3 and White 5) baits opponents into burning a turn guessing 4—especially if you also hold 4 in the opposite color. Placing it at the extreme left or right is quieter, but exposes itself as soon as 0 or 11 appears elsewhere.',
  },
  {
    title: '5. Read Missed Guesses as Free Information',
    detail:
      'In Da Vinci Code, opponents rarely guess numbers they already hold in the same color. If an opponent guesses your Black hidden tile as 6 and misses, remember two facts at once: your tile is not 6, and that opponent almost certainly does not hold Black 6 either.',
  },
];

const TACTICS_ZH = [
  {
    title: '1. 适度集中单一颜色，放大排除法威力',
    detail:
      '你手里每多握一张黑牌，就少一个对手可能持有的黑牌候选数。当你手握 5 张黑牌时，全场黑牌的候选空间直接砍掉近四成，对对手黑牌的推理精度会明显高于黑白对半开。',
  },
  {
    title: '2. 吃透“同号黑左白右”的半格边界',
    detail:
      '排在已公开「白 4」右侧的黑牌最小只能是 5（不可能是 4）；而排在已公开「黑 4」右侧的白牌则依然可以是 4。每次推理先数清这种半格上下界，经常能直接锁定唯一解。',
  },
  {
    title: '3. 看“本轮刚摸的牌”决定连猜还是收手',
    detail:
      '收手不是保守，而是核心防守。猜中第一手后先看自己刚摸的新牌：如果是 4–7 这类枢纽牌或暗藏百搭，立刻收手保牌；只有当下一张几乎必中，或刚摸的是 0/1/10/11 这类暴露代价极低的边缘牌时，再考虑追击。',
  },
  {
    title: '4. 用百搭牌（-）制造“合理陷阱”',
    detail:
      '把百搭牌插在「黑 3」与「白 5」之间，能精准诱导对手猜 4 而白送一张公开牌；藏在最左或最右则比较低调，但一旦 0 或 11 在别处现身就容易露馅，需随牌局灵活权衡。',
  },
  {
    title: '5. 从对手的“猜错记录”反向读牌',
    detail:
      '玩家几乎不会去猜自己手里已经握着的同色数字。如果对手猜你的黑色暗牌是 6 却猜错了，除了排掉你的 6，也顺带说明对手自己手里大概率没有黑 6——这些信息在残局极其关键。',
  },
];

export default function StrategyClient() {
  const { isEn } = useLanguage();
  const odds = isEn ? ODDS_TABLE_EN : ODDS_TABLE_ZH;
  const tactics = isEn ? TACTICS_EN : TACTICS_ZH;
  const faqs = isEn ? STRATEGY_FAQ_ITEMS_EN : STRATEGY_FAQ_ITEMS_ZH;

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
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
                {isEn ? 'Da Vinci Code Strategy' : '达芬奇密码策略攻略'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/rules"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Rules' : '规则'}</span>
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
        {/* Direct-Answer Hero */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? 'How to Win Da Vinci Code (Coda): Strategy Guide & Tile Odds'
              : '《达芬奇密码》高胜率进阶策略、概率速查与百搭心理战'}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                Winning consistently at <strong className="text-foreground">Da Vinci Code</strong>{' '}
                (also known as <strong className="text-foreground">Coda</strong> or{' '}
                <strong className="text-foreground">Algo</strong>) comes down to three habits:
                squeezing half-step Black/White ordering bounds, passing whenever your newly drawn
                tile is a high-value middle number, and reading missed guesses for free negative
                information.
              </>
            ) : (
              <>
                想在《达芬奇密码》（又名 <strong className="text-foreground">Coda / Algo</strong>）中稳定提高胜率，核心在于三件事：吃透「同号黑左白右」的半格边界、根据本轮新摸牌的风险果断选择收手，以及利用对手的猜错记录反向缩小牌库。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Play Free Online Now' : '立即免费实战一局'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/rules"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Read Complete Rules' : '查看完整规则'}</span>
            </Link>
          </div>
        </article>

        {/* Tile Odds & Risk Matrix */}
        <section aria-labelledby="odds-heading" className="space-y-4">
          <h2
            id="odds-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Key Probabilities & Risk Benchmarks' : '关键概率与风险速查表'}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-hidden">
            <dl className="divide-y divide-border/70">
              {odds.map((row) => (
                <div
                  key={row.metric}
                  className="px-4 sm:px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                >
                  <dt className="sm:col-span-4 font-bold text-foreground">{row.metric}</dt>
                  <dd className="sm:col-span-2 font-display font-bold text-jade tabular-nums">
                    {row.value}
                  </dd>
                  <dd className="sm:col-span-6 text-muted-foreground leading-relaxed">
                    {row.takeaway}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Worked Visual Deduction Puzzle: Spotting a Forced Wildcard */}
        <section aria-labelledby="puzzle-heading" className="space-y-4">
          <h2
            id="puzzle-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-brass shrink-0" />
            <span>
              {isEn ? 'Worked Example: Spotting a Forced Wildcard (-)' : '实战图解：一眼识破必中百搭牌（-）'}
            </span>
          </h2>
          <div className="baize-felt rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-center gap-2.5 sm:gap-4 py-2">
              <GameTile color="black" value={5} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={5} isOwn size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} revealed={false} size="sm" />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={6} isOwn size="sm" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[65ch] mx-auto">
              {isEn ? (
                <>
                  Look at the hidden <strong className="text-foreground">Black tile</strong> sitting
                  between revealed <strong className="text-foreground">White 5</strong> and{' '}
                  <strong className="text-foreground">Black 6</strong>. Because Black always sits to
                  the left of White on ties, a standard Black tile to the right of White 5 must be{' '}
                  <strong className="text-foreground">≥ 6</strong>; yet being left of Black 6
                  requires it to be <strong className="text-foreground">&lt; 6</strong>. Zero
                  standard numbers fit that bracket — so this hidden tile is guaranteed to be the{' '}
                  <strong className="text-brass">Black Wildcard (-)</strong>.
                </>
              ) : (
                <>
                  观察夹在已公开 <strong className="text-foreground">白 5</strong> 和{' '}
                  <strong className="text-foreground">黑 6</strong> 中间的那张{' '}
                  <strong className="text-foreground">黑色暗牌</strong>：按照“同号黑左白右”，排在白
                  5 右侧的普通黑牌必须 <strong className="text-foreground">≥ 6</strong>；但排在黑 6
                  左侧又必须 <strong className="text-foreground">&lt; 6</strong>。没有任何普通数字能同时满足，因此这张暗牌{' '}
                  <strong className="text-brass">100% 是黑色百搭牌（-）</strong>！
                </>
              )}
            </p>
          </div>
        </section>

        {/* 5 Core Tactics */}
        <section aria-labelledby="tactics-heading" className="space-y-4">
          <h2
            id="tactics-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Compass className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? '5 Winning Tactics for Real Matches' : '实战 5 大核心制胜心法'}</span>
          </h2>
          <div className="space-y-3">
            {tactics.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Strategy FAQ */}
        <section aria-labelledby="strategy-faq-heading" className="space-y-4">
          <h2
            id="strategy-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Lightbulb className="w-5 h-5 text-brass shrink-0" />
            <span>{isEn ? 'Strategy FAQ' : '进阶策略常见问答'}</span>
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
