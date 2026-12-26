'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  LOCALE_HREFLANG,
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  type Locale,
  useLanguage,
} from '@/lib/i18n';
import { playTileTap } from '@/lib/soundEffects';

interface LanguageToggleButtonProps {
  compact?: boolean;
  className?: string;
  forcedLocale?: Locale;
  /** Canonical hrefs for static multi-language content pages (e.g. /rules, /zh/rules, /ko/rules, /ja/rules). */
  routeMap?: Partial<Record<Locale, string>>;
  /** Legacy 2-way switch href fallback (mapped to the alternate EN/ZH route). */
  switchHref?: string;
}

export function LanguageToggleButton({
  compact = false,
  className = '',
  forcedLocale,
  routeMap,
  switchHref,
}: LanguageToggleButtonProps) {
  const { lang: contextLang, setLang } = useLanguage();
  const activeLocale: Locale = forcedLocale ?? contextLang;
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const resolvedRouteMap = React.useMemo<Partial<Record<Locale, string>> | undefined>(() => {
    if (routeMap) return routeMap;
    if (switchHref) {
      const target: Locale = activeLocale === 'en' ? 'zh' : 'en';
      return { [target]: switchHref };
    }
    return undefined;
  }, [routeMap, switchHref, activeLocale]);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeMeta = LOCALE_LABELS[activeLocale];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <Button
        type="button"
        onClick={() => {
          playTileTap();
          setOpen((prev) => !prev);
        }}
        variant="outline"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Language: ${activeMeta.native}`}
        title={`Language: ${activeMeta.native}`}
        className={`h-9 ${compact ? 'px-2 text-xs' : 'px-2.5 text-[12.5px]'} rounded-xl font-display font-bold shrink-0 gap-1 ${className}`}
      >
        <Globe className="w-3.5 h-3.5 text-jade shrink-0" strokeWidth={2.1} />
        <span className="max-w-[52px] truncate">{activeMeta.short}</span>
        <ChevronDown
          className={`w-3 h-3 text-muted-foreground shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </Button>

      {open && (
        <div
          role="menu"
          aria-label="Select language"
          className="absolute right-0 mt-1.5 w-36 rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-xl p-1 z-50"
        >
          {SUPPORTED_LOCALES.map((loc) => {
            const meta = LOCALE_LABELS[loc];
            const isSelected = loc === activeLocale;
            const href = resolvedRouteMap?.[loc];
            const itemClass = `w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
              isSelected
                ? 'bg-jade-soft text-jade'
                : 'text-foreground hover:bg-surface-subtle'
            }`;

            if (href && !isSelected) {
              return (
                <Link
                  key={loc}
                  role="menuitem"
                  href={href}
                  hrefLang={LOCALE_HREFLANG[loc]}
                  onClick={() => {
                    playTileTap();
                    setLang(loc);
                    setOpen(false);
                  }}
                  className={itemClass}
                >
                  <span>{meta.native}</span>
                </Link>
              );
            }

            return (
              <button
                key={loc}
                type="button"
                role="menuitem"
                onClick={() => {
                  playTileTap();
                  setLang(loc);
                  setOpen(false);
                }}
                className={itemClass}
              >
                <span>{meta.native}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
