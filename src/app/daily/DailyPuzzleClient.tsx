'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Puzzle,
  Share2,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import {
  DAILY_MAX_ATTEMPTS,
  DEFAULT_DAILY_STORAGE,
  getDailyPuzzleForDate,
  recordDailyCompletion,
  type DailyStorageState,
} from '@/lib/dailyPuzzle';
import {
  LOCALE_HTML_LANG,
  buildLocaleRouteMap,
  getLocalizedGuidePath,
  pickLocale,
  type Locale,
  useLanguage,
} from '@/lib/i18n';
import { formatDailyShareCard, shareTextSafely } from '@/lib/shareCard';
import { playGuessMiss, playTileTap, playVictoryFanfare } from '@/lib/soundEffects';

const STORAGE_KEY = 'davinci_daily_v1';
const DAILY_ROUTE_MAP = buildLocaleRouteMap('/daily');

const KEYPAD_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, -1];

interface DailyPuzzleClientProps {
  forcedLocale?: Locale;
}

function loadDailyStorage(): DailyStorageState {
  if (typeof window === 'undefined') return DEFAULT_DAILY_STORAGE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DAILY_STORAGE;
    const parsed = JSON.parse(raw) as Partial<DailyStorageState>;
    return {
      solvedDays: parsed.solvedDays && typeof parsed.solvedDays === 'object' ? parsed.solvedDays : {},
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      lastSolvedDay: typeof parsed.lastSolvedDay === 'string' ? parsed.lastSolvedDay : null,
    };
  } catch {
    return DEFAULT_DAILY_STORAGE;
  }
}

function saveDailyStorage(next: DailyStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

function formatUtcCountdown(nowMs: number): string {
  const nextUtc = Date.UTC(
    new Date(nowMs).getUTCFullYear(),
    new Date(nowMs).getUTCMonth(),
    new Date(nowMs).getUTCDate() + 1,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextUtc - nowMs) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function DailyPuzzleClient({ forcedLocale }: DailyPuzzleClientProps) {
  const { lang, setLang } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const activeLocale: Locale = forcedLocale ?? lang;
  const htmlLang = LOCALE_HTML_LANG[activeLocale];

  const t = React.useCallback(
    <T,>(en: T, zh: T, ko: T, ja: T): T => pickLocale(activeLocale, { en, zh, ko, ja }),
    [activeLocale]
  );

  React.useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = htmlLang;
      if (lang !== forcedLocale) setLang(forcedLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedLocale]);

  // Hydration-safe date & storage loading
  const [mounted, setMounted] = React.useState(false);
  const [nowMs, setNowMs] = React.useState<number | null>(null);
  const [storage, setStorage] = React.useState<DailyStorageState>(DEFAULT_DAILY_STORAGE);
  const [selectedValue, setSelectedValue] = React.useState<number | null>(null);
  const [feedback, setFeedback] = React.useState<string>('');
  const [shareCopied, setShareCopied] = React.useState(false);
  const shareTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    setMounted(true);
    setNowMs(Date.now());
    setStorage(loadDailyStorage());
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(timer);
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, []);

  const selection = React.useMemo(
    () => (nowMs !== null ? getDailyPuzzleForDate(nowMs) : null),
    [nowMs]
  );

  const dayRecord = selection ? storage.solvedDays[selection.dayKey] : undefined;
  const trail = dayRecord?.trail ?? [];
  const attemptsUsed = trail.length;
  const isSolved = Boolean(dayRecord?.won);
  const isFailed = Boolean(dayRecord && !dayRecord.won && attemptsUsed >= DAILY_MAX_ATTEMPTS);
  const isFinished = isSolved || isFailed;
  const attemptsLeft = Math.max(0, DAILY_MAX_ATTEMPTS - attemptsUsed);

  const formatValueLabel = (value: number): string => {
    if (value === -1) return t('Wildcard (-)', '百搭 (-)', '조커 (-)', 'ジョーカー (-)');
    return String(value);
  };

  const handleSubmitGuess = () => {
    if (!selection || isFinished || selectedValue === null) return;
    const { dayNumber, dayKey, puzzle } = selection;
    const correct = selectedValue === puzzle.answer;
    const nextTrail: Array<'hit' | 'miss'> = [...trail, correct ? 'hit' : 'miss'];
    const completed = correct || nextTrail.length >= DAILY_MAX_ATTEMPTS;

    trackEvent('daily_puzzle_attempt', {
      dayNumber,
      attempt: nextTrail.length,
      correct,
    });

    if (completed) {
      const updated = recordDailyCompletion(storage, dayKey, correct, nextTrail);
      setStorage(updated);
      saveDailyStorage(updated);
      trackEvent('daily_puzzle_complete', {
        dayNumber,
        won: correct,
        attempts: nextTrail.length,
        streak: updated.streak,
      });
      if (correct) {
        playVictoryFanfare();
        setFeedback('');
      } else {
        playGuessMiss();
        setFeedback('');
      }
    } else {
      const updated: DailyStorageState = {
        ...storage,
        solvedDays: {
          ...storage.solvedDays,
          [dayKey]: { attempts: nextTrail.length, won: false, trail: nextTrail },
        },
      };
      setStorage(updated);
      saveDailyStorage(updated);
      playGuessMiss();
      const remaining = DAILY_MAX_ATTEMPTS - nextTrail.length;
      setFeedback(
        t(
          `Not consistent with all rules — ${remaining} ${remaining === 1 ? 'try' : 'tries'} left.`,
          `与已知规则或线索不符，还剩 ${remaining} 次机会。`,
          `규칙 또는 단서와 일치하지 않습니다. 남은 기회: ${remaining}회`,
          `ルールまたは手がかりと矛盾します。残り ${remaining} 回`
        )
      );
    }
    setSelectedValue(null);
  };

  const handleShareDaily = async () => {
    if (!selection || !isFinished) return;
    const text = formatDailyShareCard({
      locale: activeLocale,
      dayNumber: selection.dayNumber,
      attempts: attemptsUsed,
      maxAttempts: DAILY_MAX_ATTEMPTS,
      won: isSolved,
      streak: storage.streak,
      trail,
    });
    const method = await shareTextSafely(text);
    if (method === 'copy' || method === 'native_share') {
      trackEvent('daily_share_result', {
        locale: activeLocale,
        dayNumber: selection.dayNumber,
        won: isSolved,
        method,
      });
      playTileTap();
      if (method === 'copy') {
        setShareCopied(true);
        if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
        shareTimerRef.current = setTimeout(() => setShareCopied(false), 2200);
      }
    }
  };

  const copy = selection?.puzzle.copy[activeLocale];
  const countdown = nowMs !== null ? formatUtcCountdown(nowMs) : '--:--:--';
  const targetTile = selection?.puzzle.rack[selection.puzzle.targetIndex];
  const targetColorLabel =
    targetTile?.color === 'black'
      ? t('Black', '黑牌', '검은색', '黒')
      : t('White', '白牌', '흰색', '白');

  const homeHref = getLocalizedGuidePath('', activeLocale);
  const soloHref = getLocalizedGuidePath('/solo', activeLocale);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', activeLocale);

  return (
    <div
      lang={htmlLang}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">
                {t('Lobby', '大厅', '로비', 'ロビー')}
              </span>
            </Link>
            <div className="h-5 w-px bg-border/80 hidden sm:block" />
            <Link href={homeHref} className="flex items-center gap-2 min-w-0">
              <BrandMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
              <span className="font-display text-sm sm:text-base font-bold tracking-tight truncate">
                {t('Daily Deduction Puzzle', '每日推理挑战', '데일리 추리 퍼즐', 'デイリー推理パズル')}
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <LanguageToggleButton routeMap={DAILY_ROUTE_MAP} compact />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-6">
        {/* Hero Header */}
        <section className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass-soft/65 border border-brass/40 text-brass text-xs font-display font-bold uppercase tracking-wider">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>
              {selection
                ? t(
                    `Puzzle #${selection.dayNumber} · ${selection.dayKey} UTC`,
                    `第 #${selection.dayNumber} 期 · ${selection.dayKey} UTC`,
                    `퍼즐 #${selection.dayNumber} · ${selection.dayKey} UTC`,
                    `パズル #${selection.dayNumber} · ${selection.dayKey} UTC`
                  )
                : t('Daily 26-Tile Logic Challenge', '每日 26 张双百搭唯一解挑战', '매일 26타일 유일해 추리', '毎日26枚・一意解パズル')}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
            {t(
              'Today’s Da Vinci Code Daily Puzzle',
              '《达芬奇密码》每日一题',
              '다빈치코드 오늘의 추리 퍼즐',
              'アルゴ 今日の論理推理パズル'
            )}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            {t(
              'Every puzzle is verified by an exhaustive 26-tile solver to have exactly ONE legal answer under Black-left-of-White and dual wildcard (-) rules. Zero guessing needed.',
              '每道题均经 26 张双百搭穷举求解器校验，保证在「升序 + 同号黑左白右 + 双百搭」规则下有且仅有 1 个唯一解，零靠蒙纯逻辑。',
              '모든 문제는 26타일 쌍조커(-) 전수 검증기를 통해 오직 단 하나의 정답만 존재하도록 증명된 순수 논리 퍼즐입니다.',
              '全問が26枚ジョーカー(-)対応の検証プログラムで「一意解」であることが証明された、勘に頼らない純粋論理パズルです。'
            )}
          </p>

          {/* Compact Streak & Countdown Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface/90 border border-border/80 text-xs font-semibold tabular-nums">
              <Flame className="w-3.5 h-3.5 text-brass" />
              <span>
                {t(`Streak: ${storage.streak}`, `当前连胜：${storage.streak} 天`, `연속 ${storage.streak}일`, `連続 ${storage.streak}日`)}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface/90 border border-border/80 text-xs font-semibold tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-jade" />
              <span>
                {t(`Best: ${storage.bestStreak}`, `最高连胜：${storage.bestStreak} 天`, `최고 ${storage.bestStreak}일`, `最高 ${storage.bestStreak}日`)}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface/90 border border-border/80 text-xs font-semibold text-muted-foreground tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {t(`Next: ${countdown}`, `下期倒计时：${countdown}`, `다음 문제: ${countdown}`, `次回更新: ${countdown}`)}
              </span>
            </div>
          </div>
        </section>

        {/* Interactive Puzzle Board */}
        <motion.section
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="salon-panel rounded-3xl p-5 sm:p-7 space-y-6"
        >
          {!mounted || !selection || !copy || !targetTile ? (
            <div className="py-16 text-center text-sm text-muted-foreground">
              {t('Loading today’s verified puzzle…', '正在加载今日题目…', '오늘의 퍼즐 불러오는 중…', '今日のパズルを読み込み中…')}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3.5">
                <div>
                  <div className="text-xs font-semibold text-jade">{copy.difficulty}</div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-foreground mt-0.5">
                    {copy.title}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5" aria-label={t('Attempts remaining', '剩余次数', '남은 기회', '残り回数')}>
                  {Array.from({ length: DAILY_MAX_ATTEMPTS }).map((_, idx) => {
                    const outcome = trail[idx];
                    return (
                      <span
                        key={idx}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border text-xs font-bold ${
                          outcome === 'hit'
                            ? 'bg-jade border-jade text-jade-foreground'
                            : outcome === 'miss'
                              ? 'bg-destructive/90 border-destructive text-white'
                              : 'bg-surface-subtle border-border text-muted-foreground'
                        }`}
                      >
                        {outcome === 'hit' ? '✓' : outcome === 'miss' ? '×' : idx + 1}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* 3D Tile Rack */}
              <div className="baize-felt rounded-2xl p-5 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4 pt-2 pb-1">
                  {selection.puzzle.rack.map((tile, idx) => {
                    const isTargetSlot = idx === selection.puzzle.targetIndex;
                    const revealSlot = !isTargetSlot || isFinished;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-2">
                        <div className={isTargetSlot && !isFinished ? 'ring-2 ring-jade ring-offset-4 ring-offset-surface rounded-xl' : ''}>
                          <GameTile
                            color={tile.color}
                            value={revealSlot ? tile.value : null}
                            revealed={revealSlot}
                            animateReveal={isTargetSlot && isFinished}
                            size="md"
                            slotNumber={idx + 1}
                            showCornerSuit={false}
                            forcedLocale={activeLocale}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-bold ${
                            isTargetSlot ? 'text-jade' : 'text-muted-foreground'
                          }`}
                        >
                          {isTargetSlot
                            ? t(`Slot #${idx + 1} (?)`, `第 ${idx + 1} 格 (?)`, `${idx + 1}번 (?)`, `${idx + 1}番 (?)`)
                            : `#${idx + 1}`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Public Clues */}
                <div className="rounded-xl bg-surface/85 border border-border/80 p-3.5 sm:p-4 space-y-2.5 text-sm">
                  <div className="font-bold text-foreground flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-brass shrink-0" />
                    <span>{t('Public Clues', '公开线索', '공개 단서', '公開されている手がかり')}</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{copy.clue}</p>

                  {(selection.puzzle.knownTaken.length > 0 || selection.puzzle.missedOnTarget.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {selection.puzzle.knownTaken.map((kt, idx) => (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            kt.color === 'black'
                              ? 'bg-slate-900 text-slate-100 border-slate-700'
                              : 'bg-white text-slate-900 border-slate-300'
                          }`}
                        >
                          <span>
                            {kt.color === 'black' ? t('Black', '黑', '흑', '黒') : t('White', '白', '백', '白')}{' '}
                            {kt.value === -1 ? '-' : kt.value}
                          </span>
                          <span className="opacity-70">{t('taken', '已现身', '제외', '既出')}</span>
                        </span>
                      ))}
                      {selection.puzzle.missedOnTarget.map((val, idx) => (
                        <span
                          key={`miss-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-destructive/15 text-destructive border border-destructive/30 line-through"
                        >
                          {t(`Slot #${selection.puzzle.targetIndex + 1} ≠ ${val === -1 ? '-' : val}`, `第 ${selection.puzzle.targetIndex + 1} 格 ≠ ${val === -1 ? '-' : val}`, `${selection.puzzle.targetIndex + 1}번 ≠ ${val === -1 ? '-' : val}`, `${selection.puzzle.targetIndex + 1}番 ≠ ${val === -1 ? '-' : val}`)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Keypad or Result Panel */}
              {!isFinished ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="font-semibold text-foreground">
                      {t(
                        `What is the hidden ${targetColorLabel} tile in Slot #${selection.puzzle.targetIndex + 1}?`,
                        `第 ${selection.puzzle.targetIndex + 1} 格的${targetColorLabel}究竟是什么？`,
                        `${selection.puzzle.targetIndex + 1}번 자리의 ${targetColorLabel} 타일은 무엇인가요?`,
                        `${selection.puzzle.targetIndex + 1}番目の${targetColorLabel}カードは何ですか？`
                      )}
                    </p>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {t(`${attemptsLeft} tries left`, `剩余 ${attemptsLeft} 次`, `남은 기회 ${attemptsLeft}회`, `残り ${attemptsLeft} 回`)}
                    </span>
                  </div>

                  {/* Neutral 0–11 + Wildcard (-) keypad */}
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
                    {KEYPAD_VALUES.map((val) => {
                      const active = selectedValue === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => {
                            playTileTap();
                            setSelectedValue(val);
                          }}
                          className={`h-11 rounded-xl font-display font-bold text-sm border transition-colors ${
                            val === -1 ? 'col-span-2 sm:col-span-2' : ''
                          } ${
                            active
                              ? 'bg-jade text-jade-foreground border-jade shadow-sm'
                              : 'bg-surface-subtle hover:bg-surface border-border text-foreground'
                          }`}
                        >
                          {val === -1 ? t('Wildcard (-)', '百搭 (-)', '조커 (-)', 'ジョーカー (-)') : val}
                        </button>
                      );
                    })}
                  </div>

                  {feedback && (
                    <div className="flex items-center gap-2 rounded-xl bg-destructive/12 border border-destructive/30 px-3.5 py-2.5 text-sm text-destructive font-medium">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>{feedback}</span>
                    </div>
                  )}

                  <Button
                    type="button"
                    disabled={selectedValue === null}
                    onClick={handleSubmitGuess}
                    className="w-full h-11 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-display font-bold text-sm"
                  >
                    {selectedValue === null
                      ? t('Select a Value to Submit', '请选择数字或百搭后提交', '숫자 또는 조커를 선택하세요', '数字またはジョーカーを選択')
                      : t(
                          `Submit: ${targetColorLabel} ${formatValueLabel(selectedValue)}`,
                          `确认提交：${targetColorLabel} ${formatValueLabel(selectedValue)}`,
                          `제출하기: ${targetColorLabel} ${formatValueLabel(selectedValue)}`,
                          `確定する：${targetColorLabel} ${formatValueLabel(selectedValue)}`
                        )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${
                      isSolved
                        ? 'bg-jade-soft/45 border-jade/45'
                        : 'bg-destructive/10 border-destructive/35'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-display font-bold text-base sm:text-lg">
                      {isSolved ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-jade shrink-0" />
                          <span>
                            {t(
                              `Solved in ${attemptsUsed}/${DAILY_MAX_ATTEMPTS}! Answer: ${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `破译成功（${attemptsUsed}/${DAILY_MAX_ATTEMPTS}）！答案：${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `${attemptsUsed}/${DAILY_MAX_ATTEMPTS}만에 해독! 정답: ${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `${attemptsUsed}/${DAILY_MAX_ATTEMPTS}で解読！正解：${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-destructive shrink-0" />
                          <span>
                            {t(
                              `Out of tries — Answer: ${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `机会已用完，正确答案为：${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `기회 소진 — 정답: ${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`,
                              `回数終了 — 正解：${targetColorLabel} ${formatValueLabel(selection.puzzle.answer)}`
                            )}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">{copy.proof}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Button
                      type="button"
                      onClick={handleShareDaily}
                      className="h-11 rounded-xl bg-brass hover:bg-brass/90 text-brass-foreground font-display font-bold text-sm gap-2"
                    >
                      {shareCopied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t('Result Copied!', '已复制成绩！', '기록 복사됨!', '結果をコピーしました！')}</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" />
                          <span>{t('Share Today’s Result', '分享今日成绩', '오늘의 기록 공유', '今日の結果をシェア')}</span>
                        </>
                      )}
                    </Button>

                    <Button
                      asChild
                      variant="outline"
                      className="h-11 rounded-xl font-display font-bold text-sm border-jade/50 text-jade hover:bg-jade-soft/50 gap-2"
                    >
                      <Link href={soloHref}>
                        <Bot className="w-4 h-4" />
                        <span>{t('Play Solo vs AI Now', '再来一局单人 AI 对战', 'AI 봇과 한 판 더', 'AIと一戦プレイ')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.section>

        {/* Evergreen Rules / SEO Copy (no spoiler answers) */}
        <section className="salon-panel rounded-2xl p-5 sm:p-6 space-y-3 text-sm text-muted-foreground leading-relaxed">
          <h2 className="font-display text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
            <Puzzle className="w-4 h-4 text-jade" />
            <span>
              {t(
                'How the Daily Deduction Puzzle Works',
                '每日一题规则说明',
                '데일리 추리 퍼즐 진행 방식',
                'デイリー論理パズルのルール'
              )}
            </span>
          </h2>
          <p>
            {t(
              'Every Da Vinci Code (Coda / Algo) rack contains black tiles 0–11, white tiles 0–11, and two wildcards (-). Standard numbers strictly ascend left-to-right; on equal numbers, Black always sits to the left of White. Wildcards (-) can sit in any gap.',
              '《达芬奇密码》（Coda / Algo）使用黑 0–11、白 0–11 与黑白各一张百搭（-），共 26 张牌。普通牌严格从左到右升序排列，同号时黑牌在白牌左侧；百搭牌可以插入任意空隙。',
              '다빈치코드(코다 / 알고)는 흑·백 0~11과 흑·백 조커(-) 각 1장으로 구성된 26타일 게임입니다. 일반 숫자는 왼쪽에서 오른쪽으로 오름차순 정렬되며, 동수일 때는 검은색이 흰색 왼쪽에 놓입니다. 조커는 어느 위치에도 놓을 수 있습니다.',
              'アルゴ（ダ・ヴィンチ・コード）は黒・白0〜11と黒・白ジョーカー(-)各1枚の全26枚で構成されます。通常数字は左から右へ昇順に並び、同数字は黒が左・白が右です。ジョーカーはどこにでも配置できます。'
            )}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={puzzlesHref} className="text-jade font-semibold hover:underline underline-offset-4">
              {t('Browse 5 Worked Practice Puzzles →', '查看 5 道静态精讲题库 →', '실전 해설 문제 5선 보기 →', '解説付き演習パズル5問へ →')}
            </Link>
            <Link href={soloHref} className="text-foreground font-semibold hover:text-jade transition-colors">
              {t('Solo vs AI Practice →', '单人 AI 陪练 →', 'AI 대전 연습 →', 'AI対戦で練習 →')}
            </Link>
            <Link href={homeHref} className="text-foreground font-semibold hover:text-jade transition-colors">
              {t('Online Multiplayer Lobby →', '联机对战大厅 →', '온라인 멀티 로비 →', 'オンライン対戦ロビー →')}
            </Link>
          </div>
        </section>
      </main>

      <Footer forcedLocale={activeLocale} currentGuideRoute="/daily" />
    </div>
  );
}
