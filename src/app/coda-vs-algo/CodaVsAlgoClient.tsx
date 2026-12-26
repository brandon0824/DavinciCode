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
  HelpCircle,
  Layers,
  Puzzle,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  COMPARISON_FAQ_ITEMS_EN,
  COMPARISON_FAQ_ITEMS_ZH,
  SITE_UPDATED_ISO_DATE,
} from '@/lib/seo';
import { type Locale, useLanguage } from '@/lib/i18n';

interface CodaVsAlgoClientProps {
  forcedLocale?: Locale;
}

const EDITION_ROWS_EN = [
  {
    edition: 'Algo (Original Japanese)',
    region: 'Japan (Original release)',
    tiles: '24 standard tiles (Black 0–11, White 0–11)',
    wildcards: 'None in base set',
    tieRule: 'Black left of White',
    playMode: 'Physical tabletop (2–4 players)',
  },
  {
    edition: 'Coda (Alga / Winning Moves)',
    region: 'Europe & Nordic markets',
    tiles: '24 standard tiles (expanded sets add 2 wildcards)',
    wildcards: 'Optional / edition-dependent',
    tieRule: 'Black left of White',
    playMode: 'Physical tabletop (2–4 players)',
  },
  {
    edition: 'The Da Vinci Code Game',
    region: 'International & Chinese markets',
    tiles: '26 tiles (Black 0–11, White 0–11 + 2 Wildcards)',
    wildcards: '1 Black (-) & 1 White (-)',
    tieRule: 'Black left of White',
    playMode: 'Physical tabletop (2–4 players)',
  },
  {
    edition: 'Da Vinci Code Online (davinci.brandonng.cc)',
    region: 'Global Web (English & Chinese)',
    tiles: '26 tiles (0–11 + dual Black & White Wildcards)',
    wildcards: 'Both (-) included + private opening setup',
    tieRule: 'Black left of White (strictly enforced)',
    playMode: 'Free real-time online 2–4P browser rooms',
  },
];

const EDITION_ROWS_ZH = [
  {
    edition: 'Algo（日本原版）',
    region: '日本首发版本',
    tiles: '24 张普通数字牌（黑 0–11、白 0–11）',
    wildcards: '基础版不含百搭牌',
    tieRule: '同号黑在白左',
    playMode: '线下实体桌游（2–4 人）',
  },
  {
    edition: 'Coda（欧美发行版）',
    region: '欧洲与北美市场（Alga / Winning Moves）',
    tiles: '24 张基础牌（部分进阶版含 2 张百搭）',
    wildcards: '视具体发行批次而定',
    tieRule: '同号黑在白左',
    playMode: '线下实体桌游（2–4 人）',
  },
  {
    edition: '《达芬奇密码》完整实体版',
    region: '国际版与华语桌游市场',
    tiles: '26 张牌（黑 0–11、白 0–11 + 2 张百搭牌）',
    wildcards: '含黑百搭（-）与白百搭（-）各 1 张',
    tieRule: '同号黑在白左',
    playMode: '线下实体桌游（2–4 人）',
  },
  {
    edition: '达芬奇密码在线版（davinci.brandonng.cc）',
    region: '全球网页版（默认英文 / 一键切中文）',
    tiles: '完整 26 张牌（0–11 + 黑白双百搭 -）',
    wildcards: '支持开局私密整牌与对局中自由调位',
    tieRule: '严格同号黑在白左',
    playMode: '免费 2–4 人实时在线联机（免下载）',
  },
];

const ONLINE_ADVANTAGES_EN = [
  {
    title: 'Private Opening Setup (Zero Timing Leaks)',
    detail:
      'In physical tabletop games, watching someone pause to slide a wildcard between tiles often gives away that they drew (-). Da Vinci Code Online withholds all opponent hand payloads during setup until every player confirms.',
  },
  {
    title: 'Zero Accidental Sorting Mistakes',
    detail:
      'Standard 0–11 tiles automatically lock into strict ascending order with Black left of White, eliminating accidental mis-sorts that ruin a physical round.',
  },
  {
    title: '100% Pure Manual Deduction Keypad',
    detail:
      'Unlike casual apps that highlight legal guesses, our 0–11 and (-) keypad stays completely neutral so every deduction comes strictly from your own brain.',
  },
  {
    title: 'Instant 2–4 Player Remote Tables & Match History',
    detail:
      'Create public tables or password-protected rooms with custom codes, sync turns live via SSE, and review full revealed hands and guess accuracy after every match.',
  },
];

const ONLINE_ADVANTAGES_ZH = [
  {
    title: '开局私密整牌（杜绝“摆牌快慢”泄密）',
    detail:
      '实体桌游开局时，若某位玩家摸到百搭牌并犹豫插槽，对手很容易察觉。本站在线版在开局整牌阶段完全屏蔽他人手牌数据，待全员确认后再同步开局。',
  },
  {
    title: '自动严格升序，杜绝摆错牌乌龙',
    detail:
      '所有 0–11 普通数字牌自动按升序及“同号黑左白右”精准落位，避免线下新手误把白牌摆在黑牌左侧导致整局作废。',
  },
  {
    title: '纯净无辅助猜牌键盘，还原真实博弈',
    detail:
      '在线版猜牌键盘绝不高亮候选数字或提供自动计算提示，完整保留《达芬奇密码》最纯粹的逻辑推演与心理博弈。',
  },
  {
    title: '远程秒开局与完整复盘记录',
    detail:
      '支持公开大厅或加密好友房，SSE 实时同步回合与战报，结算时全员亮牌复盘命中率并自动计入个人战绩与全服胜率榜。',
  },
];

export default function CodaVsAlgoClient({ forcedLocale }: CodaVsAlgoClientProps) {
  const { isEn: contextIsEn, setLang } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;
  const isZhRoute = forcedLocale === 'zh';
  const prefix = isZhRoute ? '/zh' : '';

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = forcedLocale === 'zh' ? 'zh-CN' : 'en';
    }
  }, [forcedLocale]);

  const rows = isEn ? EDITION_ROWS_EN : EDITION_ROWS_ZH;
  const advantages = isEn ? ONLINE_ADVANTAGES_EN : ONLINE_ADVANTAGES_ZH;
  const faqs = isEn ? COMPARISON_FAQ_ITEMS_EN : COMPARISON_FAQ_ITEMS_ZH;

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
                {isEn ? 'Da Vinci Code vs Coda vs Algo' : '达芬奇密码 · Coda · Algo 对比'}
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
              href={`${prefix}/strategy`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Strategy' : '攻略'}</span>
            </Link>
            <LanguageToggleButton
              compact
              forcedLocale={forcedLocale}
              switchHref={isZhRoute ? '/coda-vs-algo' : '/zh/coda-vs-algo'}
            />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Semantic Breadcrumb */}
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
              Da Vinci Code vs Coda vs Algo
            </li>
          </ol>
        </nav>

        {/* Direct-Answer Hero */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>
              {isEn ? 'Updated Dec 25, 2026 · Complete Edition Guide' : '更新于 2026 年 12 月 25 日 · 发行版本对照'}
            </time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? 'Da Vinci Code vs. Coda vs. Algo: Are They the Same Game?'
              : '《达芬奇密码》与 Coda、Algo 是同一款游戏吗？全版本对比'}
          </h1>
          <p id="comparison-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                <strong className="text-foreground">Yes — Da Vinci Code, Coda, and Algo are regional names for the exact same deduction board game.</strong>{' '}
                Originally released in Japan as <strong className="text-foreground">Algo</strong>,
                it was published across Europe as <strong className="text-foreground">Coda</strong>{' '}
                (by Alga and Winning Moves) and worldwide as{' '}
                <strong className="text-foreground">The Da Vinci Code Game</strong>. Every edition
                shares the iconic Black &amp; White 0–11 ascending tile rack and Black-left-of-White
                tiebreaker; modern 26-tile sets add 1 Black and 1 White Wildcard (-).
              </>
            ) : (
              <>
                <strong className="text-foreground">是的，《达芬奇密码》、Coda 与 Algo 本质上是同一款黑白数字推理桌游在不同地区的发行名称。</strong>
                本作最早以 <strong className="text-foreground">Algo</strong> 之名诞生于日本，随后在欧美以{' '}
                <strong className="text-foreground">Coda</strong>（Alga / Winning Moves）及{' '}
                <strong className="text-foreground">The Da Vinci Code Game</strong> 发行，在中文圈通称为《达芬奇密码》。所有版本均遵循 0–11 严格升序与“同数字黑在白左”的核心规则，进阶 26 张牌版本额外包含黑白双百搭牌（-）。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              onClick={isZhRoute ? () => setLang('zh') : undefined}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Play 26-Tile Edition Free Online' : '免费在线玩 26 张完整版'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`${prefix}/rules`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Complete Rules' : '完整规则指南'}</span>
            </Link>
            <Link
              href={`${prefix}/puzzles`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Deduction Puzzles' : '推理练习题'}</span>
            </Link>
          </div>
        </article>

        {/* Side-by-Side Comparison Matrix */}
        <section aria-labelledby="matrix-heading" className="space-y-4">
          <h2
            id="matrix-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Edition-by-Edition Comparison Table' : '各版本核心参数对照表'}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                {isEn
                  ? 'Side-by-side comparison of Algo, Coda, Da Vinci Code tabletop, and Da Vinci Code Online'
                  : 'Algo、Coda、达芬奇密码实体版与在线版规则与牌组对比'}
              </caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Edition' : '版本名称'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Market / Origin' : '发行地区'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Tile Deck' : '牌组构成'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Wildcards (-)' : '百搭牌配置'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Tiebreaker' : '同号排序'}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {isEn ? 'Play Mode' : '游玩方式'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {rows.map((row) => (
                  <tr key={row.edition} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground">
                      {row.edition}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground">{row.region}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.tiles}</td>
                    <td className="px-4 py-3 font-medium text-jade">{row.wildcards}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.tieRule}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.playMode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 24-Tile Classic vs 26-Tile Wildcard Deep Dive */}
        <section aria-labelledby="deck-diff-heading" className="space-y-4">
          <h2
            id="deck-diff-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Layers className="w-5 h-5 text-brass shrink-0" />
            <span>{isEn ? '24-Tile Classic vs. 26-Tile Dual-Wildcard Rules' : '24 张经典版 vs 26 张双百搭版的核心区别'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="salon-panel rounded-2xl p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold text-foreground">
                {isEn ? '24-Tile Classic (Algo / Base Coda)' : '24 张经典无百搭版（基础 Algo / Coda）'}
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Pure deterministic number brackets — every slot always contains a 0–11 integer.'
                      : '纯确定性数字推理，每个空位必然对应一个 0–11 的整数。'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Ideal for first-time introductions, but experienced players quickly solve narrow gaps.'
                      : '适合首次教学上手，但老手在残局阶段容易靠纯排除法一眼解死。'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="salon-panel rounded-2xl p-5 space-y-2.5 border-jade/40">
              <h3 className="font-display text-base font-bold text-foreground">
                {isEn ? '26-Tile Dual Wildcard (Da Vinci Code Online)' : '26 张双百搭进阶版（本站标准规则）'}
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Adds 1 Black (-) and 1 White (-) wildcard that can sit in any gap and be repositioned while hidden.'
                      : '加入黑、白百搭牌（-）各 1 张，可自由藏于任意缝隙并在未公开前灵活调位。'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? 'Adds bluffing, trap gaps, and 72.0% opening wildcard tension in 3–4 player games (52.9% in 2-player).'
                      : '引入心理陷阱与假缝隙博弈：3–4 人局开局即有 72.0% 概率场上暗藏百搭（2 人局为 52.9%）。'}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Tabletop vs Online Fair-Play Advantages */}
        <section aria-labelledby="online-diff-heading" className="space-y-4">
          <h2
            id="online-diff-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <ShieldCheck className="w-5 h-5 text-jade shrink-0" />
            <span>{isEn ? 'Why Play Da Vinci Code Online?' : '在线版相对实体桌游的 4 大体验升级'}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {advantages.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison FAQ */}
        <section aria-labelledby="comparison-faq-heading" className="space-y-4">
          <h2
            id="comparison-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <HelpCircle className="w-5 h-5 text-brass shrink-0" />
            <span>{isEn ? 'Edition & Naming FAQ' : '版本差异常见问答'}</span>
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
        alternateHref={isZhRoute ? '/coda-vs-algo' : '/zh/coda-vs-algo'}
      />
    </div>
  );
}
