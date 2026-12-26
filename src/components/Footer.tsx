'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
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
  const [onlineCount, setOnlineCount] = useState<number>(initialCount ?? 0);

  const fetchOnlineCount = async () => {
    try {
      let usernameQuery = '';
      if (typeof window !== 'undefined') {
        const savedUserStr = sessionStorage.getItem('davinci_user');
        if (savedUserStr) {
          try {
            const parsed = JSON.parse(savedUserStr);
            if (parsed?.username) {
              usernameQuery = `?username=${encodeURIComponent(parsed.username)}`;
            }
          } catch (e) {}
        }
      }

      const res = await fetch(`/api/online-count${usernameQuery}`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.onlineCount === 'number') {
          setOnlineCount(data.onlineCount);
        }
      }
    } catch (e) {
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
      navAria: 'Footer navigation',
      rules: 'Rules & FAQ',
      strategy: 'Strategy Guide',
      puzzles: 'Puzzles',
      compare: 'Coda vs Algo',
      stats: 'Leaderboard',
      brand: 'Da Vinci Code Online',
    },
    zh: {
      navAria: '页脚导航',
      rules: '规则与 FAQ',
      strategy: '策略攻略',
      puzzles: '推理题库',
      compare: '版本对比',
      stats: '全服胜率榜',
      brand: '达芬奇密码 · Da Vinci Code',
    },
    ko: {
      navAria: '하단 내비게이션',
      rules: '규칙 & FAQ',
      strategy: '전략 & 확률',
      puzzles: '추리 퍼즐',
      compare: '버전 비교',
      stats: '랭킹 & 전적',
      brand: '다빈치 코드 온라인',
    },
    ja: {
      navAria: 'フッターナビゲーション',
      rules: 'ルール & FAQ',
      strategy: '攻略 & 確率',
      puzzles: '推理パズル',
      compare: 'バージョン比較',
      stats: 'ランキング',
      brand: 'アルゴ / ダ・ヴィンチ・コード',
    },
  });

  const alternateLocales = SUPPORTED_LOCALES.filter((loc) => loc !== activeLocale);

  return (
    <footer
      className={`w-full ${
        compact ? 'py-2.5' : 'py-3.5'
      } text-[13px] text-muted-foreground font-medium border-t border-border/75 mt-auto bg-surface/80 backdrop-blur-md shrink-0`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-foreground/85 shrink-0">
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
        <nav
          aria-label={labels.navAria}
          className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1"
        >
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
          <Link
            href="/stats"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            {labels.stats}
          </Link>
          <span aria-hidden="true" className="text-border/80 hidden sm:inline">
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
          <span className="font-display tracking-wide text-muted-foreground hidden md:inline">
            {labels.brand}
          </span>
        </nav>
      </div>
    </footer>
  );
}
