'use client';

import * as React from 'react';
import { CheckCircle2, XCircle, Trophy, Sparkles, Layers, Info, type LucideIcon } from 'lucide-react';

type LogKind = 'hit' | 'miss' | 'victory' | 'joker' | 'draw' | 'system';

interface LogMeta {
  kind: LogKind;
  borderClass: string;
  bgClass: string;
  iconClass: string;
  Icon: LucideIcon;
}

function classifyLog(text: string): LogMeta {
  if (
    text.includes('胜利') ||
    text.includes('获胜') ||
    text.includes('结算') ||
    text.includes('击败了所有对手')
  ) {
    return {
      kind: 'victory',
      borderClass: 'border-l-brass',
      bgClass: 'bg-brass-soft/45',
      iconClass: 'text-brass',
      Icon: Trophy,
    };
  }
  if (text.includes('猜对') || text.includes('猜中')) {
    return {
      kind: 'hit',
      borderClass: 'border-l-jade',
      bgClass: 'bg-jade-soft/50',
      iconClass: 'text-jade',
      Icon: CheckCircle2,
    };
  }
  if (
    text.includes('猜错') ||
    text.includes('必须公开') ||
    text.includes('认输') ||
    text.includes('出局')
  ) {
    return {
      kind: 'miss',
      borderClass: 'border-l-destructive',
      bgClass: 'bg-destructive/10',
      iconClass: 'text-destructive',
      Icon: XCircle,
    };
  }
  if (text.includes('百搭') || text.includes('任意') || text.includes('【-】') || text.includes('[-]')) {
    return {
      kind: 'joker',
      borderClass: 'border-l-brass',
      bgClass: 'bg-brass-soft/35',
      iconClass: 'text-brass',
      Icon: Sparkles,
    };
  }
  if (text.includes('摸了')) {
    return {
      kind: 'draw',
      borderClass: 'border-l-muted-foreground/50',
      bgClass: 'bg-surface-subtle/75',
      iconClass: 'text-muted-foreground',
      Icon: Layers,
    };
  }
  return {
    kind: 'system',
    borderClass: 'border-l-border',
    bgClass: 'bg-surface-subtle/60',
    iconClass: 'text-muted-foreground',
    Icon: Info,
  };
}

const TOKEN_REGEX =
  /(【-】|\[-\]|任意百搭牌|百搭牌|黑色牌|白色牌|黑色|白色|黑\s*(?:1[01]|[0-9]|-)|白\s*(?:1[01]|[0-9]|-)|\[(?:1[01]|[0-9])\])/g;

function renderHighlightedText(text: string): React.ReactNode[] {
  const parts = text.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;

    if (part === '【-】' || part === '[-]' || part === '任意百搭牌' || part === '百搭牌') {
      return (
        <span
          key={idx}
          className="inline-flex items-center px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-brass-soft text-brass border border-brass/35 align-baseline leading-snug"
        >
          {part}
        </span>
      );
    }

    if (part === '黑色牌' || part === '黑色' || /^黑\s*(?:1[01]|[0-9]|-)$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-flex items-center gap-0.5 px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-[#1c252f] text-[#f4f4ee] border border-[#445464]/70 align-baseline leading-snug tabular-nums"
        >
          <span aria-hidden="true" className="text-[9px] opacity-80">◆</span>
          <span>{part.replace(/\s+/g, '')}</span>
        </span>
      );
    }

    if (part === '白色牌' || part === '白色' || /^白\s*(?:1[01]|[0-9]|-)$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-flex items-center gap-0.5 px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-[#f6f4ed] text-[#17212b] border border-[#bfb8a8] align-baseline leading-snug tabular-nums"
        >
          <span aria-hidden="true" className="text-[9px] opacity-75">◇</span>
          <span>{part.replace(/\s+/g, '')}</span>
        </span>
      );
    }

    if (/^\[(?:1[01]|[0-9])\]$/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-flex items-center px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-surface text-foreground border border-border align-baseline leading-snug tabular-nums"
        >
          {part}
        </span>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export interface LogEntryCardProps {
  log: string;
}

/**
 * Structured micro-card for rendering game chronicle entries with color + icon dual coding
 * and inline highlighted tile tokens.
 */
export function LogEntryCard({ log }: LogEntryCardProps) {
  const { borderClass, bgClass, iconClass, Icon } = classifyLog(log);

  return (
    <div
      className={`flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground/90 border-l-[3px] ${borderClass} ${bgClass} px-3 py-2 rounded-r-xl tabular-nums`}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconClass}`} strokeWidth={2.2} />
      <p className="min-w-0 break-words flex-1">{renderHighlightedText(log)}</p>
    </div>
  );
}
