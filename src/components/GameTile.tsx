'use client';

import * as React from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { getCardDisplayValue } from '@/lib/gameLogic';
import { type Locale, pickLocale, useLanguage } from '@/lib/i18n';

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
  /** Desktop pointer micro-tilt 3D perspective + dynamic sheen. Defaults to isGuessable. */
  interactiveTilt?: boolean;
  /** Colorblind-friendly corner diamond mark (◆ black / ◇ white). Hidden on xs size. */
  showCornerSuit?: boolean;
  /** Enable graceful 3D rotateY spring flip when revealing or on initial reveal mount. */
  animateReveal?: boolean;
  /** Stagger delay (in seconds) for reveal animations. */
  revealDelay?: number;
  /** Transient feedback visual state after guessing. */
  feedbackState?: 'hit' | 'miss' | null;
  /** Enable Framer Motion layout position transitions. */
  enableLayout?: boolean;
  /** Optional locale override for statically localized pages (e.g. /zh/*). */
  forcedLocale?: Locale;
}

const SIZE_CLASSES: Record<
  NonNullable<GameTileProps['size']>,
  { tile: string; num: string; bar: string; emblem: string; corner: string; star: string }
> = {
  xs: {
    tile: 'w-8 h-11 rounded-md',
    num: 'text-sm',
    bar: 'w-3.5 h-[2px] mt-1',
    emblem: 'w-3.5 h-3.5',
    corner: 'hidden',
    star: 'w-3.5 h-3.5',
  },
  sm: {
    tile: 'w-11 h-[3.6rem] rounded-lg',
    num: 'text-lg',
    bar: 'w-5 h-[2.5px] mt-1',
    emblem: 'w-[1.15rem] h-[1.15rem]',
    corner: 'text-[8px] leading-none',
    star: 'w-4 h-4',
  },
  md: {
    tile: 'w-[3.35rem] h-[4.65rem] sm:w-[3.85rem] sm:h-[5.4rem] rounded-xl',
    num: 'text-[1.45rem] sm:text-[1.75rem]',
    bar: 'w-6 sm:w-7 h-[3px] mt-1.5 sm:mt-2',
    emblem: 'w-6 h-6 sm:w-7 sm:h-7',
    corner: 'text-[9px] sm:text-[10px] leading-none',
    star: 'w-5 h-5',
  },
  lg: {
    tile: 'w-[3.75rem] h-[5.25rem] sm:w-[4.25rem] sm:h-[6rem] rounded-xl',
    num: 'text-[1.7rem] sm:text-[2rem]',
    bar: 'w-7 sm:w-8 h-[3.5px] mt-2',
    emblem: 'w-7 h-7',
    corner: 'text-[10px] leading-none',
    star: 'w-6 h-6',
  },
};

function canUseFineHover(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Tactile 3D standing Da Vinci Code tile.
 * Faithfully conveys obsidian/porcelain domino extrusion, 6/9 bottom orientation bar,
 * brushed champagne-gold jokers, engraved cipher backs, laid-down revealed own tiles,
 * and jade guessable targets.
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
  interactiveTilt,
  showCornerSuit = true,
  animateReveal,
  revealDelay = 0,
  feedbackState = null,
  enableLayout = false,
  forcedLocale,
}: GameTileProps) {
  const styles = SIZE_CLASSES[size];
  const shouldReduceMotion = useReducedMotion();
  const { lang: contextLang } = useLanguage();
  const activeLocale: Locale = forcedLocale ?? contextLang;
  const isFaceVisible = isOwn || revealed;
  const isJoker = value === -1;
  const displayValue = typeof value === 'number' ? getCardDisplayValue(value) : '';

  const tiltEnabled = (interactiveTilt ?? isGuessable) && !shouldReduceMotion;
  const prevFaceVisibleRef = React.useRef<boolean>(isFaceVisible);
  const [revealKey, setRevealKey] = React.useState(0);
  const [shouldPlayMountReveal, setShouldPlayMountReveal] = React.useState(
    Boolean(animateReveal && isFaceVisible && !shouldReduceMotion)
  );
  const [sheenPos, setSheenPos] = React.useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  // Track dynamic hidden -> face-up transitions
  React.useEffect(() => {
    const wasVisible = prevFaceVisibleRef.current;
    prevFaceVisibleRef.current = isFaceVisible;
    if (!wasVisible && isFaceVisible && animateReveal !== false && !shouldReduceMotion) {
      setShouldPlayMountReveal(true);
      setRevealKey((k) => k + 1);
    }
  }, [isFaceVisible, animateReveal, shouldReduceMotion]);

  // Pointer micro-tilt springs (strictly desktop fine hover)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 320, damping: 24, mass: 0.45 });
  const rotateY = useSpring(rawRotateY, { stiffness: 320, damping: 24, mass: 0.45 });

  const handlePointerMove = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!tiltEnabled || !canUseFineHover()) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      rawRotateY.set((px - 0.5) * 14);
      rawRotateX.set((0.5 - py) * 12);
      setSheenPos({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
    },
    [tiltEnabled, rawRotateX, rawRotateY]
  );

  const handlePointerLeave = React.useCallback(() => {
    if (!tiltEnabled) return;
    rawRotateX.set(0);
    rawRotateY.set(0);
    setSheenPos((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, [tiltEnabled, rawRotateX, rawRotateY]);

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

  const feedbackClass =
    feedbackState === 'hit'
      ? 'davinci-tile-hit'
      : feedbackState === 'miss'
        ? 'davinci-tile-miss'
        : '';

  const stateClasses = [
    isOwn && revealed ? 'davinci-tile-revealed-own' : '',
    isNew ? 'davinci-tile-new -translate-y-1.5' : '',
    isFaceVisible && isJoker && !isNew && !(isOwn && revealed) ? 'davinci-tile-joker-sheen' : '',
    isGuessable ? 'davinci-tile-guessable cursor-pointer' : 'cursor-default',
    isTargeted ? 'ring-2 ring-jade ring-offset-2 ring-offset-surface scale-105' : '',
    feedbackClass,
  ]
    .filter(Boolean)
    .join(' ');

  const cornerColorClass = isFaceVisible
    ? isJoker
      ? color === 'black'
        ? 'text-[#ecc56c]/75'
        : 'text-[#a86e14]/75'
      : color === 'black'
        ? 'text-[#eef2f5]/55'
        : 'text-[#1c2833]/50'
    : isGuessable
      ? 'text-jade/85'
      : color === 'black'
        ? 'text-slate-300/45'
        : 'text-slate-600/45';

  const cornerGlyph = color === 'black' ? '◆' : '◇';
  const showSuit = showCornerSuit && size !== 'xs';

  const tileCore = (
    <motion.div
      key={shouldPlayMountReveal ? `reveal-${revealKey}` : 'static'}
      role={isGuessable ? 'button' : undefined}
      tabIndex={isGuessable ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={isGuessable ? onClick : undefined}
      onKeyDown={isGuessable ? onKeyDown : undefined}
      onPointerMove={tiltEnabled ? handlePointerMove : undefined}
      onPointerLeave={tiltEnabled ? handlePointerLeave : undefined}
      initial={shouldPlayMountReveal ? { rotateY: -90, scale: 0.94, opacity: 0.72 } : false}
      animate={shouldPlayMountReveal ? { rotateY: 0, scale: 1, opacity: 1 } : undefined}
      transition={
        shouldPlayMountReveal
          ? {
              type: 'spring',
              stiffness: 260,
              damping: 22,
              mass: 0.7,
              delay: revealDelay,
            }
          : undefined
      }
      style={
        tiltEnabled
          ? {
              rotateX,
              rotateY,
              transformPerspective: 680,
            }
          : undefined
      }
      className={`davinci-tile flex flex-col items-center justify-center font-bold ${styles.tile} ${surfaceClass} ${stateClasses} ${className}`}
    >
      {/* Dynamic pointer specular sheen (kept inside rounded corners) */}
      {tiltEnabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
        >
          <span
            className="absolute inset-0 transition-opacity duration-200 ease-out"
            style={{
              opacity: sheenPos.active ? 1 : 0,
              background: `radial-gradient(circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(255,255,255,0.22), transparent 62%)`,
            }}
          />
        </span>
      )}

      {/* Colorblind-friendly corner suit glyphs (◆ black / ◇ white) */}
      {showSuit && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 left-1.5 font-sans ${styles.corner} ${cornerColorClass}`}
          >
            {cornerGlyph}
          </span>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-1 right-1.5 font-sans ${styles.corner} ${cornerColorClass}`}
          >
            {cornerGlyph}
          </span>
        </>
      )}

      {/* Top indicator: Newly drawn or Wildcard */}
      {isOwn && isNew && (
        <span className="absolute -top-2.5 inset-x-auto bg-jade text-jade-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
          {pickLocale(activeLocale, { en: 'New', zh: '新摸', ko: '신규', ja: '新牌' })}
        </span>
      )}
      {isOwn && isJoker && !isNew && !revealed && (
        <span className="absolute -top-2.5 inset-x-auto bg-brass text-brass-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
          {pickLocale(activeLocale, { en: 'Wild', zh: '百搭', ko: '조커', ja: 'ジョーカー' })}
        </span>
      )}

      {/* Tile Face or Engraved Back */}
      {isFaceVisible ? (
        <div className="relative z-[1] flex flex-col items-center justify-center">
          {isJoker && size !== 'xs' && (
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className={`absolute -top-2.5 opacity-65 ${
                color === 'black' ? 'text-[#f2cd72]' : 'text-[#b57a17]'
              } ${size === 'sm' ? 'w-2.5 h-2.5 -top-2' : 'w-3 h-3'}`}
            >
              <path
                d="M8 1L9.65 6.35L15 8L9.65 9.65L8 15L6.35 9.65L1 8L6.35 6.35L8 1Z"
                fill="currentColor"
              />
            </svg>
          )}
          <span
            className={`${styles.num} font-bold leading-none tracking-tight ${
              isJoker
                ? color === 'black'
                  ? 'bg-gradient-to-b from-[#fce6a4] via-[#ecc25c] to-[#be8a24] bg-clip-text text-transparent drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]'
                  : 'bg-gradient-to-b from-[#c78b1f] via-[#a36c12] to-[#7f5109] bg-clip-text text-transparent'
                : ''
            }`}
          >
            {displayValue}
          </span>
          <span aria-hidden="true" className={`${styles.bar} rounded-full ${barClass}`} />
        </div>
      ) : (
        <div className="relative z-[1] flex flex-col items-center justify-center">
          {/* Engraved Da Vinci nested double-diamond cipher emblem */}
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className={`${styles.emblem} transition-colors duration-200 ${
              isGuessable
                ? 'text-jade drop-shadow-[0_0_6px_rgba(16,185,129,0.45)]'
                : color === 'black'
                  ? 'text-slate-300/60'
                  : 'text-slate-600/55'
            }`}
          >
            <rect
              x="14"
              y="2.5"
              width="16.2"
              height="16.2"
              rx="2.4"
              transform="rotate(45 14 2.5)"
              stroke="currentColor"
              strokeWidth="1.35"
            />
            <rect
              x="14"
              y="7.2"
              width="9.6"
              height="9.6"
              rx="1.2"
              transform="rotate(45 14 7.2)"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <circle cx="14" cy="14" r="2" fill="currentColor" />
          </svg>
          {isGuessable && size !== 'xs' && size !== 'sm' && (
            <span className="text-[11px] font-bold text-jade mt-1 leading-none tracking-wide">
              {pickLocale(activeLocale, { en: 'Guess', zh: '猜测', ko: '추리', ja: '推理' })}
            </span>
          )}
        </div>
      )}

      {/* Bottom indicator: Own Revealed OR Own Joker Reposition Button */}
      {isOwn && revealed && (
        <span className="absolute -bottom-2.5 bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight whitespace-nowrap z-10">
          {pickLocale(activeLocale, { en: 'Shown', zh: '已公开', ko: '공개', ja: '公開' })}
        </span>
      )}
      {isOwn && !revealed && isJoker && onRepositionJoker && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRepositionJoker();
          }}
          className="absolute -bottom-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[10px] px-2.5 py-0.5 rounded-full font-bold shadow-md flex items-center gap-0.5 active:scale-95 transition-[background-color,transform] duration-150 z-20 leading-tight whitespace-nowrap"
          title={pickLocale(activeLocale, {
            en: 'Reposition wildcard tile',
            zh: '调整百搭牌插入位置',
            ko: '조커 타일 위치 변경',
            ja: 'ジョーカーの配置を変更',
          })}
        >
          <span>
            {pickLocale(activeLocale, {
              en: '⇄ Move',
              zh: '⇄ 调位',
              ko: '⇄ 이동',
              ja: '⇄ 移動',
            })}
          </span>
        </button>
      )}
    </motion.div>
  );

  return (
    <motion.div
      layout={enableLayout ? 'position' : false}
      className={`flex flex-col items-center shrink-0 ${
        tiltEnabled || shouldPlayMountReveal ? 'tile-perspective' : ''
      }`}
    >
      {tileCore}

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
    </motion.div>
  );
}
