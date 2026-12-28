export interface AnalyticsEventMap {
  auth_register: undefined;
  auth_login: { role: 'player' | 'admin' | 'guest' };
  guest_login: { source: 'lobby' | 'invite' };
  guest_upgrade: undefined;
  room_create: { isPrivate: boolean; hasCustomCode: boolean };
  room_join: { source: 'code' | 'lobby' | 'invite'; isPrivate: boolean };
  invite_link_share: { method: 'copy' | 'native_share' };
  invite_link_join: { asGuest: boolean; isPrivate: boolean };
  solo_match_start: { botCount: number; difficulty: 'easy' | 'normal' | 'hard' };
  solo_match_finish: { isWinner: boolean; botCount: number; difficulty: 'easy' | 'normal' | 'hard' };
  solo_share_result: {
    locale: 'en' | 'zh' | 'ko' | 'ja';
    difficulty: 'easy' | 'normal' | 'hard';
    botCount: number;
    outcome: 'win' | 'loss';
    method: 'copy' | 'native_share';
  };
  multi_share_result: {
    locale: 'en' | 'zh' | 'ko' | 'ja';
    outcome: 'win' | 'loss';
    method: 'copy' | 'native_share';
  };
  daily_puzzle_attempt: {
    dayNumber: number;
    attempt: number;
    correct: boolean;
  };
  daily_puzzle_complete: {
    dayNumber: number;
    won: boolean;
    attempts: number;
    streak: number;
  };
  daily_share_result: {
    locale: 'en' | 'zh' | 'ko' | 'ja';
    dayNumber: number;
    won: boolean;
    method: 'copy' | 'native_share';
  };
  showcase_tile_flip: undefined;
  game_start: { playerCount: number };
  game_setup_confirm: { hadJoker: boolean };
  game_guess_result: { outcome: 'hit' | 'miss'; isWildcard: boolean };
  game_pass: { streak: number };
  game_surrender: undefined;
  game_finish: { isWinner: boolean; playerCount: number };
  language_switch: { to: 'en' | 'zh' | 'ko' | 'ja' };
  theme_toggle: { to: 'light' | 'dark' };
  sound_toggle: { muted: boolean };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;

interface UmamiTracker {
  track: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
}

declare global {
  interface Window {
    umami?: UmamiTracker;
  }
}

/**
 * Sends a privacy-safe custom event to Umami Analytics when available.
 * Never throws or blocks gameplay (safe in SSR, dev, and ad-blocked browsers).
 */
export function trackEvent<K extends AnalyticsEventName>(
  eventName: K,
  ...args: AnalyticsEventMap[K] extends undefined ? [] : [AnalyticsEventMap[K]]
): void {
  if (typeof window === 'undefined') return;
  try {
    const tracker = window.umami;
    if (!tracker || typeof tracker.track !== 'function') return;
    const payload = args[0] as Record<string, string | number | boolean> | undefined;
    if (payload && Object.keys(payload).length > 0) {
      tracker.track(eventName, payload);
    } else {
      tracker.track(eventName);
    }
  } catch {
    // Analytics must never break user interactions
  }
}
