'use client';

import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';
import { playTileTap } from '@/lib/soundEffects';

interface LanguageToggleButtonProps {
  compact?: boolean;
  className?: string;
}

export function LanguageToggleButton({
  compact = false,
  className = '',
}: LanguageToggleButtonProps) {
  const { isEn, toggleLang } = useLanguage();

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
