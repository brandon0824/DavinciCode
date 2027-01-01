'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import Footer from '@/components/Footer';
import {
  getLocalizedGuidePath,
  LOCALE_HTML_LANG,
  pickLocale,
  useLanguage,
} from '@/lib/i18n';

export type LegalPageKey = 'support' | 'privacy' | 'terms' | 'copyright';

interface LegalPageShellProps {
  activePage: LegalPageKey;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  activePage,
  maxWidthClass = 'max-w-3xl',
  children,
}: LegalPageShellProps) {
  const { lang } = useLanguage();
  const htmlLang = LOCALE_HTML_LANG[lang];

  useEffect(() => {
    document.documentElement.lang = htmlLang;
  }, [htmlLang]);

  const nav = pickLocale(lang, {
    en: {
      brand: 'Da Vinci Code',
      backHome: 'Home',
      support: 'Support',
      privacy: 'Privacy',
      terms: 'Terms',
      copyright: 'Copyright',
      navAria: 'Support and legal pages',
    },
    zh: {
      brand: '达芬奇密码',
      backHome: '返回首页',
      support: '帮助支持',
      privacy: '隐私政策',
      terms: '使用条款',
      copyright: '版权声明',
      navAria: '支持与法务导航',
    },
    ko: {
      brand: '다빈치 코드',
      backHome: '홈으로',
      support: '지원',
      privacy: '개인정보',
      terms: '이용약관',
      copyright: '저작권',
      navAria: '지원 및 법적 페이지',
    },
    ja: {
      brand: 'アルゴ',
      backHome: 'ホーム',
      support: 'サポート',
      privacy: 'プライバシー',
      terms: '利用規約',
      copyright: '著作権',
      navAria: 'サポート・規約ページ',
    },
  });

  const homeHref = getLocalizedGuidePath('', lang);

  const items: Array<{ key: LegalPageKey; href: string; label: string }> = [
    { key: 'support', href: '/support', label: nav.support },
    { key: 'privacy', href: '/privacy', label: nav.privacy },
    { key: 'terms', href: '/terms', label: nav.terms },
    { key: 'copyright', href: '/copyright', label: nav.copyright },
  ];

  return (
    <div
      lang={htmlLang}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-2 min-w-0 hover:opacity-90 transition-opacity"
            >
              <BrandMark className="w-8 h-8 shrink-0" />
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                {nav.brand}
                <span className="text-jade">.</span>
              </span>
            </Link>
            <nav
              aria-label={nav.navAria}
              className="hidden md:flex items-center gap-1 text-[13px] font-semibold shrink-0"
            >
              {items.map((item) => {
                const isActive = item.key === activePage;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-jade-soft text-jade'
                        : 'text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{nav.backHome}</span>
            </Link>
            <LanguageToggleButton compact />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className={`flex-1 w-full ${maxWidthClass} mx-auto px-4 sm:px-6 py-8 sm:py-12`}
      >
        {children}
      </main>

      <Footer compact />
    </div>
  );
}
