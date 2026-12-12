'use client';

import * as React from 'react';
import { getCardDisplayValue } from '@/lib/gameLogic';

export interface GameTileProps {
  color: 'black' | 'white';
  value?: number | null;
  revealed?: boolean;
  isOwn?: boolean;
  isNew?: boolean;
  isGuessable?: boolean;
  isTargeted?: boolean;
  slotNumber?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  ariaLabel?: string;
  onClick?: () => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  onRepositionJoker?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GameTileProps['size']>, { tile: string; num: string; bar: string; emblem: string }> = {
  xs: {
    tile: 'w-8 h-11 rounded-md',
    num: 'text-sm',
    bar: 'w-3.5 h-[2px] mt-1',
    emblem: 'w-3 h-3',
  },
  sm: {
    tile: 'w-11 h-[3.6rem] rounded-lg',
    num: 'text-lg',
    bar: 'w-5 h-[2.5px] mt-1',
    emblem: 'w-4 h-4',
  },
  md: {
    tile: 'w-[3.35rem] h-[4.65rem] sm:w-[3.85rem] sm:h-[5.4rem] rounded-xl',
    num: 'text-[1.45rem] sm:text-[1.75rem]',
    bar: 'w-6 sm:w-7 h-[3px] mt-1.5 sm:mt-2',
    emblem: 'w-5 h-5 sm:w-6 sm:h-6',
  },
  lg: {
    tile: 'w-[3.75rem] h-[5.25rem] sm:w-[4.25rem] sm:h-[6rem] rounded-xl',
    num: 'text-[1.7rem] sm:text-[2rem]',
    bar: 'w-7 sm:w-8 h-[3.5px] mt-2',
    emblem: 'w-6 h-6',
  },
};

/**
 * Tactile 3D standing Da Vinci Code tile.
 * Faithfully conveys obsidian/porcelain material, 6/9 bottom orientation bar,
 * laid-down revealed own tiles, and jade guessable targets.
 */
export function GameTile({
  color,
  value,
  revealed = false,
  isOwn = false,
  isNew = false,
  isGuessable = false,
  isTargeted = false,
  slotNumber,
  size = 'md',
  ariaLabel,
  onClick,
  onKeyDown,
  onRepositionJoker,
  className = '',
}: GameTileProps) {
  const styles = SIZE_CLASSES[size];
  const isFaceVisible = isOwn || revealed;
  const isJoker = value === -1;
  const displayValue = typeof value === 'number' ? getCardDisplayValue(value) : '';

  const surfaceClass = isFaceVisible
    ? color === 'black'
      ? 'davinci-tile-black'
      : 'davinci-tile-white'
    : color === 'black'
      ? 'davinci-tile-hidden-black'
      : 'davinci-tile-hidden-white';

  const barClass = isJoker
    ? 'davinci-tile-bar-joker'
    : color === 'black'
      ? 'davinci-tile-bar-black'
      : 'davinci-tile-bar-white';

  const stateClasses = [
    isOwn && revealed ? 'davinci-tile-revealed-own' : '',
    isNew ? 'davinci-tile-new -translate-y-1.5' : '',
    isGuessable ? 'davinci-tile-guessable cursor-pointer' : 'cursor-default',
    isTargeted ? 'ring-2 ring-jade ring-offset-2 ring-offset-surface scale-105' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col items-center shrink-0">
      <div
        role={isGuessable ? 'button' : undefined}
        tabIndex={isGuessable ? 0 : undefined}
        aria-label={ariaLabel}
        onClick={isGuessable ? onClick : undefined}
        onKeyDown={isGuessable ? onKeyDown : undefined}
        className={`davinci-tile flex flex-col items-center justify-center font-bold ${styles.tile} ${surfaceClass} ${stateClasses} ${className}`}
      >
        {/* Top indicator: Newly drawn or Wildcard */}
        {isOwn && isNew && (
          <span className="absolute -top-2.5 inset-x-auto bg-jade text-jade-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
            新摸
          </span>
        )}
        {isOwn && isJoker && !isNew && !revealed && (
          <span className="absolute -top-2.5 inset-x-auto bg-brass text-brass-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
            百搭
          </span>
        )}

        {/* Tile Face or Engraved Back */}
        {isFaceVisible ? (
          <>
            <span
              className={`${styles.num} font-bold leading-none tracking-tight ${
                isJoker
                  ? color === 'black'
                    ? 'text-[#f2c86b]'
                    : 'text-[#b57a17]'
                  : ''
              }`}
            >
              {displayValue}
            </span>
            <span aria-hidden="true" className={`${styles.bar} rounded-full ${barClass}`} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center">
            {/* Subtle engraved Da Vinci diamond emblem instead of generic question mark */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={`${styles.emblem} ${
                isGuessable
                  ? 'text-jade'
                  : color === 'black'
                    ? 'text-slate-400/55'
                    : 'text-slate-500/50'
              }`}
            >
              <rect
                x="12"
                y="3.5"
                width="12"
                height="12"
                rx="2"
                transform="rotate(45 12 3.5)"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" />
            </svg>
            {isGuessable && size !== 'xs' && size !== 'sm' && (
              <span className="text-[11px] font-bold text-jade mt-1 leading-none">
                猜测
              </span>
            )}
          </div>
        )}

        {/* Bottom indicator: Own Revealed OR Own Joker Reposition Button */}
        {isOwn && revealed && (
          <span className="absolute -bottom-2.5 bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
            已公开
          </span>
        )}
        {isOwn && !revealed && isJoker && onRepositionJoker && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRepositionJoker();
            }}
            className="absolute -bottom-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-md flex items-center gap-0.5 active:scale-95 transition-transform z-20 leading-tight whitespace-nowrap"
            title="调整百搭牌插入位置"
          >
            <span>⇄ 调位</span>
          </button>
        )}
      </div>

      {/* Rack slot position index (crucial for Da Vinci Code left-to-right deduction) */}
      {typeof slotNumber === 'number' && (
        <span
          className={`${isOwn ? 'mt-3.5' : 'mt-2'} text-[11px] font-display font-semibold tabular-nums leading-none ${
            isTargeted
              ? 'text-jade font-bold'
              : isGuessable
                ? 'text-jade/85'
                : 'text-muted-foreground/75'
          }`}
        >
          {slotNumber}
        </span>
      )}
    </div>
  );
}
