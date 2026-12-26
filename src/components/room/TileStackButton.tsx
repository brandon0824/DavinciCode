'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { pickLocale, useLanguage } from '@/lib/i18n';

export interface TileStackButtonProps {
  color: 'black' | 'white';
  count: number;
  canDraw: boolean;
  onClick: () => void;
}

/**
 * Tactile 3D stacked draw pile button for Black / White Da Vinci Code tiles.
 * Renders 1-3 slightly offset backing layers according to remaining count,
 * or a recessed dashed tray when the stack is empty.
 */
export function TileStackButton({ color, count, canDraw, onClick }: TileStackButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const { lang } = useLanguage();
  const isBlack = color === 'black';
  const isEmpty = count <= 0;
  const isActive = canDraw && !isEmpty;

  const extraLayers = isEmpty ? 0 : count >= 9 ? 2 : count >= 4 ? 1 : 0;
  const suitGlyph = isBlack ? '◆' : '◇';

  const labelText = isActive
    ? isBlack
      ? pickLocale(lang, { en: 'Draw Black', zh: '摸黑牌', ko: '검은 타일', ja: '黒を引く' })
      : pickLocale(lang, { en: 'Draw White', zh: '摸白牌', ko: '흰 타일', ja: '白を引く' })
    : isBlack
      ? pickLocale(lang, { en: 'Black', zh: '黑牌', ko: '검은색', ja: '黒' })
      : pickLocale(lang, { en: 'White', zh: '白牌', ko: '흰색', ja: '白' });

  const emptyLabel = isBlack
    ? pickLocale(lang, { en: 'Black Empty', zh: '黑牌空', ko: '검은색 없음', ja: '黒なし' })
    : pickLocale(lang, { en: 'White Empty', zh: '白牌空', ko: '흰색 없음', ja: '白なし' });

  const emptyAria = isBlack
    ? pickLocale(lang, { en: 'Black deck empty', zh: '黑牌堆已空', ko: '검은색 타일 더미 비어 있음', ja: '黒の山札は空です' })
    : pickLocale(lang, { en: 'White deck empty', zh: '白牌堆已空', ko: '흰색 타일 더미 비어 있음', ja: '白の山札は空です' });

  const activeAria = pickLocale(lang, {
    en: `${labelText}, ${count} left`,
    zh: `${labelText}，剩余 ${count} 张`,
    ko: `${labelText}, ${count}장 남음`,
    ja: `${labelText}、残り${count}枚`,
  });

  if (isEmpty) {
    return (
      <button
        type="button"
        disabled
        aria-label={emptyAria}
        className="flex-1 sm:flex-none min-w-0 sm:min-w-[120px] h-[52px] px-3 sm:px-3.5 rounded-xl border-2 border-dashed border-border/75 bg-surface-subtle/50 text-muted-foreground/70 flex items-center justify-center gap-1.5 sm:gap-2 cursor-not-allowed select-none"
      >
        <span className="text-xs font-medium flex items-center gap-1 whitespace-nowrap">
          <span aria-hidden="true">{suitGlyph}</span>
          <span>{emptyLabel}</span>
        </span>
        <span className="text-xs font-display font-bold tabular-nums opacity-70">0</span>
      </button>
    );
  }

  return (
    <div className="relative flex-1 sm:flex-none pt-1 pb-2 min-w-0 sm:min-w-[120px]">
      {isActive && !shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.99, 1.03, 0.99] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-x-1 top-0 bottom-0.5 rounded-[15px] ring-2 ring-jade/55"
        />
      )}

      {extraLayers >= 2 && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-1 top-2.5 bottom-0 rounded-xl border opacity-70 ${
            isBlack
              ? 'bg-[#0e1319] border-[#2e3a46]'
              : 'bg-[#d9d5c8] border-[#b2ab9b] dark:bg-[#a9a79d] dark:border-[#787a74]'
          }`}
        />
      )}
      {extraLayers >= 1 && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0.5 top-1.5 bottom-1 rounded-xl border opacity-85 ${
            isBlack
              ? 'bg-[#172029] border-[#3d4d5c]'
              : 'bg-[#eae7dc] border-[#bdb6a6] dark:bg-[#cfccc2] dark:border-[#94938b]'
          }`}
        />
      )}

      <button
        type="button"
        onClick={onClick}
        disabled={!isActive}
        aria-label={activeAria}
        className={`relative w-full h-11 px-3 sm:px-3.5 rounded-xl font-display font-bold text-sm tabular-nums flex items-center justify-between gap-2 sm:gap-2.5 select-none transition-[transform,box-shadow,opacity,border-color] duration-150 ease-out ${
          isBlack
            ? 'davinci-tile-black tile-stack-black'
            : 'davinci-tile-white tile-stack-white'
        } ${
          isActive
            ? 'border-jade ring-1 ring-jade/50 hover:-translate-y-1 active:translate-y-0 active:scale-[0.97] cursor-pointer'
            : 'opacity-70 cursor-not-allowed'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            aria-hidden="true"
            className={`text-[11px] leading-none ${
              isActive
                ? 'text-jade'
                : isBlack
                  ? 'text-slate-300/75'
                  : 'text-slate-600/75'
            }`}
          >
            {suitGlyph}
          </span>
          <span>{labelText}</span>
        </span>

        <span
          className={`text-xs font-extrabold px-1.5 py-0.5 rounded-md min-w-[24px] text-center tabular-nums leading-tight ${
            isBlack
              ? 'bg-white/12 text-[#f6f6f1] border border-white/15'
              : 'bg-slate-900/10 text-[#131c24] border border-slate-900/15'
          }`}
        >
          {count}
        </span>
      </button>
    </div>
  );
}
