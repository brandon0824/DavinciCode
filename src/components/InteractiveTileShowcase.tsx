'use client';

import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { GameTile } from '@/components/GameTile';
import { playTileTap } from '@/lib/soundEffects';
import { type Locale, useLanguage } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

export interface InteractiveTileShowcaseProps {
  className?: string;
  forcedLocale?: Locale;
}

const STANDING_TILES: Array<{
  id: string;
  color: 'black' | 'white';
  value: number;
  labelEn: string;
  labelZh: string;
}> = [
  { id: 'demo-b2', color: 'black', value: 2, labelEn: 'Black 2', labelZh: '黑 2' },
  { id: 'demo-w2', color: 'white', value: 2, labelEn: 'White 2', labelZh: '白 2' },
  { id: 'demo-bj', color: 'black', value: -1, labelEn: 'Black Wildcard', labelZh: '黑百搭' },
  { id: 'demo-w7', color: 'white', value: 7, labelEn: 'White 7', labelZh: '白 7' },
];

/**
 * Interactive 3D cipher rack showcase for the home lobby Hero/Masthead.
 * Demonstrates real Da Vinci Code ordering rules (ascending, black left of white on tie,
 * wildcard placed anywhere) plus a flippable hidden tile (`Black 10`).
 */
export function InteractiveTileShowcase({
  className = '',
  forcedLocale,
}: InteractiveTileShowcaseProps) {
  const [isHiddenRevealed, setIsHiddenRevealed] = React.useState(false);
  const hasTrackedFlipRef = React.useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const { isEn: contextIsEn } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;

  const toggleFlip = React.useCallback(() => {
    playTileTap();
    if (!hasTrackedFlipRef.current) {
      hasTrackedFlipRef.current = true;
      trackEvent('showcase_tile_flip');
    }
    setIsHiddenRevealed((prev) => !prev);
  }, []);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    },
    [toggleFlip]
  );

  return (
    <div className={`w-full max-w-md mx-auto ${className}`}>
      <div className="baize-felt rounded-2xl px-2.5 pt-4 pb-3.5 sm:px-6 sm:pt-6 sm:pb-5">
        <div className="tile-rack-rail flex items-end justify-center gap-1.5 sm:gap-3 pb-3 sm:pb-3.5">
          {STANDING_TILES.map((tile) => (
            <div
              key={tile.id}
              className="shrink-0"
              aria-label={isEn ? tile.labelEn : tile.labelZh}
            >
              <GameTile
                color={tile.color}
                value={tile.value}
                isOwn
                size="sm"
                showCornerSuit
                interactiveTilt
                forcedLocale={forcedLocale}
                className="max-sm:w-[2.65rem] max-sm:h-[3.45rem] sm:w-[3.4rem] sm:h-[4.75rem] sm:rounded-xl [&_span.text-lg]:max-sm:text-base [&_span.text-lg]:sm:text-[1.45rem]"
              />
            </div>
          ))}

          {/* Interactive 3D Double-Sided Flippable Tile: Black 10 */}
          <div className="tile-perspective shrink-0">
            <button
              type="button"
              onClick={toggleFlip}
              onKeyDown={handleKeyDown}
              aria-pressed={isHiddenRevealed}
              aria-label={
                isEn
                  ? isHiddenRevealed
                    ? 'Hide Black 10 tile'
                    : 'Flip the hidden tile on the right'
                  : isHiddenRevealed
                    ? '点击合上黑 10 暗牌'
                    : '点击试翻右侧暗牌'
              }
              className="group relative block w-[2.65rem] h-[3.45rem] sm:w-[3.4rem] sm:h-[4.75rem] rounded-lg sm:rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer"
            >
              <motion.div
                className="tile-preserve-3d relative w-full h-full"
                initial={false}
                animate={{ rotateY: isHiddenRevealed ? 180 : 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 250, damping: 22, mass: 0.72 }
                }
              >
                {/* Front Face (Hidden Engraved Back) */}
                <span
                  aria-hidden={isHiddenRevealed}
                  className="tile-backface-hidden davinci-tile davinci-tile-hidden-black davinci-tile-guessable absolute inset-0 rounded-lg sm:rounded-xl flex flex-col items-center justify-center"
                >
                  <span className="pointer-events-none absolute top-1 left-1.5 font-sans text-[8px] sm:text-[9px] leading-none text-jade/85">
                    ◆
                  </span>
                  <span className="pointer-events-none absolute bottom-1 right-1.5 font-sans text-[8px] sm:text-[9px] leading-none text-jade/85">
                    ◆
                  </span>
                  <svg
                    viewBox="0 0 28 28"
                    fill="none"
                    className="w-[1.15rem] h-[1.15rem] sm:w-6 sm:h-6 text-jade drop-shadow-[0_0_6px_rgba(16,185,129,0.45)] transition-transform duration-200 group-hover:scale-110"
                  >
                    <rect
                      x="14"
                      y="2.5"
                      width="16.2"
                      height="16.2"
                      rx="2.4"
                      transform="rotate(45 14 2.5)"
                      stroke="currentColor"
                      strokeWidth="1.4"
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
                  <span className="text-[9px] sm:text-[10px] font-bold text-jade leading-none mt-0.5 tracking-wide">
                    {isEn ? 'Flip' : '试翻'}
                  </span>
                </span>

                {/* Back Face (Revealed Black 10) */}
                <span
                  aria-hidden={!isHiddenRevealed}
                  style={{ transform: 'rotateY(180deg)' }}
                  className="tile-backface-hidden davinci-tile davinci-tile-black absolute inset-0 rounded-lg sm:rounded-xl flex flex-col items-center justify-center border-jade/80"
                >
                  <span className="pointer-events-none absolute top-1 left-1.5 font-sans text-[8px] sm:text-[9px] leading-none text-[#eef2f5]/55">
                    ◆
                  </span>
                  <span className="pointer-events-none absolute bottom-1 right-1.5 font-sans text-[8px] sm:text-[9px] leading-none text-[#eef2f5]/55">
                    ◆
                  </span>
                  <span className="text-base sm:text-[1.45rem] font-bold leading-none tracking-tight">
                    10
                  </span>
                  <span className="w-5 sm:w-6 h-[2.5px] sm:h-[3px] mt-1 sm:mt-1.5 rounded-full davinci-tile-bar-black" />
                </span>
              </motion.div>
            </button>
          </div>
        </div>

        {/* Minimal Single-Line Interactive Caption */}
        <div className="mt-2.5 sm:mt-3 min-h-[1.25rem] flex items-center justify-center text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={isHiddenRevealed ? 'revealed' : 'hidden'}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={`text-[11px] sm:text-xs font-medium leading-snug tracking-[0.01em] ${
                isHiddenRevealed ? 'text-jade' : 'text-muted-foreground'
              }`}
            >
              {isEn
                ? isHiddenRevealed
                  ? 'Revealed: Black 10 · Wildcards (-) fit any gap'
                  : 'Tap hidden tile to flip · Ascending · Black left of White'
                : isHiddenRevealed
                  ? '已揭晓：黑 10 · 百搭牌 - 可藏于任意缝隙'
                  : '点选暗牌试翻 · 严格升序 · 同数黑在白左'}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
