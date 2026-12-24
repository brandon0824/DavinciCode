'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/lib/useTheme';

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      onClick={toggleTheme}
      variant="outline"
      size="icon"
      className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0"
      title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
      aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
    >
      {theme === 'light' ? (
        <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
      ) : (
        <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
      )}
    </Button>
  );
}
