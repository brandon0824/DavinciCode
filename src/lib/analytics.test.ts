import { describe, it, expect, afterEach, vi } from 'vitest';
import { trackEvent } from './analytics';

describe('Umami analytics helper', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it('no-ops cleanly in SSR environments without window', () => {
    delete (globalThis as { window?: unknown }).window;
    expect(() => trackEvent('auth_register')).not.toThrow();
  });

  it('forwards event name and payload to window.umami.track', () => {
    const track = vi.fn();
    (globalThis as { window?: unknown }).window = { umami: { track } };

    trackEvent('language_switch', { to: 'zh' });
    trackEvent('auth_register');

    expect(track).toHaveBeenNthCalledWith(1, 'language_switch', { to: 'zh' });
    expect(track).toHaveBeenNthCalledWith(2, 'auth_register');
  });

  it('swallows tracker exceptions safely', () => {
    const track = vi.fn(() => {
      throw new Error('blocked');
    });
    (globalThis as { window?: unknown }).window = { umami: { track } };

    expect(() => trackEvent('game_guess_result', { outcome: 'hit', isWildcard: false })).not.toThrow();
  });
});
