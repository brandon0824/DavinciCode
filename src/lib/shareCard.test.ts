import { describe, expect, it } from 'vitest';
import {
  countTurnsFromTrail,
  extractPlayerTrailFromLogs,
  formatDailyShareCard,
  formatMultiplayerShareCard,
  formatSoloShareCard,
  formatTrailEmoji,
} from './shareCard';

describe('shareCard', () => {
  it('extracts spoiler-free trail outcomes for one player without leaking numbers', () => {
    const logs = [
      'Alice 摸了一张黑色牌。',
      'Alice 猜对了 Bot A 的第 2 张牌，数值确实是 [7]！',
      'Alice 猜对了 Bot A 的第 1 张牌，数值确实是 任意百搭牌 [-]！',
      'Alice 猜测 Bot A 的第 3 张牌是 [4]，但是猜错了！',
      'Bot A 猜对了 Alice 的第 1 张牌，数值确实是 [2]！',
      'Alice 猜对了 Bot A 的第 3 张牌，数值确实是 [5]！',
      'Alice 选择结束猜测，跳过回合。现在是 Bot A 的回合。',
      'Alice 猜对了 Bot A 的第 4 张牌，数值确实是 [11]！',
    ];

    const trail = extractPlayerTrailFromLogs(logs, 'Alice');
    expect(trail).toEqual(['hit', 'hit', 'miss', 'hit', 'pass', 'hit']);
    expect(countTurnsFromTrail(trail)).toBe(3);

    const emoji = formatTrailEmoji(trail, true);
    expect(emoji).toBe('🟩🟩⬛ · 🟩⬜ · 🟩🏆');
    expect(emoji).not.toMatch(/\d/);
  });

  it('caps long emoji trails while preserving the most recent moves', () => {
    const trail = Array.from({ length: 30 }, () => 'hit' as const);
    const emoji = formatTrailEmoji(trail, false, 10);
    expect(emoji.startsWith('… ')).toBe(true);
    expect(emoji.match(/🟩/g)?.length).toBe(10);
  });

  it('formats 4-language solo share cards with exactly one canonical ref URL', () => {
    const locales = ['en', 'zh', 'ko', 'ja'] as const;
    const expectedPaths = {
      en: 'https://davinci.brandonng.cc/solo?ref=share_solo',
      zh: 'https://davinci.brandonng.cc/zh/solo?ref=share_solo',
      ko: 'https://davinci.brandonng.cc/ko/solo?ref=share_solo',
      ja: 'https://davinci.brandonng.cc/ja/solo?ref=share_solo',
    };

    for (const locale of locales) {
      const card = formatSoloShareCard({
        locale,
        difficulty: 'hard',
        botCount: 2,
        isWinner: true,
        turns: 6,
        correct: 5,
        wrong: 2,
        trail: ['hit', 'miss', 'hit', 'pass', 'hit'],
      });
      const matches = card.match(/https:\/\/[^\s]+/g) || [];
      expect(matches).toEqual([expectedPaths[locale]]);
      expect(card).toContain('1v2');
      expect(card).toContain('🏆');
    }
  });

  it('formats multiplayer share card with localized lobby URL and no card leaks', () => {
    const card = formatMultiplayerShareCard({
      locale: 'ko',
      playerCount: 4,
      isWinner: false,
      turns: 4,
      correct: 2,
      wrong: 3,
      trail: ['hit', 'miss', 'miss'],
    });
    expect(card).toContain('https://davinci.brandonng.cc/ko?ref=share_multi');
    expect(card).toContain('4인');
    expect(card).toContain('🟩⬛ · ⬛');
    expect(card).not.toContain('🏆');
  });

  it('formats daily puzzle share card with streak, score, and daily ref URL', () => {
    const card = formatDailyShareCard({
      locale: 'en',
      dayNumber: 12,
      attempts: 2,
      maxAttempts: 3,
      won: true,
      streak: 5,
      trail: ['miss', 'hit'],
    });
    expect(card).toContain('Daily #12 — 2/3 · Streak: 5');
    expect(card).toContain('⬛🟩');
    expect(card).toContain('https://davinci.brandonng.cc/daily?ref=share_daily');
  });
});
