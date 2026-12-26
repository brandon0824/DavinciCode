'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Puzzle,
  Scale,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import { CORE_FAQ_ITEMS, SITE_UPDATED_ISO_DATE } from '@/lib/seo';
import { CORE_FAQ_ITEMS_EN, type Locale, useLanguage } from '@/lib/i18n';

interface RulesClientProps {
  forcedLocale?: Locale;
}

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

const PLAYER_COUNT_TABLE_EN = [
  {
    players: '2 Players',
    starting: '4 tiles each (8 dealt)',
    deck: '18 tiles in draw piles',
    wildcardTable: '52.9% chance ≥1 wildcard dealt',
    pace: 'Deep 1v1 duel; long draw phase & sharp color counting',
  },
  {
    players: '3 Players',
    starting: '4 tiles each (12 dealt)',
    deck: '14 tiles in draw piles',
    wildcardTable: '72.0% chance ≥1 wildcard dealt',
    pace: 'Balanced three-way cross-table deduction',
  },
  {
    players: '4 Players',
    starting: '3 tiles each (12 dealt)',
    deck: '14 tiles in draw piles',
    wildcardTable: '72.0% chance ≥1 wildcard dealt',
    pace: 'Fast tactical eliminations; every revealed tile leaks widely',
  },
];

const PLAYER_COUNT_TABLE_ZH = [
  {
    players: '2 人局',
    starting: '每人 4 张（共发 8 张）',
    deck: '公共牌堆余 18 张',
    wildcardTable: '52.9% 概率开局已发百搭',
    pace: '纯粹 1v1 心理博弈，摸牌轮次长、颜色排除法威力最大',
  },
  {
    players: '3 人局',
    starting: '每人 4 张（共发 12 张）',
    deck: '公共牌堆余 14 张',
    wildcardTable: '72.0% 概率开局已发百搭',
    pace: '三方交叉信息平衡，攻守节奏最经典',
  },
  {
    players: '4 人局',
    starting: '每人 3 张（共发 12 张）',
    deck: '公共牌堆余 14 张',
    wildcardTable: '72.0% 概率开局已发百搭',
    pace: '淘汰节奏最快，每张公开牌都会同时帮多名对手缩小范围',
  },
];

const GAMEPLAY_STEPS_ZH = [
  {
    id: 'step-1',
    title: '发牌与私密整牌',
    detail:
      '开赛后，2–3 人局每人获得 4 张初始牌，4 人局每人获得 3 张初始牌。系统自动将普通数字牌按升序排好（同号黑左白右）；若抽到百搭牌（-），可先私密插入任意缝隙后点击确认。此阶段对手收不到你的手牌数据，无法通过确认快慢判断你是否拿到了百搭牌。',
  },
  {
    id: 'step-2',
    title: '选择黑白牌堆摸牌',
    detail:
      '轮到你的回合时，先从黑色或白色公共牌堆中任选摸取 1 张暗牌。普通牌自动插入对应排序位置，百搭牌（-）可自由挑选任意插槽。若黑白两个公共牌堆均已耗尽，回合将直接跳过摸牌进入猜牌阶段。',
  },
  {
    id: 'step-3',
    title: '指认对手暗牌并猜测数字',
    detail:
      '观察场上所有已公开的牌面、左右排列顺序与同号黑左白右规则，点击任意一名对手的一张未公开暗牌，猜测它的准确数值（0–11 或百搭牌 -）。',
  },
  {
    id: 'step-4',
    title: '猜中连击或猜错受罚',
    detail:
      '猜中时对手该牌立即公开，你可以选择继续指认下一张暗牌追击，或主动点击「收手结束回合」安全保牌；若本轮第一猜就猜错，系统会强制公开你刚摸的新牌并结束回合；若猜中后再继续连猜失手（或牌堆耗尽后猜错），则会强制公开你自己最左侧的剩余暗牌并立即结束回合。',
  },
  {
    id: 'step-5',
    title: '淘汰出局与全员底牌复盘',
    detail:
      '当某位玩家所有手牌均被公开（或主动认输）即出局。最后唯一仍保留暗牌的玩家赢得胜利，结算弹窗会公开所有玩家的最终手牌与本局击杀命中率，供全员复盘。',
  },
];

const GAMEPLAY_STEPS_EN = [
  {
    id: 'step-1',
    title: 'Dealing & Private Opening Setup',
    detail:
      'Each player starts with 4 tiles in a 2–3 player match, or 3 tiles in a 4-player match. Standard numbers sort automatically from left to right (Black left of White on ties). If you draw a Wildcard (-), privately place it into any slot and confirm. Opponents receive no hand data during setup so timing cannot leak who drew a wildcard.',
  },
  {
    id: 'step-2',
    title: 'Draw from Black or White Deck',
    detail:
      'On your turn, draw 1 hidden tile from either the Black or White deck. Standard tiles slide into sorted order automatically, while wildcards can be placed anywhere. When both decks are empty, turns skip straight to guessing.',
  },
  {
    id: 'step-3',
    title: 'Target & Deduce an Opponent’s Hidden Tile',
    detail:
      'Use visible revealed tiles, left-to-right ordering, and the Black-left-of-White tie rule to select any opponent’s hidden tile and call out its value (0–11 or Wildcard -).',
  },
  {
    id: 'step-4',
    title: 'Chain Guesses or Pass Safely',
    detail:
      'A correct guess reveals your opponent’s tile and lets you either chain another guess or pass to end your turn safely. Missing your first guess reveals the tile you just drew; missing a chained follow-up guess (or when both draw piles are empty) forces you to reveal your leftmost remaining hidden tile and ends your turn immediately.',
  },
  {
    id: 'step-5',
    title: 'Elimination & Full-Hand Review',
    detail:
      'Once all of a player’s tiles are revealed (or they surrender), they are eliminated. The last survivor holding a hidden tile wins, and the settlement screen reveals every player’s final hand and guess accuracy.',
  },
];

const EDGE_CASES_EN = [
  {
    title: 'Missing a chained guess or guessing with empty draw piles',
    detail:
      'Once both decks are empty, turns skip straight to guessing. Whenever you miss without a newly drawn tile active — either after both decks run empty or on a chained follow-up guess after an earlier hit — your leftmost remaining hidden tile is forcibly revealed.',
  },
  {
    title: 'Drawing a Wildcard (-) and guessing wrong that same turn',
    detail:
      'The newly drawn Wildcard (-) is forcibly revealed right where you placed it — making it critical to pick a high-confidence target when you draw a wildcard.',
  },
  {
    title: 'Repositioning revealed vs. hidden wildcards',
    detail:
      'Only your own unrevealed Wildcard (-) tiles may be moved to a new slot; once a wildcard is revealed face-up, its slot stays locked.',
  },
  {
    title: 'Eliminating the final opponent mid-chain',
    detail:
      'The match ends immediately the moment the last rival’s final hidden tile is revealed — no pass action is required.',
  },
  {
    title: 'Distinguishing 6 and 9 tiles',
    detail:
      'Every tile carries a horizontal orientation bar along its bottom edge so 6 and 9 are always unmistakable at a glance.',
  },
  {
    title: 'Pure fair play (no solver assistance)',
    detail:
      'The 0–11 and (-) guessing keypad remains strictly neutral with zero candidate highlighting or hints, keeping live multiplayer authentic to the tabletop board game.',
  },
];

const EDGE_CASES_ZH = [
  {
    title: '连猜失手或牌堆耗尽后猜错',
    detail:
      '黑白两个公共牌堆全部摸完后，回合直接跳过摸牌进入猜牌；无论是在牌堆耗尽后猜错，还是在猜中第一手后继续连猜失手，系统都会强制公开你自己最左侧的一张未公开暗牌作为惩罚。',
  },
  {
    title: '本轮刚摸到百搭牌（-）却猜错',
    detail:
      '惩罚会直接公开你本轮刚摸到的那张百搭牌（-），因此摸到百搭牌的回合务必挑选把握最高的目标，避免白白暴露百搭。',
  },
  {
    title: '已公开的百搭牌还能调位吗？',
    detail:
      '仅自己尚未公开的百搭牌（-）可随时使用「⇄ 调位」重新插入缝隙；一旦被对手猜中或因猜错公开，其位置即锁定不再移动。',
  },
  {
    title: '连猜直接淘汰最后一名对手',
    detail:
      '当场上最后一位对手的最后一张暗牌被揭开时，对局立即结束并判定胜者，无需再手动点击收手。',
  },
  {
    title: '如何避免 6 和 9 混淆？',
    detail:
      '每张牌底部都刻有方向横条，且在线版结合色盲友好的角落花色符号（◆ 黑 / ◇ 白），一眼即可分辨牌色与正反。',
  },
  {
    title: '公平纯手动推理原则',
    detail:
      '在线房间的 0–11 与百搭（-）猜牌键盘严格保持纯净中立，不提供任何候选数字高亮或作弊提示，完整还原经典桌游乐趣。',
  },
];

export default function RulesClient({ forcedLocale }: RulesClientProps) {
  const { isEn: contextIsEn, setLang } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;
  const isZhRoute = forcedLocale === 'zh';
  const prefix = isZhRoute ? '/zh' : '';

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = forcedLocale === 'zh' ? 'zh-CN' : 'en';
    }
  }, [forcedLocale]);

  const specs = isEn ? QUICK_SPECS_EN : QUICK_SPECS_ZH;
  const playerTable = isEn ? PLAYER_COUNT_TABLE_EN : PLAYER_COUNT_TABLE_ZH;
  const steps = isEn ? GAMEPLAY_STEPS_EN : GAMEPLAY_STEPS_ZH;
  const edgeCases = isEn ? EDGE_CASES_EN : EDGE_CASES_ZH;
  const faqs = isEn ? CORE_FAQ_ITEMS_EN : CORE_FAQ_ITEMS;

  return (
    <div
      lang={isEn ? 'en' : 'zh-CN'}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      {/* Compact Single-Row Navigation */}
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
                {isEn ? 'Da Vinci Code Rules' : '达芬奇密码规则指南'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={`${prefix}/strategy`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <span>{isEn ? 'Strategy' : '策略攻略'}</span>
            </Link>
            <Link
              href={`${prefix}/puzzles`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <span>{isEn ? 'Puzzles' : '推理题库'}</span>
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
              switchHref={isZhRoute ? '/rules' : '/zh/rules'}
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
            <li aria-current="page" className="font-semibold text-foreground">
              {isEn ? 'Rules & FAQ' : '完整规则与 FAQ'}
            </li>
          </ol>
        </nav>

        {/* Direct Answer Summary */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>
              {isEn ? 'Updated Dec 25, 2026 · Official 26-Tile Ruleset' : '更新于 2026 年 12 月 25 日 · 26 张双百搭标准规则'}
            </time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? 'Da Vinci Code (Coda / Algo) — Complete Rules & How to Play'
              : '《达芬奇密码》（Da Vinci Code / Coda）完整规则与玩法指南'}
          </h1>
          <p id="rules-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                <strong className="text-foreground">Da Vinci Code</strong> (also published as{' '}
                <strong className="text-foreground">Coda</strong> and{' '}
                <strong className="text-foreground">Algo</strong>) is a classic 2-to-4 player
                deduction board game played with 26 black and white number tiles (0–11) plus dual
                wildcards (-). Standard tiles stay strictly sorted from lowest to highest with Black
                left of White on ties — deduce every opponent’s hidden code while protecting your
                own until the end.
              </>
            ) : (
              <>
                《达芬奇密码》（又名 <strong className="text-foreground">Coda / Algo</strong>）是一款经典的 2
                至 4 人数字暗牌逻辑推理桌游。全套由 26
                张黑白 0–11 数字牌与 2 张百搭牌（-）组成，每位玩家的普通手牌按从小到大严格升序排列、同号黑牌在白牌左侧；你需要通过摸牌、观察已公开信息与心理博弈，猜出所有对手隐藏的密码并守住自己的暗牌直到最后。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              onClick={isZhRoute ? () => setLang('zh') : undefined}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Play Free Online Now' : '立即免费在线开局'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`${prefix}/strategy`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Compass className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Strategy & Tile Odds' : '进阶策略与概率'}</span>
            </Link>
            <Link
              href={`${prefix}/puzzles`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Practice Puzzles' : '实战推理练习'}</span>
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

        {/* 2P vs 3P vs 4P Comparison Semantic Table */}
        <section aria-labelledby="player-counts-heading" className="space-y-4">
          <h2
            id="player-counts-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {isEn ? '2-Player vs. 3-Player vs. 4-Player Setup' : '2 人 / 3 人 / 4 人局发牌与节奏对比'}
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                {isEn
                  ? 'Da Vinci Code setup comparison by player count'
                  : '达芬奇密码不同人数对局发牌与牌堆对比表'}
              </caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Format' : '人数规模'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Starting Hand' : '起手张数'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Remaining Deck' : '初始公共牌堆'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Wildcard In Play' : '开局含百搭概率'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Tactical Pace' : '对局节奏特点'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {playerTable.map((row) => (
                  <tr key={row.players} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                      {row.players}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.starting}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.deck}</td>
                    <td className="px-4 py-3 font-display font-semibold text-jade whitespace-nowrap tabular-nums">
                      {row.wildcardTable}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground leading-relaxed">{row.pace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
              <GameTile color="black" value={2} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={2} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={7} isOwn size="sm" forcedLocale={forcedLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={10} revealed={false} size="sm" forcedLocale={forcedLocale} />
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
                key={step.id}
                id={step.id}
                className="salon-panel rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 scroll-mt-20"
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

        {/* Edge-Case Rulings */}
        <section aria-labelledby="edge-cases-heading" className="space-y-4">
          <h2
            id="edge-cases-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <ShieldAlert className="w-5 h-5 text-brass shrink-0" />
            <span>{isEn ? 'Official Edge-Case Rulings' : '常见实战边界判例'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {edgeCases.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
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

      <Footer
        compact
        forcedLocale={forcedLocale}
        alternateHref={isZhRoute ? '/rules' : '/zh/rules'}
      />
    </div>
  );
}
