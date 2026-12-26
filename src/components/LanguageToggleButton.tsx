'use client';

import Link from 'next/link';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type Locale, useLanguage } from '@/lib/i18n';
import { playTileTap } from '@/lib/soundEffects';

interface LanguageToggleButtonProps {
  compact?: boolean;
  className?: string;
  forcedLocale?: Locale;
  switchHref?: string;
}

export function LanguageToggleButton({
  compact = false,
  className = '',
  forcedLocale,
  switchHref,
}: LanguageToggleButtonProps) {
  const { isEn: contextIsEn, toggleLang, setLang } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;

  if (switchHref) {
    const targetLocale: Locale = isEn ? 'zh' : 'en';
    return (
      <Link
        href={switchHref}
        hrefLang={targetLocale === 'zh' ? 'zh-Hans' : 'en'}
        onClick={() => {
          playTileTap();
          setLang(targetLocale);
        }}
        className={`inline-flex items-center justify-center h-9 ${compact ? 'px-2 text-xs' : 'px-2.5 text-[12.5px]'} rounded-xl border border-input bg-background hover:bg-accent hover:text-accent-foreground font-display font-bold shrink-0 gap-1 transition-colors ${className}`}
        title={isEn ? '切换为中文' : 'Switch to English'}
        aria-label={isEn ? '切换为中文' : 'Switch to English'}
      >
        <Globe className="w-3.5 h-3.5 text-jade shrink-0" strokeWidth={2.1} />
        <span>{isEn ? '中文' : 'EN'}</span>
      </Link>
    );
  }

  return (
    <Button
      type="button"
      onClick={() => {
        playTileTap();
        toggleLang();
      }}
      variant="outline"
      size="sm"
      className={`h-9 ${compact ? 'px-2 text-xs' : 'px-2.5 text-[12.5px]'} rounded-xl font-display font-bold shrink-0 gap-1 ${className}`}
      title={isEn ? '切换为中文' : 'Switch to English'}
      aria-label={isEn ? '切换为中文' : 'Switch to English'}
    >
      <Globe className="w-3.5 h-3.5 text-jade shrink-0" strokeWidth={2.1} />
      <span>{isEn ? '中文' : 'EN'}</span>
    </Button>
  );
}
