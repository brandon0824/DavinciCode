import type { BotDifficulty } from './botAi';
import { getLocalizedGuidePath, pickLocale, type Locale } from './i18n';

export type TrailOutcome = 'hit' | 'miss' | 'pass';

export const DEFAULT_SHARE_SITE_ORIGIN = 'https://davinci.brandonng.cc';

/**
 * Extracts spoiler-free turn action outcomes for one player from the match log array.
 * Works identically for both soloEngine.ts and roomService.ts logs without exposing card values.
 */
export function extractPlayerTrailFromLogs(logs: string[], username: string): TrailOutcome[] {
  if (!username) return [];
  const prefix = `${username} `;
  const trail: TrailOutcome[] = [];

  for (const line of logs) {
    if (!line.startsWith(prefix)) continue;
    const rest = line.slice(prefix.length);
    if (rest.startsWith('猜对了 ')) {
      trail.push('hit');
    } else if (rest.startsWith('猜测 ') && rest.includes('，但是猜错了！')) {
      trail.push('miss');
    } else if (rest.startsWith('选择结束猜测')) {
      trail.push('pass');
    }
  }

  return trail;
}

/**
 * Counts player turns from an extracted trail. A turn ends on miss/pass or on the final action.
 */
export function countTurnsFromTrail(trail: TrailOutcome[], fallbackGuesses = 0): number {
  if (trail.length === 0) {
    return fallbackGuesses > 0 ? 1 : 0;
  }
  let turns = 0;
  let openTurn = false;
  for (const outcome of trail) {
    openTurn = true;
    if (outcome === 'miss' || outcome === 'pass') {
      turns += 1;
      openTurn = false;
    }
  }
  if (openTurn) turns += 1;
  return turns;
}

/**
 * Renders a compact, spoiler-free emoji grid grouped by player turn.
 */
export function formatTrailEmoji(
  trail: TrailOutcome[],
  isWinner: boolean,
  maxSymbols = 24
): string {
  const truncated = trail.length > maxSymbols;
  const slice = truncated ? trail.slice(-maxSymbols) : trail;
  const groups: string[] = [];
  let current = '';

  for (const outcome of slice) {
    const symbol = outcome === 'hit' ? '🟩' : outcome === 'miss' ? '⬛' : '⬜';
    current += symbol;
    if (outcome === 'miss' || outcome === 'pass') {
      groups.push(current);
      current = '';
    }
  }

  if (current) {
    groups.push(current);
  }

  if (groups.length === 0) {
    return isWinner ? '🏆' : '⬜';
  }

  const joined = `${truncated ? '… ' : ''}${groups.join(' · ')}`;
  return isWinner ? `${joined}🏆` : joined;
}

function normalizeOrigin(baseUrl?: string): string {
  const raw = (baseUrl || DEFAULT_SHARE_SITE_ORIGIN).trim();
  return raw.replace(/\/+$/, '');
}

function difficultyLabel(difficulty: BotDifficulty, locale: Locale): string {
  return pickLocale(locale, {
    en: difficulty === 'easy' ? 'Easy' : difficulty === 'normal' ? 'Normal' : 'Hard',
    zh: difficulty === 'easy' ? '入门' : difficulty === 'normal' ? '标准' : '困难',
    ko: difficulty === 'easy' ? '초급' : difficulty === 'normal' ? '중급' : '고급',
    ja: difficulty === 'easy' ? '初級' : difficulty === 'normal' ? '中級' : '上級',
  });
}

export interface SoloShareCardInput {
  locale: Locale;
  difficulty: BotDifficulty;
  botCount: number;
  isWinner: boolean;
  turns: number;
  correct: number;
  wrong: number;
  trail: TrailOutcome[];
  baseUrl?: string;
}

export function formatSoloShareCard(input: SoloShareCardInput): string {
  const { locale, difficulty, botCount, isWinner, turns, correct, wrong, trail, baseUrl } = input;
  const totalGuesses = correct + wrong;
  const acc = totalGuesses > 0 ? Math.round((correct / totalGuesses) * 100) : 0;
  const modeTag = `1v${botCount}`;
  const diff = difficultyLabel(difficulty, locale);
  const emoji = formatTrailEmoji(trail, isWinner);
  const path = getLocalizedGuidePath('/solo', locale);
  const url = `${normalizeOrigin(baseUrl)}${path}?ref=share_solo`;
  const effectiveTurns = turns > 0 ? turns : Math.max(1, countTurnsFromTrail(trail, totalGuesses));

  return pickLocale(locale, {
    en: [
      `Da Vinci Code Online · Solo (${diff} · ${modeTag})`,
      isWinner
        ? `Victory in ${effectiveTurns} ${effectiveTurns === 1 ? 'turn' : 'turns'}! (${correct}/${totalGuesses} · ${acc}%)`
        : `Defeated after ${effectiveTurns} ${effectiveTurns === 1 ? 'turn' : 'turns'} (${correct}/${totalGuesses} · ${acc}%)`,
      emoji,
      isWinner ? 'Can you beat it?' : 'Think you can crack the code?',
      url,
    ].join('\n'),
    zh: [
      `达芬奇密码在线版 · AI 陪练（${diff} · ${modeTag}）`,
      isWinner
        ? `${effectiveTurns} 回合获胜！（猜中 ${correct}/${totalGuesses} · ${acc}%）`
        : `坚守 ${effectiveTurns} 回合惜败（猜中 ${correct}/${totalGuesses} · ${acc}%）`,
      emoji,
      isWinner ? '来试试你能几回合破译？' : '你能识破这局 AI 的暗牌吗？',
      url,
    ].join('\n'),
    ko: [
      `다빈치코드 온라인 · AI 대전 (${diff} · ${modeTag})`,
      isWinner
        ? `${effectiveTurns}턴 만에 승리! (${correct}/${totalGuesses} · ${acc}%)`
        : `${effectiveTurns}턴 대결 종료 (${correct}/${totalGuesses} · ${acc}%)`,
      emoji,
      isWinner ? '도전해 보세요:' : '이 AI 코드를 해독할 수 있나요?',
      url,
    ].join('\n'),
    ja: [
      `アルゴ（ダ・ヴィンチ・コード）· AI対戦（${diff}・${modeTag}）`,
      isWinner
        ? `${effectiveTurns}ターンで勝利！（的中 ${correct}/${totalGuesses}・${acc}%）`
        : `${effectiveTurns}ターンで敗退（的中 ${correct}/${totalGuesses}・${acc}%）`,
      emoji,
      isWinner ? '挑戦してみませんか？' : 'このAIのコードを解読できる？',
      url,
    ].join('\n'),
  });
}

export interface MultiplayerShareCardInput {
  locale: Locale;
  playerCount: number;
  isWinner: boolean;
  turns: number;
  correct: number;
  wrong: number;
  trail: TrailOutcome[];
  baseUrl?: string;
}

export function formatMultiplayerShareCard(input: MultiplayerShareCardInput): string {
  const { locale, playerCount, isWinner, turns, correct, wrong, trail, baseUrl } = input;
  const totalGuesses = correct + wrong;
  const acc = totalGuesses > 0 ? Math.round((correct / totalGuesses) * 100) : 0;
  const emoji = formatTrailEmoji(trail, isWinner);
  const path = getLocalizedGuidePath('', locale);
  const url = `${normalizeOrigin(baseUrl)}${path}?ref=share_multi`;
  const effectiveTurns = turns > 0 ? turns : Math.max(1, countTurnsFromTrail(trail, totalGuesses));

  return pickLocale(locale, {
    en: [
      `Da Vinci Code Online · ${playerCount}P Match`,
      isWinner
        ? `Victory in ${effectiveTurns} ${effectiveTurns === 1 ? 'turn' : 'turns'}! (${correct}/${totalGuesses} · ${acc}%)`
        : `Finished after ${effectiveTurns} ${effectiveTurns === 1 ? 'turn' : 'turns'} (${correct}/${totalGuesses} · ${acc}%)`,
      emoji,
      'Play free with friends:',
      url,
    ].join('\n'),
    zh: [
      `达芬奇密码在线版 · ${playerCount} 人联机局`,
      isWinner
        ? `${effectiveTurns} 回合夺冠！（猜中 ${correct}/${totalGuesses} · ${acc}%）`
        : `对局 ${effectiveTurns} 回合（猜中 ${correct}/${totalGuesses} · ${acc}%）`,
      emoji,
      '免费在线开房对战：',
      url,
    ].join('\n'),
    ko: [
      `다빈치코드 온라인 · ${playerCount}인 실시간 대전`,
      isWinner
        ? `${effectiveTurns}턴 만에 우승! (${correct}/${totalGuesses} · ${acc}%)`
        : `${effectiveTurns}턴 대국 완료 (${correct}/${totalGuesses} · ${acc}%)`,
      emoji,
      '친구와 무료로 플레이:',
      url,
    ].join('\n'),
    ja: [
      `アルゴ（ダ・ヴィンチ・コード）· ${playerCount}人オンライン対戦`,
      isWinner
        ? `${effectiveTurns}ターンで優勝！（的中 ${correct}/${totalGuesses}・${acc}%）`
        : `${effectiveTurns}ターン対局（的中 ${correct}/${totalGuesses}・${acc}%）`,
      emoji,
      '友達と無料で対戦：',
      url,
    ].join('\n'),
  });
}

export interface DailyShareCardInput {
  locale: Locale;
  dayNumber: number;
  attempts: number;
  maxAttempts: number;
  won: boolean;
  streak: number;
  trail: Array<'hit' | 'miss'>;
  baseUrl?: string;
}

export function formatDailyShareCard(input: DailyShareCardInput): string {
  const { locale, dayNumber, attempts, maxAttempts, won, streak, trail, baseUrl } = input;
  const emoji = trail.map((item) => (item === 'hit' ? '🟩' : '⬛')).join('');
  const score = won ? `${attempts}/${maxAttempts}` : `X/${maxAttempts}`;
  const path = getLocalizedGuidePath('/daily', locale);
  const url = `${normalizeOrigin(baseUrl)}${path}?ref=share_daily`;

  return pickLocale(locale, {
    en: [
      `Da Vinci Code Daily #${dayNumber} — ${score} · Streak: ${streak}`,
      emoji || (won ? '🟩' : '⬛'),
      'Can you solve today’s deduction puzzle?',
      url,
    ].join('\n'),
    zh: [
      `达芬奇密码每日一题 #${dayNumber} — ${score} · 连胜 ${streak} 天`,
      emoji || (won ? '🟩' : '⬛'),
      '来挑战今天的唯一解推理题：',
      url,
    ].join('\n'),
    ko: [
      `다빈치코드 데일리 퍼즐 #${dayNumber} — ${score} · 연속 ${streak}일`,
      emoji || (won ? '🟩' : '⬛'),
      '오늘의 추리 퍼즐에 도전하세요:',
      url,
    ].join('\n'),
    ja: [
      `アルゴ デイリーパズル #${dayNumber} — ${score}・連続 ${streak}日`,
      emoji || (won ? '🟩' : '⬛'),
      '今日の論理パズルに挑戦：',
      url,
    ].join('\n'),
  });
}

export type ShareMethodResult = 'native_share' | 'copy' | 'cancelled' | 'failed';

/**
 * Copies plain text on desktop and invokes native Share Sheet with `{ text }` only
 * on touch mobile devices so the embedded URL is never duplicated by OS Share Sheet.
 */
export async function shareTextSafely(text: string): Promise<ShareMethodResult> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'failed';
  }

  const isTouchMobile =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  if (isTouchMobile && typeof navigator.share === 'function') {
    try {
      await navigator.share({ text });
      return 'native_share';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if native share rejects for another reason
    }
  }

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return 'copy';
    }
  } catch {
    // Fall through to textarea fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copy' : 'failed';
  } catch {
    return 'failed';
  }
}
