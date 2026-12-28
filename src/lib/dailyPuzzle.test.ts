import { describe, expect, it } from 'vitest';
import {
  DAILY_EPOCH_UTC_MS,
  DAILY_PUZZLE_BANK,
  DEFAULT_DAILY_STORAGE,
  findPossibleValuesForTarget,
  getDailyPuzzleForDate,
  hasNoDuplicateTiles,
  recordDailyCompletion,
} from './dailyPuzzle';

describe('dailyPuzzle bank & solver verification', () => {
  it('contains at least 14 distinct puzzles with zero duplicate physical cards', () => {
    expect(DAILY_PUZZLE_BANK.length).toBeGreaterThanOrEqual(14);
    const ids = new Set(DAILY_PUZZLE_BANK.map((p) => p.id));
    expect(ids.size).toBe(DAILY_PUZZLE_BANK.length);

    for (const puzzle of DAILY_PUZZLE_BANK) {
      expect(hasNoDuplicateTiles(puzzle), `${puzzle.id} contains duplicate cards`).toBe(true);
      expect(puzzle.rack[puzzle.targetIndex]?.isTarget).toBe(true);
    }
  });

  it('proves EVERY puzzle has EXACTLY ONE valid logical solution under 26-tile dual-wildcard rules', () => {
    for (const puzzle of DAILY_PUZZLE_BANK) {
      const solutions = findPossibleValuesForTarget(puzzle);
      expect(
        solutions,
        `${puzzle.id} expected unique [${puzzle.answer}] but solver returned [${solutions.join(', ')}]`
      ).toEqual([puzzle.answer]);
    }
  });

  it('rotates deterministically across UTC days', () => {
    const day1 = getDailyDay(0);
    const day2 = getDailyDay(1);
    const dayLoop = getDailyDay(DAILY_PUZZLE_BANK.length);
    expect(day1.dayNumber).toBe(1);
    expect(day2.dayNumber).toBe(2);
    expect(day1.puzzle.id).not.toBe(day2.puzzle.id);
    expect(dayLoop.puzzle.id).toBe(day1.puzzle.id);
  });

  it('tracks consecutive UTC day streaks and resets on miss or skipped day', () => {
    let state = recordDailyCompletion(DEFAULT_DAILY_STORAGE, '2026-12-27', true, ['hit']);
    expect(state.streak).toBe(1);
    expect(state.bestStreak).toBe(1);

    // Consecutive day increments streak
    state = recordDailyCompletion(state, '2026-12-28', true, ['miss', 'hit']);
    expect(state.streak).toBe(2);
    expect(state.bestStreak).toBe(2);

    // Skipping a day resets current streak to 1 while keeping bestStreak
    state = recordDailyCompletion(state, '2026-12-30', true, ['hit']);
    expect(state.streak).toBe(1);
    expect(state.bestStreak).toBe(2);

    // Failing resets current streak to 0 while keeping bestStreak
    state = recordDailyCompletion(state, '2026-12-31', false, ['miss', 'miss', 'miss']);
    expect(state.streak).toBe(0);
    expect(state.bestStreak).toBe(2);
  });
});

function getDailyDay(offsetDays: number) {
  return getDailyPuzzleForDate(DAILY_EPOCH_UTC_MS + offsetDays * 86_400_000 + 3600_000);
}
