'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Library,
  Lightbulb,
  Puzzle,
  Scale,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  SITE_UPDATED_ISO_DATE,
  STRATEGY_FAQ_ITEMS_EN,
  STRATEGY_FAQ_ITEMS_ZH,
  STRATEGY_GLOSSARY_EN,
  STRATEGY_GLOSSARY_ZH,
} from '@/lib/seo';
import { type Locale, useLanguage } from '@/lib/i18n';

interface StrategyClientProps {
  forcedLocale?: Locale;
}

const ODDS_TABLE_EN = [
  {
    metric: 'Total Deck',
    value: '26 tiles',
    formula: '13 Black + 13 White',
    takeaway: 'Each color holds 0–11 plus 1 Wildcard (-). Holding more of one color sharpens elimination in that color.',
  },
  {
    metric: 'Opening Wildcard Odds (2–3 Players, 4 tiles)',
    value: '28.9% / player',
    formula: '1 − C(24,4) / C(26,4)',
    takeaway: 'Exact hypergeometric odds (1.85% chance to start with both wildcards).',
  },
  {
    metric: 'Opening Wildcard Odds (4 Players, 3 tiles)',
    value: '22.2% / player',
    formula: '1 − C(24,3) / C(26,3)',
    takeaway: 'Exact hypergeometric odds (0.92% chance to start with both wildcards).',
  },
  {
    metric: 'Table-Wide Wildcard Presence (2 Players)',
    value: '52.9% of games',
    formula: '1 − C(24,8) / C(26,8)',
    takeaway: 'More than half of 2-player matches begin with at least one wildcard already in a player’s hand.',
  },
  {
    metric: 'Table-Wide Wildcard Presence (3–4 Players)',
    value: '72.0% of games',
    formula: '1 − C(24,12) / C(26,12)',
    takeaway: 'Nearly 3 out of 4 three- or four-player games start with at least one wildcard on the table.',
  },
  {
    metric: 'High-Leverage Central Anchors',
    value: '4, 5, 6, 7',
    formula: 'Mid-deck pivots',
    takeaway: 'Exposing a middle number cuts your hand in half; aim conservatively when one is at risk (newly drawn on Guess #1, or leftmost hidden tile on a chain).',
  },
  {
    metric: 'Low-Risk Extreme Numbers',
    value: '0, 1, 10, 11',
    formula: 'Edge bounds',
    takeaway: 'Far less structural information lost if exposed — especially when 0 or 1 sits as your leftmost hidden tile during a chain.',
  },
];

const ODDS_TABLE_ZH = [
  {
    metric: '全套牌组构成',
    value: '26 张牌',
    formula: '黑 13 + 白 13',
    takeaway: '每色均含 0–11 与 1 张百搭（-）；集中持有同色牌能大幅压缩对手同色候选空间。',
  },
  {
    metric: '2–3 人局单人起手含百搭概率（4 张）',
    value: '28.9% / 人',
    formula: '1 − C(24,4) / C(26,4)',
    takeaway: '精确超几何分布值（同时起手拿齐两张百搭的概率为 1.85%）。',
  },
  {
    metric: '4 人局单人起手含百搭概率（3 张）',
    value: '22.2% / 人',
    formula: '1 − C(24,3) / C(26,3)',
    takeaway: '精确超几何分布值（同时起手拿齐两张百搭的概率为 0.92%）。',
  },
  {
    metric: '2 人局全场开局即发百搭概率',
    value: '52.9%',
    formula: '1 − C(24,8) / C(26,8)',
    takeaway: '超过一半的 2 人对局在首回合开始前就已有玩家手握百搭牌。',
  },
  {
    metric: '3–4 人局全场开局即发百搭概率',
    value: '72.0%',
    formula: '1 − C(24,12) / C(26,12)',
    takeaway: '接近四分之三的 3–4 人局开局牌桌中已暗藏至少一张百搭牌。',
  },
  {
    metric: '高危中间枢纽数',
    value: '4、5、6、7',
    formula: '区间腰斩位',
    takeaway: '一旦暴露会把整手牌一分为二；首猜刚摸到枢纽牌或连猜时最左侧暗牌是枢纽牌，均应避免冒险。',
  },
  {
    metric: '低风险边缘数',
    value: '0、1、10、11',
    formula: '边界端点位',
    takeaway: '暴露后对邻居区间压缩很小——尤其是 0、1 恰好位于最左侧暗牌时，连猜失手代价低得多。',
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
    title: '3. Decide Guess vs. Pass by Which Tile Is at Risk',
    detail:
      'On your first guess of a turn, a miss reveals your newly drawn tile — so choose your highest-confidence target whenever you draw a central pivot (4–7) or a wildcard. After you hit and decide whether to chain, missing a follow-up guess reveals your leftmost remaining hidden tile instead: pass immediately if that leftmost hidden tile is a central pivot (4–7) or hidden wildcard, and only chain a 50/50 when the target is forced or your leftmost hidden tile is a low-leverage edge like 0 or 1.',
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
    title: '3. 看“失手会暴露哪张牌”决定出手与收手',
    detail:
      '本轮第一猜若失手会公开刚摸的新牌，因此摸到 4–7 枢纽牌或百搭牌时首猜务必选把握最大的目标；猜中第一手后再决定是否连猜时，连猜失手会强制公开你自己最左侧的剩余暗牌——若最左侧暗牌是 4–7 枢纽牌或藏起来的百搭牌，果断收手期望最高；只有下一手几乎必中，或最左侧暗牌是 0、1 这类低风险边缘牌时，再考虑追击。',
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

export default function StrategyClient({ forcedLocale }: StrategyClientProps) {
  const { isEn: contextIsEn, setLang } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;
  const isZhRoute = forcedLocale === 'zh';
  const prefix = isZhRoute ? '/zh' : '';

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = forcedLocale === 'zh' ? 'zh-CN' : 'en';
    }
  }, [forcedLocale]);

  const odds = isEn ? ODDS_TABLE_EN : ODDS_TABLE_ZH;
  const tactics = isEn ? TACTICS_EN : TACTICS_ZH;
  const glossary = isEn ? STRATEGY_GLOSSARY_EN : STRATEGY_GLOSSARY_ZH;
  const faqs = isEn ? STRATEGY_FAQ_ITEMS_EN : STRATEGY_FAQ_ITEMS_ZH;

  return (
    <div
      lang={isEn ? 'en' : 'zh-CN'}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href={isZhRoute ? '/zh' : '/'}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors shrink-0"
              aria-label={isEn ? 'Back to Lobby' : '返回首页'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Lobby' : isZhRoute ? '中文首页' : '返回大厅'}</span>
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
              href={`${prefix}/rules`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Rules' : '规则'}</span>
            </Link>
            <Link
              href={`${prefix}/puzzles`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Puzzles' : '题库'}</span>
            </Link>
            <Link
              href="/stats"
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Trophy className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Leaderboard' : '战绩榜'}</span>
            </Link>
            <LanguageToggleButton
              compact
              forcedLocale={forcedLocale}
              switchHref={isZhRoute ? '/strategy' : '/zh/strategy'}
            />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Semantic Breadcrumb matching BreadcrumbList JSON-LD */}
        <nav aria-label={isEn ? 'Breadcrumb' : '面包屑导航'} className="text-xs sm:text-[13px] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={isZhRoute ? '/zh' : '/'} className="hover:text-foreground transition-colors">
                {isEn ? 'Lobby' : '中文首页'}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <Link href={`${prefix}/rules`} className="hover:text-foreground transition-colors">
                {isEn ? 'Rules & FAQ' : '完整规则'}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li aria-current="page" className="font-semibold text-foreground">
              {isEn ? 'Strategy & Probabilities' : '进阶策略与概率'}
            </li>
          </ol>
        </nav>

        {/* Direct-Answer Hero */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>
              {isEn ? 'Updated Dec 25, 2026 · Verified Hypergeometric Math' : '更新于 2026 年 12 月 25 日 · 精确超几何分布验算'}
            </time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? 'How to Win Da Vinci Code (Coda): Strategy Guide & Tile Odds'
              : '《达芬奇密码》高胜率进阶策略、精确概率表与百搭心理战'}
          </h1>
          <p id="strategy-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                Winning consistently at <strong className="text-foreground">Da Vinci Code</strong>{' '}
                (also known as <strong className="text-foreground">Coda</strong> or{' '}
                <strong className="text-foreground">Algo</strong>) comes down to three habits:
                squeezing half-step Black/White ordering bounds, passing whenever chaining risks
                exposing a central anchor (4–7) or hidden wildcard, and reading missed guesses for
                free negative information.
              </>
            ) : (
              <>
                想在《达芬奇密码》（又名 <strong className="text-foreground">Coda / Algo</strong>）中稳定提高胜率，核心在于三件事：吃透「同号黑左白右」的半格边界、根据失手会暴露的暗牌风险果断收手，以及利用对手的猜错记录反向缩小牌库。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              onClick={isZhRoute ? () => setLang('zh') : undefined}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Play Free Online Now' : '立即免费实战一局'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`${prefix}/puzzles`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Solve 5 Deduction Puzzles' : '挑战 5 道推理实战题'}</span>
            </Link>
            <Link
              href={`${prefix}/rules`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Read Complete Rules' : '查看完整规则'}</span>
            </Link>
            <Link
              href={`${prefix}/coda-vs-algo`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Scale className="w-4 h-4 text-muted-foreground" />
              <span>{isEn ? 'Coda vs Algo' : '版本对比'}</span>
            </Link>
          </div>
        </article>

        {/* Exact Hypergeometric Tile Odds & Risk Matrix */}
        <section aria-labelledby="odds-heading" className="space-y-4">
          <h2
            id="odds-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Exact Tile Probabilities & Risk Benchmarks' : '精确超几何概率与风险速查表'}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                {isEn
                  ? 'Exact hypergeometric opening wildcard probabilities and risk benchmarks for the 26-tile Da Vinci Code deck'
                  : '26 张牌达芬奇密码精确超几何起手概率与风险速查表'}
              </caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Metric' : '指标'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Exact Value' : '精确数值'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Basis / Formula' : '数学公式 / 依据'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Practical Takeaway' : '实战启示'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {odds.map((row) => (
                  <tr key={row.metric} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground">
                      {row.metric}
                    </th>
                    <td className="px-4 py-3 font-display font-bold text-jade tabular-nums whitespace-nowrap">
                      {row.value}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {row.formula}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground leading-relaxed">{row.takeaway}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              <GameTile color="black" value={5} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={5} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} revealed={false} size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={6} isOwn size="sm" forcedLocale={forcedLocale} />
            </div>
            <p id="wildcard-example" className="text-sm text-muted-foreground leading-relaxed max-w-[65ch] mx-auto">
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
            <div className="text-center">
              <Link
                href={`${prefix}/puzzles`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{isEn ? 'Try 5 more worked deduction puzzles' : '前往练习更多 5 道实战推理题'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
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

        {/* Deduction Terminology Glossary (AEO / GEO Citation Block) */}
        <section aria-labelledby="glossary-heading" className="space-y-4">
          <h2
            id="glossary-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Library className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Deduction Terminology Glossary' : '进阶推理核心术语表'}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-hidden">
            <dl className="divide-y divide-border/70">
              {glossary.map((entry) => (
                <div
                  key={entry.id}
                  id={`term-${entry.id}`}
                  className="px-4 sm:px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm scroll-mt-20"
                >
                  <dt className="sm:col-span-3 font-bold text-foreground">{entry.term}</dt>
                  <dd className="sm:col-span-9 text-muted-foreground leading-relaxed">
                    {entry.definition}
                  </dd>
                </div>
              ))}
            </dl>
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

      <Footer
        compact
        forcedLocale={forcedLocale}
        alternateHref={isZhRoute ? '/strategy' : '/zh/strategy'}
      />
    </div>
  );
}
