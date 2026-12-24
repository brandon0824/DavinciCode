'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface ParticleSpec {
  id: number;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  shape: 'diamond' | 'bar' | 'star';
  colorClass: string;
}

const PARTICLES: ParticleSpec[] = [
  { id: 0, x: -165, y: -120, rotate: -140, scale: 1.05, delay: 0.02, duration: 1.35, shape: 'diamond', colorClass: 'text-brass' },
  { id: 1, x: -120, y: -168, rotate: 95, scale: 0.9, delay: 0.05, duration: 1.45, shape: 'star', colorClass: 'text-[#f6d680]' },
  { id: 2, x: -64, y: -195, rotate: -60, scale: 1.1, delay: 0.0, duration: 1.3, shape: 'bar', colorClass: 'text-jade' },
  { id: 3, x: -8, y: -205, rotate: 120, scale: 0.95, delay: 0.06, duration: 1.5, shape: 'star', colorClass: 'text-brass' },
  { id: 4, x: 56, y: -192, rotate: -95, scale: 1.15, delay: 0.03, duration: 1.4, shape: 'diamond', colorClass: 'text-[#f6d680]' },
  { id: 5, x: 118, y: -162, rotate: 150, scale: 0.9, delay: 0.08, duration: 1.35, shape: 'bar', colorClass: 'text-jade' },
  { id: 6, x: 168, y: -116, rotate: -110, scale: 1.0, delay: 0.02, duration: 1.45, shape: 'star', colorClass: 'text-brass' },
  { id: 7, x: -185, y: -42, rotate: 75, scale: 0.85, delay: 0.09, duration: 1.55, shape: 'bar', colorClass: 'text-[#f6d680]' },
  { id: 8, x: 185, y: -38, rotate: -80, scale: 0.85, delay: 0.07, duration: 1.5, shape: 'diamond', colorClass: 'text-jade' },
  { id: 9, x: -145, y: 42, rotate: 130, scale: 0.8, delay: 0.12, duration: 1.6, shape: 'star', colorClass: 'text-brass' },
  { id: 10, x: 142, y: 48, rotate: -125, scale: 0.8, delay: 0.1, duration: 1.55, shape: 'star', colorClass: 'text-[#f6d680]' },
  { id: 11, x: -90, y: -96, rotate: 60, scale: 0.78, delay: 0.14, duration: 1.3, shape: 'diamond', colorClass: 'text-jade' },
  { id: 12, x: 92, y: -92, rotate: -45, scale: 0.82, delay: 0.13, duration: 1.35, shape: 'bar', colorClass: 'text-brass' },
  { id: 13, x: -34, y: -135, rotate: 110, scale: 0.72, delay: 0.16, duration: 1.4, shape: 'star', colorClass: 'text-[#fce6a4]' },
  { id: 14, x: 36, y: -128, rotate: -130, scale: 0.76, delay: 0.15, duration: 1.42, shape: 'diamond', colorClass: 'text-brass' },
  { id: 15, x: 0, y: -158, rotate: 45, scale: 0.92, delay: 0.04, duration: 1.52, shape: 'diamond', colorClass: 'text-[#f6d680]' },
];

/**
 * Lightweight champagne-gold & jade celebration burst rendered once
 * when the victory settlement modal opens. Respects prefers-reduced-motion.
 */
export function VictoryParticles() {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center z-0"
    >
      <div className="relative -top-10 w-0 h-0">
        {PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0, rotate: 0 }}
            animate={{
              x: p.x,
              y: [0, p.y, p.y + 84],
              scale: [0, p.scale, p.scale * 0.75],
              opacity: [0, 1, 0],
              rotate: p.rotate,
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: [0.16, 1, 0.3, 1],
              opacity: { duration: p.duration, times: [0, 0.25, 1] },
              y: { duration: p.duration, times: [0, 0.48, 1] },
            }}
            className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 ${p.colorClass}`}
          >
            {p.shape === 'star' ? (
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                <path d="M8 0.5L9.9 6.1L15.5 8L9.9 9.9L8 15.5L6.1 9.9L0.5 8L6.1 6.1L8 0.5Z" />
              </svg>
            ) : p.shape === 'diamond' ? (
              <svg viewBox="0 0 12 12" fill="currentColor" className="w-2.5 h-2.5">
                <path d="M6 0L12 6L6 12L0 6Z" />
              </svg>
            ) : (
              <span className="block w-1.5 h-3 rounded-full bg-current" />
            )}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
