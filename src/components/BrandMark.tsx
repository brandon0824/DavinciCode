import * as React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Bespoke dual-tile emblem representing Da Vinci Code's black obsidian and ivory tiles.
 */
export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Back obsidian tile */}
      <g transform="rotate(-7 15 20)">
        <rect
          x="5.5"
          y="6.5"
          width="15.5"
          height="25"
          rx="3.5"
          fill="#161d24"
          stroke="#465564"
          strokeWidth="1.25"
        />
        <text
          x="13.25"
          y="20.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#eab95c"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="var(--font-display), sans-serif"
        >
          7
        </text>
        <rect x="9.5" y="26.5" width="7.5" height="1.5" rx="0.75" fill="#eab95c" fillOpacity="0.85" />
      </g>

      {/* Front ivory tile */}
      <g transform="rotate(6 25 21)">
        <rect
          x="19"
          y="8.5"
          width="15.5"
          height="25"
          rx="3.5"
          fill="#f7f8f4"
          stroke="#c5ccc3"
          strokeWidth="1.25"
        />
        <text
          x="26.75"
          y="22.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#111820"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="var(--font-display), sans-serif"
        >
          3
        </text>
        <rect x="23" y="28.5" width="7.5" height="1.5" rx="0.75" fill="#0f766e" />
      </g>
    </svg>
  );
}
