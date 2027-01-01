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
import { CORE_FAQ_ITEMS } from '@/lib/seo';
import { buildLocaleRouteMap, useLanguage } from '@/lib/i18n';

const HOME_ROUTE_MAP = buildLocaleRouteMap('');

const HIGHLIGHTS = [
  {
    icon: Users,
    title: '2–4 人实时在线联机',
    detail: '支持公开大厅自由入座或密码保护好友房，SSE 实时同步回合、战报与桌内聊天，手机电脑浏览器即开即玩。',
  },
  {
    icon: Layers,
    title: '完整 26 张牌与双百搭（-）',
    detail: '包含黑 0–11、白 0–11 及黑白百搭牌各 1 张；严格升序且同数字黑左白右，百搭牌支持自由插槽与对局调位。',
  },
  {
    icon: ShieldCheck,
    title: '开局私密整牌 + 纯净猜牌键盘',
    detail: '开局整牌阶段对手收不到你的手牌数据，杜绝靠确认快慢泄密；猜牌键盘绝不提供作弊提示，还原纯粹推理博弈。',
  },
  {
    icon: Sparkles,
    title: '全套图解规则、概率攻略与题库',
    detail: '内置 3 分钟规则速查、精确超几何起手概率表（28.9% / 22.2% / 72.0%）、版本对比与 5 道实战推理练习题。',
  },
];

export default function ZhHomeClient() {
  const { setLang } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = 'zh-CN';
  }, []);

  return (
    <div
      lang="zh-CN"
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 xl:gap-5 min-w-0">
            <Link href="/zh" className="flex items-center gap-2 sm:gap-2.5 min-w-0 lg:shrink-0">
              <BrandMark className="w-8 h-8 xl:w-9 xl:h-9 shrink-0" />
              <span className="font-display text-base sm:text-lg xl:text-xl font-bold tracking-tight text-foreground truncate lg:overflow-visible whitespace-nowrap">
                达芬奇密码
                <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                  Da Vinci Code
                </span>
              </span>
            </Link>
            <nav aria-label="中文主导航" className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
              <Link
                href="/zh/solo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-jade hover:bg-jade-soft/75 transition-colors whitespace-nowrap shrink-0"
              >
                AI 陪练
              </Link>
              <Link
                href="/zh/daily"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-brass hover:bg-brass-soft/65 transition-colors whitespace-nowrap shrink-0"
              >
                每日一题
              </Link>
              <Link
                href="/zh/rules"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                完整规则
              </Link>
              <Link
                href="/zh/strategy"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                进阶攻略
              </Link>
              <Link
                href="/zh/puzzles"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                推理题库
              </Link>
              <Link
                href="/zh/coda-vs-algo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                版本对比
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              onClick={() => setLang('zh')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground text-[13px] font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>进入对战大厅</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <LanguageToggleButton compact forcedLocale="zh" routeMap={HOME_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* Hero */}
        <article className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10 pb-8 border-b border-border/70">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-foreground leading-[1.15]">
              《达芬奇密码》免费在线多人桌游
            </h1>
            <p
              id="zh-home-summary"
              className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl"
            >
              经典黑白数字暗牌推理桌游（国际版名 <strong className="text-foreground">Da Vinci Code / Coda / Algo</strong>）免费网页版，无需下载客户端，打开手机或电脑浏览器即可与好友开启 2 至 4 人实时对局。完整收录 26 张牌（0–11 黑白数字牌与双百搭 -），手牌从左到右严格升序、同数字黑牌居白牌左侧。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/"
                onClick={() => setLang('zh')}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
              >
                <span>立即免费在线开局（中文大厅）</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/zh/solo"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-jade/45 bg-jade-soft/45 hover:bg-jade-soft text-foreground font-bold text-sm transition-colors"
              >
                <Bot className="w-4 h-4 text-jade" />
                <span>单人 AI 陪练（免登录）</span>
              </Link>
              <Link
                href="/zh/rules"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-jade" />
                <span>3 分钟看懂规则</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <InteractiveTileShowcase forcedLocale="zh" />
          </div>
        </article>

        {/* Core Product Highlights */}
        <section aria-labelledby="zh-highlights-heading" className="space-y-4">
          <h2
            id="zh-highlights-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            为什么在达芬奇密码在线版游玩？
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

        {/* Topic Hub Cards */}
        <section aria-labelledby="zh-guides-heading" className="space-y-4">
          <h2
            id="zh-guides-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            规则、攻略与实战推理专题
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/zh/rules"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <BookOpen className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">完整图解规则</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                26 张牌构成、2/3/4 人发牌对比、同号黑左白右排序、5 步回合流程与常见边界判例。
              </p>
            </Link>
            <Link
              href="/zh/strategy"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Compass className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">高胜率策略与概率</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                精确超几何起手百搭概率（28.9% / 22.2% / 72.0%）、摸牌选色、收手期望与推理术语表。
              </p>
            </Link>
            <Link
              href="/zh/puzzles"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Puzzle className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">5 道实战推理题</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                带 3D 牌面图解与严密逻辑证明：半格压缩、必中百搭识破、排除法与负信息反推。
              </p>
            </Link>
            <Link
              href="/zh/coda-vs-algo"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Scale className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">Coda / Algo 版本对比</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                详解《达芬奇密码》、Coda 与日本原版 Algo 渊源，以及 24 张与 26 张双百搭规则区别。
              </p>
            </Link>
          </div>
        </section>

        {/* Chinese FAQ */}
        <section aria-labelledby="zh-faq-heading" className="space-y-4">
          <h2
            id="zh-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            《达芬奇密码》常见问题解答（FAQ）
          </h2>
          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {CORE_FAQ_ITEMS.map((item, idx) => (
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

      <Footer forcedLocale="zh" currentGuideRoute="" />
    </div>
  );
}
