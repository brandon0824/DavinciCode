'use client';

import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';

interface FooterProps {
  initialCount?: number;
}

export default function Footer({ initialCount }: FooterProps) {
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
    <footer className="w-full py-4 text-center text-[13px] text-muted-foreground font-medium border-t border-border/70 mt-auto bg-surface/75 backdrop-blur-md shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2 text-foreground/85">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="tabular-nums">
            当前在线玩家：<strong className="text-jade font-bold tabular-nums">{onlineCount}</strong> 人
          </span>
        </div>
        <span className="text-muted-foreground/85">达芬奇密码 (DaVinci Code) 在线桌游</span>
      </div>
    </footer>
  );
}
