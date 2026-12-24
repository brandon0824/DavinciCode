'use client';

import { trackEvent } from './analytics';

const SOUND_MUTE_KEY = 'davinci_sound_muted';

let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function getAudioContext(): AudioContext | null {
  if (!isBrowser()) return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {
        // Ignore unlock errors before user gesture
      });
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  try {
    const durationSec = 0.16;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBufferCache = buffer;
    return buffer;
  } catch {
    return null;
  }
}

export function isSoundMuted(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(SOUND_MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SOUND_MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  trackEvent('sound_toggle', { muted: next });
  return next;
}

function canPlay(): AudioContext | null {
  if (isSoundMuted()) return null;
  const ctx = getAudioContext();
  if (!ctx || ctx.state === 'closed') return null;
  return ctx;
}

/**
 * Crisp ceramic/domino click used when selecting or flipping a tile.
 */
export function playTileTap(): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // Resonant ceramic body click
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);

    // Subtle high transient tick
    const noise = getNoiseBuffer(ctx);
    if (noise) {
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const nGain = ctx.createGain();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3600, now);
      filter.Q.setValueAtTime(2.6, now);
      nGain.gain.setValueAtTime(0.075, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.025);
    }
  } catch {
    // Graceful no-op
  }
}

/**
 * Subtle felt slide followed by a soft tile placement tap.
 */
export function playTileDraw(): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const noise = getNoiseBuffer(ctx);
    if (noise) {
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      src.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
      filter.Q.setValueAtTime(1.4, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.13);
    }

    // Soft landing thud
    const osc = ctx.createOscillator();
    const tGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.13);
    tGain.gain.setValueAtTime(0.0001, now + 0.07);
    tGain.gain.linearRampToValueAtTime(0.09, now + 0.076);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.145);
    osc.connect(tGain);
    tGain.connect(ctx.destination);
    osc.start(now + 0.07);
    osc.stop(now + 0.155);
  } catch {
    // Graceful no-op
  }
}

/**
 * Crisp ascending dual-tone chime; rises by semitone with streak count (Balatro-inspired feel).
 */
export function playGuessHit(streak = 1): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const clampedStreak = Math.max(0, Math.min(8, Math.floor(streak) - 1));
    const semitoneRatio = Math.pow(2, clampedStreak / 12);
    const root = 523.25 * semitoneRatio; // C5 rising
    const fifth = root * 1.4983; // ~perfect fifth (G5 rising)

    const notes = [
      { freq: root, delay: 0, dur: 0.24, vol: 0.11 },
      { freq: fifth, delay: 0.055, dur: 0.34, vol: 0.095 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);
      gain.gain.setValueAtTime(0.0001, now + note.delay);
      gain.gain.linearRampToValueAtTime(note.vol, now + note.delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.dur + 0.02);
    }
  } catch {
    // Graceful no-op
  }
}

/**
 * Low restrained double woodblock thud when a guess misses.
 */
export function playGuessMiss(): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const hits = [
      { freq: 215, endFreq: 138, delay: 0, vol: 0.12 },
      { freq: 172, endFreq: 108, delay: 0.085, vol: 0.1 },
    ];

    for (const hit of hits) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hit.freq, now + hit.delay);
      osc.frequency.exponentialRampToValueAtTime(hit.endFreq, now + hit.delay + 0.085);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now + hit.delay);
      gain.gain.setValueAtTime(0.0001, now + hit.delay);
      gain.gain.linearRampToValueAtTime(hit.vol, now + hit.delay + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + hit.delay + 0.11);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + hit.delay);
      osc.stop(now + hit.delay + 0.125);
    }
  } catch {
    // Graceful no-op
  }
}

/**
 * Gentle, clear single bell prompt for turn start or time reminder.
 */
export function playTurnAlert(): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const oGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, now); // E5
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(1318.5, now); // E6 subtle harmonic
    oGain.gain.setValueAtTime(0.0001, now);
    oGain.gain.linearRampToValueAtTime(0.025, now + 0.01);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    overtone.connect(oGain);
    oGain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.45);
    overtone.stop(now + 0.25);
  } catch {
    // Graceful no-op
  }
}

/**
 * Elegant 4-note ascending arpeggio (C5 - E5 - G5 - C6) for victory celebration.
 */
export function playVictoryFanfare(): void {
  const ctx = canPlay();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, delay: 0, dur: 0.32, vol: 0.09 },
      { freq: 659.25, delay: 0.09, dur: 0.34, vol: 0.095 },
      { freq: 783.99, delay: 0.18, dur: 0.38, vol: 0.1 },
      { freq: 1046.5, delay: 0.28, dur: 0.65, vol: 0.11 },
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);
      gain.gain.setValueAtTime(0.0001, now + note.delay);
      gain.gain.linearRampToValueAtTime(note.vol, now + note.delay + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.dur + 0.03);
    }
  } catch {
    // Graceful no-op
  }
}
