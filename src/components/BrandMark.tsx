import * as React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Bespoke dual-tile emblem representing Da Vinci Code's obsidian black and porcelain ivory tiles.
 */
export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  const uid = React.useId().replace(/:/g, '');
  const blackGradId = `${uid}-black`;
  const ivoryGradId = `${uid}-ivory`;
  const goldGradId = `${uid}-gold`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={blackGradId} x1="5" y1="6" x2="21" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#313d4a" />
          <stop offset="50%" stopColor="#19212a" />
          <stop offset="100%" stopColor="#0d1218" />
        </linearGradient>
        <linearGradient id={ivoryGradId} x1="19" y1="8" x2="35" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffefb" />
          <stop offset="60%" stopColor="#f2f0e8" />
          <stop offset="100%" stopColor="#dfdbd0" />
        </linearGradient>
        <linearGradient id={goldGradId} x1="9" y1="26" x2="17" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b88324" />
          <stop offset="50%" stopColor="#f7d680" />
          <stop offset="100%" stopColor="#b88324" />
        </linearGradient>
      </defs>

      {/* Back obsidian tile with physical base lip */}
      <g transform="rotate(-7 15 20)">
        <rect x="5.5" y="8.2" width="15.5" height="25" rx="3.5" fill="#070a0e" fillOpacity="0.65" />
        <rect
          x="5.5"
          y="6.2"
          width="15.5"
          height="25"
          rx="3.5"
          fill={`url(#${blackGradId})`}
          stroke="#5c7082"
          strokeWidth="1.2"
        />
        <line
          x1="8.5"
          y1="7.4"
          x2="18"
          y2="7.4"
          stroke="#ffffff"
          strokeOpacity="0.26"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <text
          x="13.25"
          y="19.6"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#f3ca6e"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="var(--font-display), sans-serif"
        >
          7
        </text>
        <rect x="9.5" y="25.8" width="7.5" height="1.7" rx="0.85" fill={`url(#${goldGradId})`} />
      </g>

      {/* Front ivory tile with physical base lip */}
      <g transform="rotate(6 25 21)">
        <rect x="19" y="10.4" width="15.5" height="25" rx="3.5" fill="#8b877c" fillOpacity="0.55" />
        <rect
          x="19"
          y="8.4"
          width="15.5"
          height="25"
          rx="3.5"
          fill={`url(#${ivoryGradId})`}
          stroke="#bcb5a6"
          strokeWidth="1.2"
        />
        <line
          x1="22"
          y1="9.6"
          x2="31.5"
          y2="9.6"
          stroke="#ffffff"
          strokeOpacity="0.95"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <text
          x="26.75"
          y="21.9"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#131c24"
          fontSize="12.5"
          fontWeight="700"
          fontFamily="var(--font-display), sans-serif"
        >
          3
        </text>
        <rect x="23" y="28" width="7.5" height="1.7" rx="0.85" fill="#0f766e" />
      </g>
    </svg>
  );
}
