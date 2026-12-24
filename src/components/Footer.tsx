'use client';

import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';

interface FooterProps {
  initialCount?: number;
  compact?: boolean;
}

export default function Footer({ initialCount, compact = false }: FooterProps) {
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
    const start = () => { if (!document.hidden && !interval) interval = setInterval(fetchOnlineCount, 4000); };
    const stop = () => { if (interval) { clearInterval(interval); interval = undefined; } };
    const onVisibility = () => document.hidden ? stop() : (fetchOnlineCount(), start());
    document.addEventListener('visibilitychange', onVisibility);
    start();
    return () => { stop(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  return (
    <footer
      className={`w-full ${
        compact ? 'py-2.5' : 'py-3.5'
      } text-[13px] text-muted-foreground font-medium border-t border-border/75 mt-auto bg-surface/80 backdrop-blur-md shrink-0`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-foreground/85">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-jade shadow-[0_0_0_3px_hsl(var(--jade)/0.18)] shrink-0"
          />
          <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            当前在线：<strong className="text-jade font-bold tabular-nums">{onlineCount}</strong> 人
          </span>
        </div>
        <span className="font-display tracking-wide text-muted-foreground">
          达芬奇密码 · Da Vinci Code
        </span>
      </div>
    </footer>
  );
}
