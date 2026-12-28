'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { SITE_CONTACT_EMAIL } from '@/lib/seo';
import {
  getLocalizedGuidePath,
  LOCALE_HREFLANG,
  LOCALE_LABELS,
  pickLocale,
  SUPPORTED_LOCALES,
  type GuideRoutePath,
  type Locale,
  useLanguage,
} from '@/lib/i18n';

interface FooterProps {
  initialCount?: number;
  compact?: boolean;
  forcedLocale?: Locale;
  /** Optional current guide route so language hub links jump to the matching localized guide page. */
  currentGuideRoute?: GuideRoutePath;
  /** Legacy prop preserved for compatibility. */
  alternateHref?: string;
}

export default function Footer({
  initialCount,
  compact = false,
  forcedLocale,
  currentGuideRoute = '',
}: FooterProps) {
  const { lang: contextLang, setLang } = useLanguage();
  const activeLocale: Locale = forcedLocale ?? contextLang;
  const [onlineCount, setOnlineCount] = useState<number | null>(
    typeof initialCount === 'number' ? initialCount : null
  );
  const [canViewLeaderboard, setCanViewLeaderboard] = useState(false);
  const [canViewOnlineCount, setCanViewOnlineCount] = useState(false);

  useEffect(() => {
    try {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        const isGuestUser = Boolean(parsed?.isGuest || parsed?.role === 'guest');
        const isAdminUser = Boolean(
          parsed?.role === 'admin' || parsed?.username === 'admin'
        );
        setCanViewLeaderboard(Boolean(parsed?.username && !isGuestUser));
        setCanViewOnlineCount(isAdminUser);
      } else {
        setCanViewLeaderboard(false);
        setCanViewOnlineCount(false);
      }
    } catch {
      setCanViewLeaderboard(false);
      setCanViewOnlineCount(false);
    }
  }, []);

  const fetchOnlineCount = async () => {
    try {
      let usernameQuery = '';
      let isAdminLocal = false;
      if (typeof window !== 'undefined') {
        const savedUserStr = sessionStorage.getItem('davinci_user');
        if (savedUserStr) {
          try {
            const parsed = JSON.parse(savedUserStr);
            const isGuestUser = Boolean(parsed?.isGuest || parsed?.role === 'guest');
            isAdminLocal = Boolean(
              parsed?.role === 'admin' || parsed?.username === 'admin'
            );
            setCanViewLeaderboard(Boolean(parsed?.username && !isGuestUser));
            setCanViewOnlineCount(isAdminLocal);
            if (parsed?.username) {
              usernameQuery = `?username=${encodeURIComponent(parsed.username)}`;
            }
          } catch {
            setCanViewLeaderboard(false);
            setCanViewOnlineCount(false);
          }
        } else {
          setCanViewLeaderboard(false);
          setCanViewOnlineCount(false);
        }
      }

      const res = await fetch(`/api/online-count${usernameQuery}`);
      if (res.ok) {
        const data = await res.json();
        if (isAdminLocal && typeof data.onlineCount === 'number') {
          setOnlineCount(data.onlineCount);
        } else {
          setOnlineCount(null);
        }
      }
    } catch {
      // silent fallback
    }
  };

  useEffect(() => {
    fetchOnlineCount();
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      if (!document.hidden && !interval) interval = setInterval(fetchOnlineCount, 4000);
    };
    const stop = () => {
      if (interval) {
        clearInterval(interval);
        interval = undefined;
      }
    };
    const onVisibility = () => (document.hidden ? stop() : (fetchOnlineCount(), start()));
    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const labels = pickLocale(activeLocale, {
    en: {
      navAria: 'Guide & language navigation',
      legalAria: 'Support and legal navigation',
      solo: 'Solo vs AI',
      daily: 'Daily Puzzle',
      rules: 'Rules & FAQ',
      strategy: 'Strategy Guide',
      puzzles: 'Puzzles',
      compare: 'Coda vs Algo',
      stats: 'Leaderboard',
      brand: 'Da Vinci Code',
      copyrightLine: '© 2026 Da Vinci Code Online',
      support: 'Support',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      copyright: 'Copyright',
    },
    zh: {
      navAria: '指南与语言导航',
      legalAria: '支持与条款导航',
      solo: 'AI 陪练',
      daily: '每日一题',
      rules: '规则与 FAQ',
      strategy: '策略攻略',
      puzzles: '推理题库',
      compare: '版本对比',
      stats: '全服胜率榜',
      brand: '达芬奇密码',
      copyrightLine: '© 2026 达芬奇密码在线版 · Da Vinci Code Online',
      support: '帮助与支持',
      privacy: '隐私政策',
      terms: '使用条款',
      copyright: '版权声明',
    },
    ko: {
      navAria: '가이드 및 언어 탐색',
      legalAria: '지원 및 법적 고지',
      solo: 'AI 대전',
      daily: '데일리 퍼즐',
      rules: '규칙 & FAQ',
      strategy: '전략 & 확률',
      puzzles: '추리 퍼즐',
      compare: '버전 비교',
      stats: '랭킹 & 전적',
      brand: '다빈치 코드',
      copyrightLine: '© 2026 다빈치 코드 온라인 · Da Vinci Code Online',
      support: '지원',
      privacy: '개인정보 처리방침',
      terms: '이용약관',
      copyright: '저작권 안내',
    },
    ja: {
      navAria: 'ガイド・言語ナビゲーション',
      legalAria: 'サポート・規約ナビゲーション',
      solo: 'AI対戦',
      daily: 'デイリー',
      rules: 'ルール & FAQ',
      strategy: '攻略 & 確率',
      puzzles: '推理パズル',
      compare: 'バージョン比較',
      stats: 'ランキング',
      brand: 'アルゴ',
      copyrightLine: '© 2026 アルゴ オンライン · Da Vinci Code Online',
      support: 'サポート',
      privacy: 'プライバシーポリシー',
      terms: '利用規約',
      copyright: '著作権について',
    },
  });

  const alternateLocales = SUPPORTED_LOCALES.filter((loc) => loc !== activeLocale);
  const homeHref = getLocalizedGuidePath('', activeLocale);

  return (
    <footer
      className={`w-full ${
        compact ? 'py-4 sm:py-5' : 'py-6 sm:py-8'
      } text-[13px] text-muted-foreground font-medium border-t border-border/75 mt-auto bg-surface/85 backdrop-blur-md shrink-0`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Upper Tier: Brand Wordmark + Live Online Indicator + Contact Email */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
            compact ? 'pb-3' : 'pb-4'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 min-w-0">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2 text-foreground hover:opacity-90 transition-opacity shrink-0"
            >
              <BrandMark className="w-6 h-6 shrink-0" />
              <span className="font-display text-lg font-bold tracking-tight leading-none">
                {labels.brand}
                <span className="text-jade">.</span>
              </span>
            </Link>

            {canViewOnlineCount && onlineCount !== null && (
              <>
                <span aria-hidden="true" className="text-border/80 hidden sm:inline">
                  |
                </span>

                <div className="inline-flex items-center gap-1.5 text-xs text-foreground/80 shrink-0">
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-jade shadow-[0_0_0_3px_hsl(var(--jade)/0.18)] shrink-0"
                  />
                  <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {activeLocale === 'en' && (
                      <>
                        Online: <strong className="text-jade font-bold tabular-nums">{onlineCount}</strong>
                      </>
                    )}
                    {activeLocale === 'zh' && (
                      <>
                        当前在线：<strong className="text-jade font-bold tabular-nums">{onlineCount}</strong> 人
                      </>
                    )}
                    {activeLocale === 'ko' && (
                      <>
                        현재 접속: <strong className="text-jade font-bold tabular-nums">{onlineCount}</strong>명
                      </>
                    )}
                    {activeLocale === 'ja' && (
                      <>
                        オンライン：<strong className="text-jade font-bold tabular-nums">{onlineCount}</strong>人
                      </>
                    )}
                  </span>
                </div>
              </>
            )}
          </div>

          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="text-[13px] sm:text-sm font-medium text-foreground/85 hover:text-jade transition-colors tracking-[-0.01em] w-fit break-all"
          >
            {SITE_CONTACT_EMAIL}
          </a>
        </div>

        {/* Guide & Language Links */}
        <nav
          aria-label={labels.navAria}
          className={`flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs ${
            compact ? 'pb-3' : 'pb-4'
          }`}
        >
          <Link
            href={getLocalizedGuidePath('/solo', activeLocale)}
            className="text-jade hover:underline underline-offset-4 transition-colors font-semibold"
          >
            {labels.solo}
          </Link>
          <Link
            href={getLocalizedGuidePath('/daily', activeLocale)}
            className="text-brass hover:underline underline-offset-4 transition-colors font-semibold"
          >
            {labels.daily}
          </Link>
          <Link
            href={getLocalizedGuidePath('/rules', activeLocale)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {labels.rules}
          </Link>
          <Link
            href={getLocalizedGuidePath('/strategy', activeLocale)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {labels.strategy}
          </Link>
          <Link
            href={getLocalizedGuidePath('/puzzles', activeLocale)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {labels.puzzles}
          </Link>
          <Link
            href={getLocalizedGuidePath('/coda-vs-algo', activeLocale)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {labels.compare}
          </Link>
          {canViewLeaderboard && (
            <Link
              href="/stats"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {labels.stats}
            </Link>
          )}
          <span aria-hidden="true" className="text-border/80">
            ·
          </span>
          {alternateLocales.map((loc) => (
            <Link
              key={loc}
              href={getLocalizedGuidePath(currentGuideRoute, loc)}
              hrefLang={LOCALE_HREFLANG[loc]}
              onClick={() => setLang(loc)}
              className="text-jade hover:underline underline-offset-4 transition-colors font-semibold"
            >
              {LOCALE_LABELS[loc].short}
            </Link>
          ))}
        </nav>

        {/* Lower Tier (Hairline-separated): Copyright + Support / Privacy / Terms / Copyright */}
        <div
          className={`border-t border-border/70 ${
            compact ? 'pt-3' : 'pt-4'
          } flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs`}
        >
          <p className="text-muted-foreground">{labels.copyrightLine}</p>
          <nav
            aria-label={labels.legalAria}
            className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5"
          >
            <Link
              href="/support"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {labels.support}
            </Link>
            <Link
              href="/privacy"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {labels.privacy}
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {labels.terms}
            </Link>
            <Link
              href="/copyright"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {labels.copyright}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
