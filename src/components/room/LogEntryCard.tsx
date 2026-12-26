'use client';

import * as React from 'react';
import { CheckCircle2, XCircle, Trophy, Sparkles, Layers, Info, type LucideIcon } from 'lucide-react';
import { translateServerLog, useLanguage } from '@/lib/i18n';

type LogKind = 'hit' | 'miss' | 'victory' | 'joker' | 'draw' | 'system';

interface LogMeta {
  kind: LogKind;
  borderClass: string;
  bgClass: string;
  iconClass: string;
  Icon: LucideIcon;
}

function classifyLog(rawText: string): LogMeta {
  if (
    rawText.includes('胜利') ||
    rawText.includes('获胜') ||
    rawText.includes('结算') ||
    rawText.includes('击败了所有对手') ||
    rawText.includes('wins the match') ||
    rawText.includes('winning the match') ||
    rawText.includes('승리') ||
    rawText.includes('勝利')
  ) {
    return {
      kind: 'victory',
      borderClass: 'border-l-brass',
      bgClass: 'bg-brass-soft/45',
      iconClass: 'text-brass',
      Icon: Trophy,
    };
  }
  if (
    rawText.includes('猜对') ||
    rawText.includes('猜中') ||
    rawText.includes('correctly') ||
    rawText.includes('맞혔습니다') ||
    rawText.includes('的中')
  ) {
    return {
      kind: 'hit',
      borderClass: 'border-l-jade',
      bgClass: 'bg-jade-soft/50',
      iconClass: 'text-jade',
      Icon: CheckCircle2,
    };
  }
  if (
    rawText.includes('猜错') ||
    rawText.includes('必须公开') ||
    rawText.includes('认输') ||
    rawText.includes('出局') ||
    rawText.includes('missed') ||
    rawText.includes('surrendered') ||
    rawText.includes('must reveal') ||
    rawText.includes('틀렸습니다') ||
    rawText.includes('기권') ||
    rawText.includes('外れました') ||
    rawText.includes('降参')
  ) {
    return {
      kind: 'miss',
      borderClass: 'border-l-destructive',
      bgClass: 'bg-destructive/10',
      iconClass: 'text-destructive',
      Icon: XCircle,
    };
  }
  if (
    rawText.includes('百搭') ||
    rawText.includes('任意') ||
    rawText.includes('【-】') ||
    rawText.includes('[-]') ||
    rawText.includes('Wildcard') ||
    rawText.includes('조커') ||
    rawText.includes('ジョーカー')
  ) {
    return {
      kind: 'joker',
      borderClass: 'border-l-brass',
      bgClass: 'bg-brass-soft/35',
      iconClass: 'text-brass',
      Icon: Sparkles,
    };
  }
  if (
    rawText.includes('摸了') ||
    rawText.includes('drew a') ||
    rawText.includes('뽑았습니다') ||
    rawText.includes('引きました')
  ) {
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
  /(Wildcard \[-\]|조커 \[-\]|ジョーカー\[-\]|ジョーカー【-】|【-】|\[-\]|任意百搭牌|百搭牌|黑色牌|白色牌|黑色|白色|Black tile|White tile|Black|White|검은색 타일|흰색 타일|黒カード|白カード|黑\s*(?:1[01]|[0-9]|-)|白\s*(?:1[01]|[0-9]|-)|\[(?:1[01]|[0-9])\])/g;

function renderHighlightedText(text: string): React.ReactNode[] {
  const parts = text.split(TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;

    if (
      part === '【-】' ||
      part === '[-]' ||
      part === '任意百搭牌' ||
      part === '百搭牌' ||
      part === 'Wildcard [-]' ||
      part === '조커 [-]' ||
      part === 'ジョーカー[-]' ||
      part === 'ジョーカー【-】'
    ) {
      return (
        <span
          key={idx}
          className="inline-flex items-center px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-brass-soft text-brass border border-brass/35 align-baseline leading-snug"
        >
          {part}
        </span>
      );
    }

    if (
      part === '黑色牌' ||
      part === '黑色' ||
      part === 'Black tile' ||
      part === 'Black' ||
      part === '검은색 타일' ||
      part === '黒カード' ||
      /^黑\s*(?:1[01]|[0-9]|-)$/.test(part)
    ) {
      return (
        <span
          key={idx}
          className="inline-flex items-center gap-0.5 px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-[#1c252f] text-[#f4f4ee] border border-[#445464]/70 align-baseline leading-snug tabular-nums"
        >
          <span aria-hidden="true" className="text-[9px] opacity-80">◆</span>
          <span>{part.startsWith('黑') ? part.replace(/\s+/g, '') : part}</span>
        </span>
      );
    }

    if (
      part === '白色牌' ||
      part === '白色' ||
      part === 'White tile' ||
      part === 'White' ||
      part === '흰색 타일' ||
      part === '白カード' ||
      /^白\s*(?:1[01]|[0-9]|-)$/.test(part)
    ) {
      return (
        <span
          key={idx}
          className="inline-flex items-center gap-0.5 px-1.5 py-px mx-0.5 rounded-md text-[12px] font-display font-bold bg-[#f6f4ed] text-[#17212b] border border-[#bfb8a8] align-baseline leading-snug tabular-nums"
        >
          <span aria-hidden="true" className="text-[9px] opacity-75">◇</span>
          <span>{part.startsWith('白') ? part.replace(/\s+/g, '') : part}</span>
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
 * Structured micro-card for rendering game chronicle entries with color + icon dual coding,
 * 4-language live log translation, and inline highlighted tile tokens.
 */
export function LogEntryCard({ log }: LogEntryCardProps) {
  const { lang } = useLanguage();
  const displayLog = translateServerLog(log, lang);
  const { borderClass, bgClass, iconClass, Icon } = classifyLog(log);

  return (
    <div
      className={`flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground/90 border-l-[3px] ${borderClass} ${bgClass} px-3 py-2 rounded-r-xl tabular-nums`}
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconClass}`} strokeWidth={2.2} />
      <p className="min-w-0 break-words flex-1">{renderHighlightedText(displayLog)}</p>
    </div>
  );
}
