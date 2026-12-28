'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Flag,
  Flame,
  Globe,
  HelpCircle,
  Moon,
  MoreHorizontal,
  Play,
  RotateCcw,
  ScrollText,
  Settings2,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/BrandMark';
import Footer from '@/components/Footer';
import { GameTile } from '@/components/GameTile';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { TileStackButton } from '@/components/room/TileStackButton';
import { LogEntryCard } from '@/components/room/LogEntryCard';
import { VictoryParticles } from '@/components/room/VictoryParticles';
import { Card as GameCard, getCardDisplayValue } from '@/lib/gameLogic';
import {
  BotDifficulty,
  chooseBotDrawColor,
  chooseBotGuess,
  shouldBotContinueGuessing,
} from '@/lib/botAi';
import {
  BOT_ROSTER,
  SoloMatchState,
  buildBotPublicView,
  createSoloMatch,
  soloConfirmSetup,
  soloDraw,
  soloGuess,
  soloPass,
  soloRepositionJoker,
  soloSurrender,
} from '@/lib/soloEngine';
import {
  LOCALE_HTML_LANG,
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  buildLocaleRouteMap,
  getLocalizedGuidePath,
  pickLocale,
  translateServerLog,
  type Locale,
  useLanguage,
} from '@/lib/i18n';
import { SOLO_FAQ_ITEMS } from '@/lib/seo';
import { trackEvent } from '@/lib/analytics';
import {
  countTurnsFromTrail,
  extractPlayerTrailFromLogs,
  formatSoloShareCard,
  shareTextSafely,
} from '@/lib/shareCard';
import { useTheme } from '@/lib/useTheme';
import {
  isSoundMuted,
  playGuessHit,
  playGuessMiss,
  playTileDraw,
  playTileTap,
  playTurnAlert,
  playVictoryFanfare,
  toggleSoundMuted,
} from '@/lib/soundEffects';

export interface SoloClientProps {
  forcedLocale?: Locale;
}

const SOLO_ROUTE_MAP = buildLocaleRouteMap('/solo');

const BOT_COUNT_OPTIONS: Array<{ count: 1 | 2 | 3; label: string }> = [
  { count: 1, label: '1v1' },
  { count: 2, label: '1v2' },
  { count: 3, label: '1v3' },
];

const DIFFICULTY_OPTIONS: BotDifficulty[] = ['easy', 'normal', 'hard'];

const PREVIEW_TILES: Array<{ color: 'black' | 'white'; value: number; revealed?: boolean }> = [
  { color: 'black', value: 1, revealed: true },
  { color: 'white', value: 4, revealed: true },
  { color: 'black', value: 7, revealed: false },
  { color: 'white', value: -1, revealed: true },
  { color: 'white', value: 10, revealed: true },
];

export default function SoloClient({ forcedLocale }: SoloClientProps) {
  const { lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const activeLocale: Locale = forcedLocale ?? lang;
  const htmlLang = LOCALE_HTML_LANG[activeLocale];
  const t = React.useCallback(
    <T,>(en: T, zh: T, ko: T, ja: T): T => pickLocale(activeLocale, { en, zh, ko, ja }),
    [activeLocale]
  );

  // Sync document lang & context locale on statically localized routes so child widgets match
  React.useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = LOCALE_HTML_LANG[forcedLocale];
      if (lang !== forcedLocale) {
        setLang(forcedLocale);
      }
    }
    // Intentionally sync only when forcedLocale mounts/changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedLocale]);

  // Sound mute state (SSR-safe hydration sync)
  const [soundMuted, setSoundMutedState] = React.useState(false);
  React.useEffect(() => {
    setSoundMutedState(isSoundMuted());
  }, []);

  const handleToggleSound = React.useCallback(() => {
    const nextMuted = toggleSoundMuted();
    setSoundMutedState(nextMuted);
    if (!nextMuted) {
      playTileTap();
    }
  }, []);

  // Pre-match configuration
  const [botCount, setBotCount] = React.useState<1 | 2 | 3>(1);
  const [difficulty, setDifficulty] = React.useState<BotDifficulty>('normal');
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);

  // Active match state
  const [match, setMatch] = React.useState<SoloMatchState | null>(null);
  const matchGenerationRef = React.useRef(0);
  const settledGenerationRef = React.useRef<number | null>(null);

  // Tabletop interactive UI states
  const [guessTarget, setGuessTarget] = React.useState<{
    username: string;
    cardId: string;
    cardIndex: number;
    color: 'black' | 'white';
  } | null>(null);
  const [guessValue, setGuessValue] = React.useState('');
  const [selectedJokerCard, setSelectedJokerCard] = React.useState<GameCard | null>(null);
  const [surrenderModalOpen, setSurrenderModalOpen] = React.useState(false);
  const [scoresOpen, setScoresOpen] = React.useState(false);
  const [rulesOpen, setRulesOpen] = React.useState(false);
  const [mobileLogOpen, setMobileLogOpen] = React.useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = React.useState(false);
  const [settlementDismissed, setSettlementDismissed] = React.useState(false);
  const [shareCopied, setShareCopied] = React.useState(false);
  const shareResetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Transient feedback & streak
  const [guessNotification, setGuessNotification] = React.useState<{
    text: string;
    kind: 'hit' | 'miss' | 'info';
  } | null>(null);
  const notificationTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [guessStreak, setGuessStreak] = React.useState(0);
  const guessStreakRef = React.useRef(0);
  const [tileFeedbackMap, setTileFeedbackMap] = React.useState<Record<string, 'hit' | 'miss'>>({});
  const feedbackTimersRef = React.useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Scroll refs
  const desktopLogRef = React.useRef<HTMLDivElement>(null);
  const mobileLogRef = React.useRef<HTMLDivElement>(null);
  const desktopCardRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const mobileCardRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const guessPreviewTileRef = React.useRef<HTMLDivElement | null>(null);
  const lastScrolledDrawnIdRef = React.useRef<string | null>(null);
  const prevIsMyTurnRef = React.useRef<boolean | null>(null);

  const showGuessBanner = React.useCallback(
    (text: string, kind: 'hit' | 'miss' | 'info') => {
      setGuessNotification({ text, kind });
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }
      notificationTimerRef.current = setTimeout(() => {
        setGuessNotification(null);
        notificationTimerRef.current = null;
      }, 4200);
    },
    []
  );

  const scheduleTileFeedback = React.useCallback((cardIds: string[], kind: 'hit' | 'miss') => {
    if (cardIds.length === 0) return;
    setTileFeedbackMap((prev) => {
      const next = { ...prev };
      cardIds.forEach((id) => {
        next[id] = kind;
      });
      return next;
    });
    cardIds.forEach((id) => {
      if (feedbackTimersRef.current[id]) {
        clearTimeout(feedbackTimersRef.current[id]);
      }
      feedbackTimersRef.current[id] = setTimeout(() => {
        setTileFeedbackMap((prev) => {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
        delete feedbackTimersRef.current[id];
      }, 900);
    });
  }, []);

  const clearTransientTimers = React.useCallback(() => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }
    Object.values(feedbackTimersRef.current).forEach((timer) => clearTimeout(timer));
    feedbackTimersRef.current = {};
  }, []);

  React.useEffect(() => {
    return () => {
      clearTransientTimers();
    };
  }, [clearTransientTimers]);

  // Start or restart a solo match cleanly
  const startNewMatch = React.useCallback(
    (nextBotCount: 1 | 2 | 3, nextDifficulty: BotDifficulty) => {
      playTileTap();
      matchGenerationRef.current += 1;
      settledGenerationRef.current = null;
      clearTransientTimers();

      const humanName = pickLocale(activeLocale, {
        en: 'You',
        zh: '你',
        ko: '나',
        ja: 'あなた',
      });

      const fresh = createSoloMatch({
        humanUsername: humanName,
        botCount: nextBotCount,
        difficulty: nextDifficulty,
      });

      setGuessTarget(null);
      setGuessValue('');
      setSurrenderModalOpen(false);
      setScoresOpen(false);
      setMobileLogOpen(false);
      setMobileMoreOpen(false);
      setSettlementDismissed(false);
      setGuessNotification(null);
      setTileFeedbackMap({});
      guessStreakRef.current = 0;
      setGuessStreak(0);
      prevIsMyTurnRef.current = null;
      lastScrolledDrawnIdRef.current = null;

      // Auto-prompt opening Wildcard (-) placement if human received one
      const openingJoker = (fresh.game.hands[humanName] || []).find((c) => c.value === -1) || null;
      setSelectedJokerCard(openingJoker);

      setMatch(fresh);
      trackEvent('solo_match_start', {
        botCount: nextBotCount,
        difficulty: nextDifficulty,
      });
    },
    [activeLocale, clearTransientTimers]
  );

  const returnToSetup = React.useCallback(() => {
    playTileTap();
    matchGenerationRef.current += 1;
    clearTransientTimers();
    setMatch(null);
    setGuessTarget(null);
    setGuessValue('');
    setSelectedJokerCard(null);
    setSurrenderModalOpen(false);
    setScoresOpen(false);
    setMobileLogOpen(false);
    setMobileMoreOpen(false);
    setSettlementDismissed(false);
    setGuessNotification(null);
    setTileFeedbackMap({});
    guessStreakRef.current = 0;
    setGuessStreak(0);
  }, [clearTransientTimers]);

  // Auto-scroll battle logs to newest entry
  React.useEffect(() => {
    [desktopLogRef.current, mobileLogRef.current].forEach((el) => {
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [match?.game.logs.length, mobileLogOpen]);

  // Auto-scroll newly drawn human tile into view
  React.useEffect(() => {
    if (!match) return;
    const drawnId = match.game.lastDrawnCard?.id;
    if (!drawnId || drawnId === lastScrolledDrawnIdRef.current) return;
    if (match.game.currentTurn !== match.humanUsername) return;
    lastScrolledDrawnIdRef.current = drawnId;

    const timer = setTimeout(() => {
      const behavior: ScrollBehavior = shouldReduceMotion ? 'auto' : 'smooth';
      [desktopCardRefs.current[drawnId], mobileCardRefs.current[drawnId]].forEach((el) => {
        if (el && el.offsetParent !== null) {
          el.scrollIntoView({ behavior, inline: 'center', block: 'nearest' });
        }
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [match, shouldReduceMotion]);

  // Center target tile inside guess modal neighbor preview
  React.useEffect(() => {
    if (!guessTarget?.cardId) return;
    const timer = setTimeout(() => {
      guessPreviewTileRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }, 60);
    return () => clearTimeout(timer);
  }, [guessTarget?.cardId, shouldReduceMotion]);

  // Escape key closes open modals/drawers
  React.useEffect(() => {
    if (
      !guessTarget &&
      !surrenderModalOpen &&
      !selectedJokerCard &&
      !scoresOpen &&
      !rulesOpen &&
      !mobileLogOpen &&
      !mobileMoreOpen
    ) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setGuessTarget(null);
      setGuessValue('');
      setSurrenderModalOpen(false);
      setSelectedJokerCard(null);
      setScoresOpen(false);
      setRulesOpen(false);
      setMobileLogOpen(false);
      setMobileMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    guessTarget,
    surrenderModalOpen,
    selectedJokerCard,
    scoresOpen,
    rulesOpen,
    mobileLogOpen,
    mobileMoreOpen,
  ]);

  // Play gentle turn alert when turn hands back to human
  React.useEffect(() => {
    if (!match) {
      prevIsMyTurnRef.current = null;
      return;
    }
    const { game, humanUsername } = match;
    if (game.winner || game.turnStatus === 'ended' || game.turnStatus === 'setup') {
      prevIsMyTurnRef.current = null;
      return;
    }
    const nowMyTurn = game.currentTurn === humanUsername;
    if (prevIsMyTurnRef.current === false && nowMyTurn) {
      playTurnAlert();
    }
    prevIsMyTurnRef.current = nowMyTurn;
  }, [match]);

  // Reset streak whenever turn changes away from guessing_again
  React.useEffect(() => {
    if (!match) return;
    const status = match.game.turnStatus;
    if (status === 'drawing' || status === 'setup' || status === 'ended') {
      guessStreakRef.current = 0;
      setGuessStreak(0);
    }
  }, [match?.game.currentTurn, match?.game.turnStatus, match]);

  // Trigger Victory fanfare & analytics once per completed solo match
  React.useEffect(() => {
    if (!match) return;
    const { game, humanUsername } = match;
    if (!game.winner && game.turnStatus !== 'ended') return;
    const currentGen = matchGenerationRef.current;
    if (settledGenerationRef.current === currentGen) return;
    settledGenerationRef.current = currentGen;

    const isWinner = game.winner === humanUsername;
    const activeBotCount = match.players.filter((p) => p.isBot).length;
    trackEvent('solo_match_finish', {
      isWinner,
      botCount: activeBotCount,
      difficulty: match.difficulty,
    });
    if (isWinner) {
      playVictoryFanfare();
    }
  }, [match]);

  React.useEffect(() => {
    return () => {
      if (shareResetTimerRef.current) {
        clearTimeout(shareResetTimerRef.current);
      }
    };
  }, []);

  const handleShareResult = React.useCallback(async () => {
    if (!match) return;
    const { game, humanUsername } = match;
    const isWinner = game.winner === humanUsername;
    const stat = game.killStats?.[humanUsername] || { correct: 0, wrong: 0 };
    const trail = extractPlayerTrailFromLogs(game.logs, humanUsername);
    const turns = countTurnsFromTrail(trail, stat.correct + stat.wrong);
    const activeBotCount = match.players.filter((p) => p.isBot).length;

    const text = formatSoloShareCard({
      locale: activeLocale,
      difficulty: match.difficulty,
      botCount: activeBotCount,
      isWinner,
      turns,
      correct: stat.correct,
      wrong: stat.wrong,
      trail,
    });

    const result = await shareTextSafely(text);
    if (result === 'copy' || result === 'native_share') {
      trackEvent('solo_share_result', {
        locale: activeLocale,
        difficulty: match.difficulty,
        botCount: activeBotCount,
        outcome: isWinner ? 'win' : 'loss',
        method: result,
      });
      playTileTap();
      if (result === 'copy') {
        setShareCopied(true);
        if (shareResetTimerRef.current) clearTimeout(shareResetTimerRef.current);
        shareResetTimerRef.current = setTimeout(() => setShareCopied(false), 2200);
      }
    }
  }, [activeLocale, match]);

  // Sequential, fair AI bot turn runner with generation guard & cleanup
  React.useEffect(() => {
    if (!match) return;
    const { game } = match;
    if (game.winner || game.turnStatus === 'setup' || game.turnStatus === 'ended') return;

    const activePlayer = match.players.find((p) => p.username === game.currentTurn);
    if (!activePlayer?.isBot) return;

    const botUsername = activePlayer.username;
    const gen = matchGenerationRef.current;

    if (game.turnStatus === 'drawing') {
      const timer = setTimeout(() => {
        if (matchGenerationRef.current !== gen) return;
        const view = buildBotPublicView(match, botUsername);
        const chosenColor = chooseBotDrawColor(view, match.difficulty);
        const nextState = soloDraw(match, botUsername, chosenColor ?? 'black');
        if (chosenColor) {
          playTileDraw();
        }
        setMatch(nextState);
      }, 750);
      return () => clearTimeout(timer);
    }

    if (game.turnStatus === 'guessing') {
      const timer = setTimeout(() => {
        if (matchGenerationRef.current !== gen) return;
        const view = buildBotPublicView(match, botUsername);
        const decision = chooseBotGuess(view, match.difficulty);
        if (!decision) return;

        const { nextState, outcome, revealedCardId } = soloGuess(
          match,
          botUsername,
          decision.targetUsername,
          decision.tileToken,
          decision.guessValue
        );

        const latestGuessLog = [...nextState.game.logs]
          .reverse()
          .find((l) => l.includes('猜'));

        if (outcome === 'hit') {
          const nextStreak = guessStreakRef.current + 1;
          guessStreakRef.current = nextStreak;
          setGuessStreak(nextStreak);
          playGuessHit(nextStreak);
          if (revealedCardId) scheduleTileFeedback([revealedCardId], 'hit');
          if (latestGuessLog) showGuessBanner(latestGuessLog, 'hit');
        } else {
          guessStreakRef.current = 0;
          setGuessStreak(0);
          playGuessMiss();
          if (revealedCardId) scheduleTileFeedback([revealedCardId], 'miss');
          if (latestGuessLog) showGuessBanner(latestGuessLog, 'miss');
        }

        setMatch(nextState);
      }, 950);
      return () => clearTimeout(timer);
    }

    if (game.turnStatus === 'guessing_again') {
      const timer = setTimeout(() => {
        if (matchGenerationRef.current !== gen) return;
        const view = buildBotPublicView(match, botUsername);
        const shouldContinue = shouldBotContinueGuessing(view, match.difficulty);

        if (shouldContinue) {
          const decision = chooseBotGuess(view, match.difficulty);
          if (decision) {
            const { nextState, outcome, revealedCardId } = soloGuess(
              match,
              botUsername,
              decision.targetUsername,
              decision.tileToken,
              decision.guessValue
            );

            const latestGuessLog = [...nextState.game.logs]
              .reverse()
              .find((l) => l.includes('猜'));

            if (outcome === 'hit') {
              const nextStreak = guessStreakRef.current + 1;
              guessStreakRef.current = nextStreak;
              setGuessStreak(nextStreak);
              playGuessHit(nextStreak);
              if (revealedCardId) scheduleTileFeedback([revealedCardId], 'hit');
              if (latestGuessLog) showGuessBanner(latestGuessLog, 'hit');
            } else {
              guessStreakRef.current = 0;
              setGuessStreak(0);
              playGuessMiss();
              if (revealedCardId) scheduleTileFeedback([revealedCardId], 'miss');
              if (latestGuessLog) showGuessBanner(latestGuessLog, 'miss');
            }

            setMatch(nextState);
            return;
          }
        }

        const passedState = soloPass(match, botUsername);
        playTileTap();
        setMatch(passedState);
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [match, scheduleTileFeedback, showGuessBanner]);

  // --- Human Actions ---
  const handleConfirmSetup = React.useCallback(() => {
    if (!match) return;
    playTileTap();
    setSelectedJokerCard(null);
    setMatch((prev) => (prev ? soloConfirmSetup(prev, prev.humanUsername) : prev));
  }, [match]);

  const handleRepositionJoker = React.useCallback((cardId: string, slotIndex: number) => {
    playTileTap();
    setMatch((prev) =>
      prev ? soloRepositionJoker(prev, prev.humanUsername, cardId, slotIndex) : prev
    );
    setSelectedJokerCard(null);
  }, []);

  const handleDraw = React.useCallback(
    (color: 'black' | 'white') => {
      if (!match) return;
      if (
        match.game.currentTurn !== match.humanUsername ||
        match.game.turnStatus !== 'drawing'
      ) {
        return;
      }
      const nextState = soloDraw(match, match.humanUsername, color);
      if (nextState === match) return;
      playTileDraw();
      setMatch(nextState);
      const drawn = nextState.game.lastDrawnCard;
      if (drawn && drawn.value === -1) {
        setSelectedJokerCard(drawn);
      }
    },
    [match]
  );

  const handleSubmitGuess = React.useCallback(() => {
    if (!match || !guessTarget || guessValue === '') return;
    const { game, humanUsername } = match;
    if (
      game.currentTurn !== humanUsername ||
      !['guessing', 'guessing_again'].includes(game.turnStatus)
    ) {
      setGuessTarget(null);
      setGuessValue('');
      return;
    }

    const numericGuess = guessValue === '-' ? -1 : parseInt(guessValue, 10);
    const { nextState, outcome, revealedCardId } = soloGuess(
      match,
      humanUsername,
      guessTarget.username,
      guessTarget.cardId,
      numericGuess
    );

    const latestGuessLog = [...nextState.game.logs]
      .reverse()
      .find((l) => l.includes('猜'));

    if (outcome === 'hit') {
      const nextStreak = guessStreakRef.current + 1;
      guessStreakRef.current = nextStreak;
      setGuessStreak(nextStreak);
      playGuessHit(nextStreak);
      if (revealedCardId) scheduleTileFeedback([revealedCardId], 'hit');
      if (latestGuessLog) showGuessBanner(latestGuessLog, 'hit');
    } else {
      guessStreakRef.current = 0;
      setGuessStreak(0);
      playGuessMiss();
      if (revealedCardId) scheduleTileFeedback([revealedCardId], 'miss');
      if (latestGuessLog) showGuessBanner(latestGuessLog, 'miss');
    }

    setMatch(nextState);
    setGuessTarget(null);
    setGuessValue('');
  }, [match, guessTarget, guessValue, scheduleTileFeedback, showGuessBanner]);

  const handlePassTurn = React.useCallback(() => {
    if (!match) return;
    if (
      match.game.currentTurn !== match.humanUsername ||
      match.game.turnStatus !== 'guessing_again'
    ) {
      return;
    }
    playTileTap();
    setMatch((prev) => (prev ? soloPass(prev, prev.humanUsername) : prev));
  }, [match]);

  const handleSurrender = React.useCallback(() => {
    if (!match) return;
    matchGenerationRef.current += 1;
    playTileTap();
    setSurrenderModalOpen(false);
    setMatch((prev) => (prev ? soloSurrender(prev, prev.humanUsername) : prev));
  }, [match]);

  // --- Localized Copy Helpers ---
  const getDifficultyMeta = (diff: BotDifficulty) => {
    if (diff === 'easy') {
      return {
        label: t('Easy', '入门', '초급', '初級'),
        badge: t('Relaxed', '轻松练手', '입문용', 'やさしめ'),
        desc: t(
          'Legal logic with gentle misses and cautious chaining — ideal for learning the rules.',
          '遵守基础升序与排除法，偶尔留出破绽且连猜谨慎，适合熟悉规则。',
          '기본 오름차순·소거법을 따르며 가끔 여유를 둡니다. 규칙 익히기에 적합합니다.',
          '基本の昇順・消去法で推理し、連続アタックは控えめ。ルール習得に最適です。'
        ),
      };
    }
    if (diff === 'hard') {
      return {
        label: t('Hard', '大师', '고급', '上級'),
        badge: t('Sharp AI', '高能推理', '고수 AI', '強AI'),
        desc: t(
          'Tightens hidden brackets, sets wildcard (-) traps, and reads your misses — 100% fair, never peeks.',
          '精准压缩暗牌区间、擅长百搭（-）陷阱与负信息反推——绝不偷看暗牌。',
          '구간 압축·조커(-) 함정·오답 역추론까지 활용하는 공정한 최강 봇(절대 훔쳐보지 않음).',
          '区間圧縮・ジョーカー(-)の罠・外れ宣言の逆推論まで駆使する完全公平な強AI。'
        ),
      };
    }
    return {
      label: t('Normal', '标准', '중급', '中級'),
      badge: t('Balanced', '经典对弈', '균형', '標準'),
      desc: t(
        'Solid bracket elimination and smart pass-vs-chain decisions — authentic tabletop feel.',
        '严谨区间排除法 + 稳健连猜/收手判断，还原真实桌游节奏。',
        '정확한 구간 소거와 균형 잡힌 연속 추리·패스 판단으로 정통 보드게임 감각을 구현합니다.',
        '堅実な範囲絞り込みと的確な連続アタック／ステイ判断で王道の対戦を楽しめます。'
      ),
    };
  };

  const faqs = SOLO_FAQ_ITEMS[activeLocale];
  const rulesHref = getLocalizedGuidePath('/rules', activeLocale);
  const strategyHref = getLocalizedGuidePath('/strategy', activeLocale);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', activeLocale);

  // =========================================================================
  // PRE-MATCH INSTANT PLAY SETUP PANEL
  // =========================================================================
  if (!match) {
    const selectedBots = BOT_ROSTER.slice(0, botCount);
    const startingTilesEach = botCount === 3 ? 3 : 4;

    return (
      <div
        lang={htmlLang}
        className="min-h-[100dvh] salon-canvas text-foreground flex flex-col transition-colors duration-200"
      >
        {/* Clean Sticky Header */}
        <header className="bg-surface/90 backdrop-blur-md border-b border-border/80 py-2.5 sm:py-3 px-3 sm:px-6 sticky top-0 z-40">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Link
                href="/"
                onClick={() => setLang(activeLocale)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors shrink-0"
                aria-label={t('Back to Online Lobby', '返回联机大厅', '온라인 로비로', 'オンラインロビーへ')}
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {t('Online Lobby', '联机大厅', '온라인 로비', 'ロビー')}
                </span>
              </Link>
              <span aria-hidden="true" className="text-border/80 hidden sm:inline">
                /
              </span>
              <div className="flex items-center gap-2 min-w-0">
                <BrandMark className="w-7 h-7 shrink-0" />
                <span className="font-display font-bold text-sm sm:text-base text-foreground truncate">
                  {t('Solo vs AI', '单人 AI 陪练', 'AI 봇 혼자하기', '一人プレイ AI対戦')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <LanguageToggleButton
                compact
                forcedLocale={activeLocale}
                routeMap={SOLO_ROUTE_MAP}
              />
              <Button
                type="button"
                onClick={handleToggleSound}
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl shrink-0"
                title={
                  soundMuted
                    ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                    : t('Mute Sound', '静音音效', '효과음 끄기', '効果音オフ')
                }
                aria-label={
                  soundMuted
                    ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                    : t('Mute Sound', '静音音效', '효과음 끄기', '効果音オフ')
                }
                aria-pressed={soundMuted}
              >
                {soundMuted ? (
                  <VolumeX className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                ) : (
                  <Volume2 className="w-4 h-4 text-jade" strokeWidth={2} />
                )}
              </Button>
              <ThemeToggleButton />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-5xl mx-auto w-full px-3.5 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
          {/* Hero + Setup Config Card */}
          <section className="salon-panel rounded-3xl p-5 sm:p-8 shadow-xl relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-jade/10 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
              {/* Left Pitch & Live 3D Tile Preview */}
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-bold bg-jade-soft text-jade border border-jade/30">
                    <Cpu className="w-3.5 h-3.5" />
                    {t(
                      'Free · No Sign-In · Instant Play',
                      '免登录 · 免费即开 · 本地秒开',
                      '무료 · 로그인 불필요 · 즉시 시작',
                      '無料・登録不要・すぐ対戦'
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-subtle text-muted-foreground border border-border">
                    <ShieldCheck className="w-3.5 h-3.5 text-brass" />
                    {t('Fair Zero-Peek AI', '绝不偷牌公平 AI', '공정 추리 AI', '完全公平CPU')}
                  </span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-foreground tracking-tight leading-[1.18]">
                  {t(
                    'Play Da Vinci Code Single Player vs AI',
                    '《达芬奇密码》单机人机对战',
                    '다빈치코드 혼자하기 — 무료 AI 대전',
                    'アルゴ（ダ・ヴィンチ・コード）一人プレイAI対戦'
                  )}
                </h1>

                <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
                  {t(
                    'Practice the complete 26-tile Da Vinci Code (Coda / Algo) ruleset with Black & White Wildcards (-) against 1–3 fair deduction bots. Zero hints on the guess keypad — pure logic.',
                    '完整还原 26 张含黑白双百搭（-）桌游规则，1v1 至 1v3 随时开局，三档不偷看暗牌的纯逻辑推理 AI，猜牌键盘零辅助提示。',
                    '검은색·흰색 조커(-)가 포함된 완전한 26타일 규칙으로 1v1~1v3 AI 봇과 대결하세요. 힌트 없는 중립 키패드로 정통 추리를 즐길 수 있습니다.',
                    '黒・白ジョーカー(-)を含む全26枚の完全ルールで1対1〜1対3のCPU対戦。ヒントなしの純粋な推理キーパッドで実戦さながらの練習ができます。'
                  )}
                </p>

                {/* Tactile 3D Mini Rack Preview */}
                <div className="baize-felt rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5 text-[11.5px] font-display font-semibold text-muted-foreground">
                    <span>
                      {t('26-Tile Ascending Rack', '26 张黑白升序牌架', '26타일 오름차순 랙', '全26枚・昇順ラック')}
                    </span>
                    <span className="text-jade">
                      {t('Black < White · Wildcards (-)', '同号黑 < 白 · 含双百搭', '동수 흑 < 백 · 조커(-)', '同数字 黒 < 白・ジョーカー')}
                    </span>
                  </div>
                  <div className="flex items-end justify-center gap-2 sm:gap-2.5 overflow-x-auto py-1 no-scrollbar">
                    {PREVIEW_TILES.map((tile, idx) => (
                      <GameTile
                        key={`preview-${idx}`}
                        color={tile.color}
                        value={tile.value}
                        revealed={tile.revealed}
                        isOwn={tile.revealed}
                        size="sm"
                        slotNumber={idx + 1}
                        showCornerSuit
                        forcedLocale={activeLocale}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Interactive Match Configurator */}
              <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-surface-subtle/55 p-4 sm:p-5 space-y-5">
                {/* Bot Count Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-display font-bold uppercase tracking-wider text-muted-foreground">
                      {t('Table Size (Opponents)', '对局人数（AI 数量）', '인원 설정 (AI 봇 수)', '対戦人数（AIの数）')}
                    </label>
                    <span className="text-xs font-semibold text-jade tabular-nums">
                      {t(
                        `${botCount + 1} players · ${startingTilesEach} tiles each`,
                        `${botCount + 1} 人局 · 每人发 ${startingTilesEach} 张`,
                        `${botCount + 1}인전 · 각 ${startingTilesEach}장 시작`,
                        `${botCount + 1}人戦・初期手札${startingTilesEach}枚`
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {BOT_COUNT_OPTIONS.map((opt) => {
                      const active = botCount === opt.count;
                      return (
                        <button
                          key={opt.count}
                          type="button"
                          onClick={() => {
                            playTileTap();
                            setBotCount(opt.count);
                          }}
                          aria-pressed={active}
                          className={`rounded-xl border px-3 py-2.5 text-center transition-[background-color,border-color,color,transform,box-shadow] duration-150 active:scale-[0.98] ${
                            active
                              ? 'bg-jade text-jade-foreground border-jade shadow-md'
                              : 'bg-surface border-border text-foreground hover:border-jade/50'
                          }`}
                        >
                          <div className="font-display text-base font-extrabold leading-tight">
                            {opt.label}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 font-medium ${
                              active ? 'text-jade-foreground/85' : 'text-muted-foreground'
                            }`}
                          >
                            {t(
                              `${opt.count} ${opt.count === 1 ? 'Bot' : 'Bots'}`,
                              `${opt.count} 个 AI`,
                              `AI ${opt.count}명`,
                              `CPU ${opt.count}人`
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {selectedBots.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11.5px] font-semibold bg-surface border border-border/80 text-muted-foreground"
                      >
                        <Bot className="w-3 h-3 text-jade" />
                        {name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* AI Difficulty Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-display font-bold uppercase tracking-wider text-muted-foreground">
                    {t('AI Difficulty', 'AI 推理难度', 'AI 난이도', 'AIの強さ')}
                  </label>
                  <div className="space-y-2">
                    {DIFFICULTY_OPTIONS.map((diff) => {
                      const active = difficulty === diff;
                      const meta = getDifficultyMeta(diff);
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => {
                            playTileTap();
                            setDifficulty(diff);
                          }}
                          aria-pressed={active}
                          className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-[background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.99] ${
                            active
                              ? 'bg-jade-soft/75 border-jade ring-1 ring-jade/35 shadow-sm'
                              : 'bg-surface border-border hover:border-jade/45'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  active ? 'bg-jade' : 'bg-muted-foreground/35'
                                }`}
                              />
                              {meta.label}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                active
                                  ? 'bg-jade text-jade-foreground'
                                  : 'bg-surface-subtle text-muted-foreground'
                              }`}
                            >
                              {meta.badge}
                            </span>
                          </div>
                          <p className="text-[12px] text-muted-foreground mt-1 leading-snug">
                            {meta.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Launch CTA */}
                <div className="space-y-2.5 pt-1">
                  <Button
                    type="button"
                    onClick={() => startNewMatch(botCount, difficulty)}
                    className="w-full h-12 sm:h-[52px] rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-display font-bold text-[15px] sm:text-base shadow-lg shadow-jade/20 active:scale-[0.99] transition-[transform,background-color,box-shadow] duration-150 gap-2"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>
                      {t(
                        'Start Solo Match (Free, No Sign-In)',
                        '立即开始单人 AI 对战（免登录免费）',
                        '솔로 AI 대전 시작 (무료·로그인 불필요)',
                        'ソロAI対戦を今すぐ開始（無料・登録不要）'
                      )}
                    </span>
                  </Button>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <span>
                      {t(
                        'Want to challenge real players?',
                        '想和真人好友实时联机？',
                        '친구들과 실시간 멀티플레이를 원하시나요?',
                        '友達やオンライン対戦を楽しみたい方は'
                      )}
                    </span>
                    <Link
                      href="/"
                      onClick={() => setLang(activeLocale)}
                      className="text-jade font-semibold hover:underline underline-offset-4 inline-flex items-center gap-0.5"
                    >
                      <span>
                        {t(
                          'Online Multiplayer Lobby',
                          '进入联机大厅',
                          '온라인 멀티 로비',
                          'オンライン対戦ロビー'
                        )}
                      </span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Compact Guide Links Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href={rulesHref}
              onClick={() => setLang(activeLocale)}
              className="salon-panel rounded-2xl p-4 hover:border-jade/50 transition-colors flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-foreground">
                  {t('Official 26-Tile Rules', '完整 26 张官方规则', '공식 26타일 규칙', '公式26枚ルール')}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {t(
                    'Black < White, wildcards (-) & penalties',
                    '同号黑左白右、百搭牌与猜错规则',
                    '동수 흑<백, 조커(-)와 페널티',
                    '黒<白・ジョーカー(-)・ペナルティ'
                  )}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-jade shrink-0 transition-colors" />
            </Link>

            <Link
              href={strategyHref}
              onClick={() => setLang(activeLocale)}
              className="salon-panel rounded-2xl p-4 hover:border-jade/50 transition-colors flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-foreground">
                  {t('Deduction Strategy Guide', '高手推理攻略与期望', '추리 공략 & 기대값', '必勝戦略＆期待値')}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {t(
                    'When to chain vs pass & wildcard traps',
                    '连猜收手时机与百搭陷阱布置',
                    '연속 추리·패스 타이밍과 조커 함정',
                    '連続アタック判断とジョーカーの罠'
                  )}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-jade shrink-0 transition-colors" />
            </Link>

            <Link
              href={puzzlesHref}
              onClick={() => setLang(activeLocale)}
              className="salon-panel rounded-2xl p-4 hover:border-jade/50 transition-colors flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <div className="font-display font-bold text-sm text-foreground">
                  {t('5 Worked Logic Puzzles', '5 道实战推理练习题', '실전 추리 퍼즐 5선', '実戦推理パズル5問')}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {t(
                    'Sharpen wildcard & elimination proofs',
                    '专项训练必中百搭与排除法证明',
                    '조커 확정과 소거법 증명 연습',
                    'ジョーカー確定と消去法の証明練習'
                  )}
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-jade shrink-0 transition-colors" />
            </Link>
          </section>

          {/* Concise 3-Item Solo AI FAQ Accordion */}
          <section className="salon-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-jade shrink-0" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-foreground">
                {t(
                  'Solo vs AI — Frequently Asked Questions',
                  '单人 AI 陪练常见问题',
                  '솔로 AI 대전 자주 묻는 질문',
                  '一人プレイAI対戦 よくある質問'
                )}
              </h2>
            </div>

            <div className="divide-y divide-border/70">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question} className="py-3 first:pt-1 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 text-left font-display font-bold text-sm sm:text-[15px] text-foreground hover:text-jade transition-colors"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-jade' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-[13.5px] sm:text-sm text-muted-foreground leading-relaxed pr-6">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </main>

        <Footer compact forcedLocale={activeLocale} currentGuideRoute="/solo" />
      </div>
    );
  }

  // =========================================================================
  // LIVE SOLO TABLETOP ARENA
  // =========================================================================
  const { game, humanUsername } = match;
  const isMyTurn = game.currentTurn === humanUsername;
  const isGameOver = Boolean(game.winner || game.turnStatus === 'ended');
  const myHand = game.hands[humanUsername] || [];
  const bots = match.players.filter((p) => p.isBot);

  const isEliminated = (username: string) => {
    const hand = game.hands[username] || [];
    return hand.length > 0 && hand.every((c) => c.isRevealed);
  };

  const humanEliminated = isEliminated(humanUsername);
  const myHiddenCount = myHand.filter((c) => !c.isRevealed).length;
  const blackLeft = game.deck.filter((c) => c.color === 'black').length;
  const whiteLeft = game.deck.filter((c) => c.color === 'white').length;

  const isSetupPhase = game.turnStatus === 'setup';
  const canHumanDraw = isMyTurn && game.turnStatus === 'drawing' && !isGameOver;
  const canHumanGuess =
    isMyTurn &&
    (game.turnStatus === 'guessing' || game.turnStatus === 'guessing_again') &&
    !isGameOver;
  const activeBotThinking = !isMyTurn && !isSetupPhase && !isGameOver;
  const latestLog = game.logs[game.logs.length - 1];
  const targetOpponentHand = guessTarget ? game.hands[guessTarget.username] || [] : [];
  const difficultyMeta = getDifficultyMeta(match.difficulty);
  const modeSummary = `1v${bots.length} · ${difficultyMeta.label}`;

  const renderLogList = (containerRef: React.RefObject<HTMLDivElement>) => (
    <>
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-border/70">
        <div className="inline-flex items-center gap-2 font-display font-bold text-sm text-foreground">
          <ScrollText className="w-4 h-4 text-jade" />
          <span>{t('Battle Log', '对局战报', '대국 기록', '対局ログ')}</span>
        </div>
        <span className="text-[12px] text-muted-foreground tabular-nums">
          {t(
            `${game.logs.length} events`,
            `共 ${game.logs.length} 条`,
            `총 ${game.logs.length}건`,
            `計 ${game.logs.length}件`
          )}
        </span>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
        {game.logs.map((log, index) => (
          <LogEntryCard key={`solo-log-${index}`} log={log} />
        ))}
      </div>
    </>
  );

  // Joker reposition modal helper
  const renderJokerModal = () => {
    if (!selectedJokerCard) return null;
    const otherCards = myHand.filter((c) => c.id !== selectedJokerCard.id);
    const totalSlots = otherCards.length + 1;

    return (
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center z-50 sm:p-4"
        onClick={() => setSelectedJokerCard(null)}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="salon-panel border-brass/55 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-lg w-full shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto overscroll-contain"
        >
          <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-brass min-w-0">
              <Sparkles className="w-5 h-5 shrink-0" />
              <h3 className="font-display text-lg font-bold text-foreground truncate">
                {t(
                  `Place ${selectedJokerCard.color === 'black' ? 'Black' : 'White'} Wildcard (-)`,
                  `安放${selectedJokerCard.color === 'black' ? '黑色' : '白色'}百搭牌（-）`,
                  `${selectedJokerCard.color === 'black' ? '검은색' : '흰색'} 조커(-) 배치`,
                  `${selectedJokerCard.color === 'black' ? '黒' : '白'}ジョーカー(-)を配置`
                )}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedJokerCard(null)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
              aria-label={t('Close', '关闭', '닫기', '閉じる')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {t(
              'Tap any gap between your tiles below to hide your golden wildcard and disguise your code:',
              '点选下方手牌之间的任意插槽，将金色百搭牌放入指定位置以迷惑 AI：',
              '아래 타일 사이의 원하는 슬롯을 눌러 조커(-) 타일을 배치하고 내 배열을 위장하세요:',
              '下の手札の間にある好きなスロットをタップしてジョーカー(-)を差し込みましょう：'
            )}
          </p>

          <div className="baize-felt rounded-2xl p-3.5 overflow-x-auto scrollbar-thin rack-scroll-fade">
            <div className="flex items-center gap-2 min-w-max py-1 px-2">
              {Array.from({ length: totalSlots }, (_, slotIdx) => (
                <div key={`slot-group-${slotIdx}`} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRepositionJoker(selectedJokerCard.id, slotIdx)}
                    className="h-[4.5rem] min-w-[44px] w-11 rounded-xl border-2 border-dashed border-brass/75 bg-brass-soft/55 hover:bg-brass hover:text-brass-foreground text-brass flex flex-col items-center justify-center gap-0.5 font-display font-bold text-xs shadow-[0_0_12px_-4px_hsl(var(--brass)/0.45)] transition-[background-color,color,transform,box-shadow] duration-150 active:scale-95 shrink-0"
                    title={t(
                      `Insert at slot #${slotIdx + 1}`,
                      `插入到第 ${slotIdx + 1} 位`,
                      `${slotIdx + 1}번 위치에 삽입`,
                      `${slotIdx + 1}番目に挿入`
                    )}
                  >
                    <span className="text-base leading-none">+</span>
                    <span className="text-[10px] tabular-nums">#{slotIdx + 1}</span>
                  </button>

                  {otherCards[slotIdx] && (
                    <GameTile
                      color={otherCards[slotIdx].color}
                      value={otherCards[slotIdx].value}
                      isOwn
                      revealed={otherCards[slotIdx].isRevealed}
                      size="sm"
                      showCornerSuit
                      forcedLocale={activeLocale}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: totalSlots }, (_, slotIdx) => {
              const prevVal = getCardDisplayValue(otherCards[slotIdx - 1]?.value);
              const nextVal = getCardDisplayValue(otherCards[slotIdx]?.value);
              return (
                <button
                  key={`slot-btn-${slotIdx}`}
                  type="button"
                  onClick={() => handleRepositionJoker(selectedJokerCard.id, slotIdx)}
                  className="min-h-[52px] py-2.5 px-3 rounded-xl border border-brass/40 bg-brass-soft/45 hover:bg-brass-soft text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]"
                >
                  <span className="block text-brass font-display font-bold text-sm tabular-nums">
                    {t(
                      `Slot #${slotIdx + 1}`,
                      `放在第 ${slotIdx + 1} 位`,
                      `${slotIdx + 1}번 위치`,
                      `${slotIdx + 1}番目に置く`
                    )}
                  </span>
                  <span className="block text-[12px] text-muted-foreground truncate">
                    {slotIdx === 0
                      ? t('Far left', '最左侧', '맨 왼쪽', '一番左')
                      : slotIdx === totalSlots - 1
                        ? t('Far right', '最右侧', '맨 오른쪽', '一番右')
                        : t(
                            `Between ${prevVal} & ${nextVal}`,
                            `${prevVal} 与 ${nextVal} 之间`,
                            `${prevVal}와 ${nextVal} 사이`,
                            `${prevVal} と ${nextVal} の間`
                          )}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div
      lang={htmlLang}
      className="min-h-[100dvh] salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      {/* Ultra-Compact Single-Row Tabletop Header */}
      <header className="mobile-landscape-compact-header bg-surface/90 backdrop-blur-md border-b border-border/80 py-2 sm:py-2.5 px-3 sm:px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Left: Brand + Mode Pill + Current Turn Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <button
              type="button"
              onClick={returnToSetup}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-border bg-surface-subtle hover:border-jade/45 text-foreground text-[12px] font-display font-bold shrink-0 transition-colors"
              title={t('Change Mode / Difficulty', '切换人数或难度', '모드/난이도 변경', 'モード・難易度変更')}
            >
              <Cpu className="w-3.5 h-3.5 text-jade shrink-0" />
              <span className="whitespace-nowrap">{modeSummary}</span>
            </button>

            <BrandMark className="w-7 h-7 shrink-0 hidden md:block" />

            <div
              className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-[11.5px] sm:text-[12px] font-semibold border truncate max-w-[115px] sm:max-w-none shrink-0 ${
                isSetupPhase
                  ? 'bg-brass-soft text-brass border-brass/40'
                  : isMyTurn && !isGameOver
                    ? 'bg-jade text-jade-foreground border-jade'
                    : 'bg-surface-subtle text-muted-foreground border-border'
              }`}
            >
              {activeBotThinking && (
                <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse shrink-0" />
              )}
              <span className="truncate whitespace-nowrap">
                {isSetupPhase
                  ? t('Setup', '开局整牌', '초기 배치', '初期配置')
                  : isGameOver
                    ? t('Ended', '已结束', '종료', '終了')
                    : isMyTurn
                      ? t('Your Turn', '你的回合', '내 차례', '自分の番')
                      : game.currentTurn}
              </span>
            </div>
          </div>

          {/* Right (Mobile < sm): 3 crisp 40px touch buttons */}
          <div className="flex sm:hidden items-center gap-1.5 shrink-0">
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setMobileLogOpen(true)}
              className="h-10 w-10 rounded-xl"
              title={t('Battle Log', '对局战报', '대국 기록', '対局ログ')}
              aria-label={t('Open Battle Log', '打开对局战报', '대국 기록 열기', '対局ログを開く')}
            >
              <ScrollText className="w-[18px] h-[18px] text-foreground" strokeWidth={2} />
            </Button>

            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setScoresOpen(true)}
              className="h-10 w-10 rounded-xl"
              title={t('Match Scores', '击杀统计', '적중 순위', '的中スコア')}
              aria-label={t('Match Scores', '击杀统计', '적중 순위', '的中スコア')}
            >
              <Trophy className="w-[18px] h-[18px] text-brass" strokeWidth={2.2} />
            </Button>

            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setMobileMoreOpen(true)}
              className="h-10 w-10 rounded-xl"
              title={t('More Options', '更多菜单', '더보기 메뉴', 'メニュー')}
              aria-label={t('Open More Options', '打开更多菜单', '더보기 메뉴 열기', 'その他メニューを開く')}
              aria-expanded={mobileMoreOpen}
            >
              <MoreHorizontal className="w-[18px] h-[18px] text-foreground" strokeWidth={2.2} />
            </Button>
          </div>

          {/* Right (Desktop sm+): Full Toolbar */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setMobileLogOpen(true)}
              className="lg:hidden h-9 w-9 rounded-xl"
              title={t('Battle Log', '对局战报', '대국 기록', '対局ログ')}
              aria-label={t('Open Battle Log', '打开对局战报', '대국 기록 열기', '対局ログを開く')}
            >
              <ScrollText className="w-4 h-4 text-foreground" strokeWidth={2} />
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => startNewMatch(botCount, difficulty)}
              className="h-9 px-2.5 rounded-xl text-[13px]"
              title={t('Restart Match', '重新开局', '새 대국 시작', 'やり直す')}
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1 text-jade" strokeWidth={2.2} />
              <span>{t('New Match', '重开', '새 판', '新規')}</span>
            </Button>

            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setRulesOpen(true)}
              className="h-9 w-9 rounded-xl"
              title={t('Quick Rules', '规则速查', '규칙 요약', '早見ルール')}
              aria-label={t('Quick Rules', '规则速查', '규칙 요약', '早見ルール')}
            >
              <BookOpen className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setScoresOpen(true)}
              className="h-9 px-2.5 rounded-xl text-[13px]"
            >
              <Trophy className="w-4 h-4 mr-1 text-brass" strokeWidth={2.2} />
              <span>{t('Scores', '击杀榜', '적중표', 'スコア')}</span>
            </Button>

            <LanguageToggleButton
              compact
              forcedLocale={activeLocale}
              routeMap={SOLO_ROUTE_MAP}
            />

            <Button
              type="button"
              onClick={handleToggleSound}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={
                soundMuted
                  ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                  : t('Mute Sound', '静音音效', '효과음 끄기', '効果音オフ')
              }
              aria-label={
                soundMuted
                  ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                  : t('Mute Sound', '静音音效', '효과음 끄기', '効果音オフ')
              }
              aria-pressed={soundMuted}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              ) : (
                <Volume2 className="w-4 h-4 text-jade" strokeWidth={2} />
              )}
            </Button>

            <Button
              type="button"
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={
                theme === 'light'
                  ? t('Dark Mode', '切换深色模式', '다크 모드', 'ダークモード')
                  : t('Light Mode', '切换浅色模式', '라이트 모드', 'ライトモード')
              }
              aria-label={t('Toggle theme', '切换明暗主题', '테마 전환', 'テーマ切替')}
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              ) : (
                <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
              )}
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={() => setSurrenderModalOpen(true)}
              disabled={humanEliminated || isGameOver}
              variant="outline"
              className="border-brass/40 bg-brass-soft/60 hover:bg-brass-soft text-brass h-9 px-2.5 rounded-xl text-[13px]"
            >
              <Flag className="w-4 h-4 mr-1" strokeWidth={2.2} />
              <span>{t('Surrender', '认输', '기권', '降参')}</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={returnToSetup}
              variant="outline"
              className="text-muted-foreground hover:text-foreground h-9 px-2.5 rounded-xl text-[13px]"
            >
              <Settings2 className="w-4 h-4 mr-1" strokeWidth={2} />
              <span>{t('Setup', '设置', '설정', '設定')}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Transient Guess Result Banner */}
      <AnimatePresence>
        {guessNotification && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className={`fixed top-16 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 font-semibold text-[13px] sm:text-sm px-4 py-2.5 rounded-2xl shadow-2xl border sm:max-w-lg flex items-center justify-center gap-2 text-center ${
              guessNotification.kind === 'hit'
                ? 'bg-jade text-jade-foreground border-white/25 shadow-[0_12px_30px_-8px_hsl(var(--jade)/0.65)]'
                : guessNotification.kind === 'miss'
                  ? 'bg-destructive text-destructive-foreground border-white/25 shadow-[0_12px_30px_-8px_hsl(var(--destructive)/0.65)]'
                  : 'bg-surface text-foreground border-border'
            }`}
          >
            {guessNotification.kind === 'hit' && (
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2.4} />
            )}
            {guessNotification.kind === 'miss' && (
              <XCircle className="w-4 h-4 shrink-0" strokeWidth={2.4} />
            )}
            <span>{translateServerLog(guessNotification.text, activeLocale)}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Tabletop Grid */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 pt-2.5 sm:pt-5 pb-3 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
        {/* Left/Center Tabletop Arena */}
        <div className="lg:col-span-8 flex flex-col gap-2.5 sm:gap-4 min-w-0">
          {/* Turn Command Bar + Adaptive Draw Piles */}
          <section
            className={`relative overflow-hidden rounded-2xl border p-3 sm:p-4 transition-colors duration-200 ${
              isSetupPhase
                ? 'bg-brass-soft/50 border-brass/45 shadow-sm'
                : isMyTurn && !isGameOver
                  ? 'bg-jade-soft/65 border-jade/45 shadow-sm'
                  : 'salon-panel'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                    isSetupPhase
                      ? 'bg-brass ring-4 ring-brass/25'
                      : isMyTurn && !isGameOver
                        ? 'bg-jade ring-4 ring-jade/25'
                        : activeBotThinking
                          ? 'bg-jade animate-pulse'
                          : 'bg-muted-foreground/45'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h1 className="font-display font-bold text-[15px] sm:text-lg text-foreground tracking-tight leading-snug">
                      {isSetupPhase
                        ? t('Private Opening Setup', '开局私密手牌整理', '비공개 초기 배치', '非公開初期セットアップ')
                        : isGameOver
                          ? game.winner === humanUsername
                            ? t('Victory! You Beat the AI', '恭喜胜利！你击败了所有 AI', '승리! 모든 AI를 꺾었습니다', '勝利！すべてのAIに勝利しました')
                            : t(
                                `Match Ended · ${game.winner} Wins`,
                                `对局结束 · ${game.winner} 获胜`,
                                `대국 종료 · ${game.winner} 우승`,
                                `対局終了・${game.winner}の勝利`
                              )
                          : isMyTurn
                            ? game.turnStatus === 'drawing'
                              ? t('Your Turn · Draw a Tile', '你的回合 · 摸牌', '내 차례 · 타일 가져오기', '自分のターン・カードを引く')
                              : game.turnStatus === 'guessing'
                                ? t('Your Turn · Guess a Tile', '你的回合 · 猜牌', '내 차례 · 타일 추리', '自分のターン・アタック（推理）')
                                : t('Hit! Keep Guessing or Pass', '猜中了！继续追击或收手', '적중! 연속 추리 또는 차례 넘기기', '的中！連続アタックかステイ')
                            : t(
                                `${game.currentTurn} is thinking...`,
                                `${game.currentTurn} 正在推理思考...`,
                                `${game.currentTurn} 추리 고민 중...`,
                                `${game.currentTurn} が思考中...`
                              )}
                    </h1>

                    {isMyTurn && game.turnStatus === 'guessing_again' && guessStreak >= 1 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-display font-bold bg-brass text-brass-foreground shadow-sm tabular-nums">
                        <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                        {t(`Streak ×${guessStreak}`, `连猜 ×${guessStreak}`, `연속 ×${guessStreak}`, `連続 ×${guessStreak}`)}
                      </span>
                    )}
                  </div>

                  <p className="text-[12px] sm:text-[13px] text-muted-foreground mt-0.5 leading-snug">
                    {isSetupPhase &&
                      (myHand.some((c) => c.value === -1)
                        ? t(
                            'You drew a Wildcard (-)! Tap ⇄ Move on it to place it in any gap, then confirm your hand.',
                            '你起手抽到了百搭牌（-）！可点牌底「⇄ 调位」放入任意缝隙，整理好后点击确认开局。',
                            '초기 패에 조커(-)가 있습니다! 타일 아래 ⇄ 이동으로 원하는 위치에 배치한 뒤 확정하세요.',
                            '初期手札にジョーカー(-)があります！下の「⇄ 移動」で好きな隙間へ配置してから確定してください。'
                          )
                        : t(
                            'Review your sorted opening hand, then click Confirm Hand to start the match.',
                            '确认你的初始升序手牌后，点击「确认手牌」正式开局。',
                            '정렬된 초기 패를 확인한 뒤 배치 완료를 눌러 대국을 시작하세요.',
                            '初期手札を確認したら「手札を確定」を押して対局を開始しましょう。'
                          ))}

                    {!isSetupPhase && !isGameOver && game.turnStatus === 'drawing' &&
                      (isMyTurn
                        ? t(
                            'Choose a hidden tile from the Black or White draw pile.',
                            '点击黑牌堆或白牌堆摸取一张暗牌。',
                            '검은색 또는 흰색 더미를 눌러 타일 1장을 가져오세요.',
                            '黒または白の山札からカードを1枚引いてください。'
                          )
                        : t(
                            'AI is choosing between the Black and White draw piles.',
                            'AI 正在决定摸黑牌还是白牌。',
                            'AI가 검은색·흰색 타일 더미 중 선택하고 있습니다.',
                            'AIが黒と白どちらの山札を引くか考えています。'
                          ))}

                    {!isSetupPhase && !isGameOver && game.turnStatus === 'guessing' &&
                      (isMyTurn
                        ? t(
                            'Tap any hidden AI opponent tile to call its number (0–11 or -).',
                            '点击任意 AI 对手的暗牌，纯手动指认它的数字（0–11 或百搭 -）。',
                            '상대 AI의 비공개 타일을 눌러 숫자(0–11 또는 -)를 추리하세요.',
                            'AIの伏せカードをタップして数字（0〜11またはジョーカー-）を推理してください。'
                          )
                        : t(
                            'AI has drawn a tile and is deducing a target using only public info.',
                            'AI 已摸牌，正仅凭公开牌面推演猜测目标。',
                            'AI가 타일을 가져갔으며 공개 정보만으로 추리 대상을 고르고 있습니다.',
                            'AIがカードを引き、公開情報のみでアタック対象を推理しています。'
                          ))}

                    {!isSetupPhase && !isGameOver && game.turnStatus === 'guessing_again' &&
                      (isMyTurn
                        ? t(
                            'Keep guessing another hidden tile, or Pass to protect your leftmost hidden tile.',
                            '可继续点暗牌连猜追击，也可立即「收手结束回合」避免连猜失手暴露暗牌。',
                            '다른 비공개 타일을 연속 추리하거나 차례를 넘겨 안전하게 턴을 마칠 수 있습니다.',
                            '続けて連続アタックするか、ステイ（終了）で安全にターンを終えられます。'
                          )
                        : t(
                            'AI guessed correctly and is weighing whether to chain or pass safely.',
                            'AI 刚刚猜中，正在评估继续连猜还是稳妥收手。',
                            'AI가 적중 후 연속 추리할지 패스할지 계산 중입니다.',
                            'AIが的中し、連続アタックするかステイするか判断しています。'
                          ))}

                    {isGameOver &&
                      t(
                        'Review the final revealed racks below or start an instant rematch.',
                        '可查看下方揭晓的底牌，或随时点击重开一局。',
                        '아래에서 공개된 최종 패를 확인하거나 바로 재대결을 시작하세요.',
                        '公開された最終手札を確認するか、すぐに再戦を始められます。'
                      )}
                  </p>
                </div>
              </div>

              {/* Right Controls: Confirm Hand / Pass / Rematch / Draw Piles */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                {isSetupPhase && (
                  <Button
                    type="button"
                    onClick={handleConfirmSetup}
                    className="w-full sm:w-auto bg-jade hover:bg-jade/90 text-jade-foreground text-sm h-10 px-4 font-bold rounded-xl shadow-sm"
                  >
                    {t('Confirm Hand · Ready', '确认手牌 · 开始', '초기 배치 완료', '手札を確定して開始')}
                  </Button>
                )}

                {!isSetupPhase && isMyTurn && game.turnStatus === 'guessing_again' && !isGameOver && (
                  <Button
                    type="button"
                    onClick={handlePassTurn}
                    className="hidden sm:inline-flex bg-brass hover:bg-brass/90 text-brass-foreground text-sm h-10 px-4 font-bold rounded-xl shadow-sm"
                  >
                    {t('Pass / End Turn', '收手结束回合', '차례 넘기기', 'ステイ（終了）')}
                  </Button>
                )}

                {isGameOver && settlementDismissed && (
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Button
                      type="button"
                      onClick={() => setSettlementDismissed(false)}
                      variant="outline"
                      className="flex-1 sm:flex-none h-10 px-3.5 rounded-xl text-sm font-semibold"
                    >
                      {t('Results', '查看结算', '결과 보기', '結果を見る')}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => startNewMatch(botCount, difficulty)}
                      className="flex-1 sm:flex-none h-10 px-4 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground text-sm font-bold"
                    >
                      {t('Play Again', '再来一局', '다시 하기', 'もう一戦')}
                    </Button>
                  </div>
                )}

                {!isSetupPhase && !isGameOver && (
                  <>
                    {/* Mobile (< sm): Full 3D draw piles during drawing phase; compact counts during guessing */}
                    {canHumanDraw || game.turnStatus === 'drawing' ? (
                      <div className="flex sm:hidden items-center gap-2.5 w-full">
                        <TileStackButton
                          color="black"
                          count={blackLeft}
                          canDraw={canHumanDraw}
                          onClick={() => handleDraw('black')}
                        />
                        <TileStackButton
                          color="white"
                          count={whiteLeft}
                          canDraw={canHumanDraw}
                          onClick={() => handleDraw('white')}
                        />
                      </div>
                    ) : (
                      <div className="flex sm:hidden items-center justify-between gap-2 w-full rounded-xl bg-surface-subtle/75 border border-border/65 px-3 py-1.5 text-[12px] font-display font-semibold tabular-nums text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 text-foreground whitespace-nowrap">
                          <span aria-hidden="true" className="text-[11px] opacity-80">◆</span>
                          {t('Black', '黑余', '검은색', '黒残')} <strong>{blackLeft}</strong>
                        </span>
                        <span aria-hidden="true" className="text-muted-foreground/50">·</span>
                        <span className="inline-flex items-center gap-1.5 text-foreground whitespace-nowrap">
                          <span aria-hidden="true" className="text-[11px] opacity-80">◇</span>
                          {t('White', '白余', '흰색', '白残')} <strong>{whiteLeft}</strong>
                        </span>
                      </div>
                    )}

                    {/* Desktop (sm+): Always-visible tactile 3D draw piles */}
                    <div className="hidden sm:flex items-center gap-2.5 flex-none justify-end">
                      <TileStackButton
                        color="black"
                        count={blackLeft}
                        canDraw={canHumanDraw}
                        onClick={() => handleDraw('black')}
                      />
                      <TileStackButton
                        color="white"
                        count={whiteLeft}
                        canDraw={canHumanDraw}
                        onClick={() => handleDraw('white')}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Eliminated spectating bar for 1v2 / 1v3 */}
            {humanEliminated && !isGameOver && (
              <div className="mt-2.5 pt-2.5 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-destructive font-semibold">
                  {t(
                    'All your tiles are revealed — spectating remaining AI bots.',
                    '你的手牌已全部公开，正在观战剩余 AI 决出胜负。',
                    '내 타일이 모두 공개되었습니다 — 남은 AI 대결 관전 중.',
                    'すべてのカードが公開されました — 残りのAI戦を観戦中。'
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => startNewMatch(botCount, difficulty)}
                    className="h-7 px-3 rounded-lg bg-jade hover:bg-jade/90 text-jade-foreground text-xs font-bold"
                  >
                    {t('Play Again', '立刻重开', '바로 재대결', 'すぐ再戦')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={returnToSetup}
                    className="h-7 px-2.5 rounded-lg text-xs"
                  >
                    {t('Change Mode', '换难度', '설정 변경', '設定変更')}
                  </Button>
                </div>
              </div>
            )}

            {/* Mobile/Tablet Latest Event Ticker */}
            {latestLog && (
              <button
                type="button"
                onClick={() => setMobileLogOpen(true)}
                className="lg:hidden mt-2 pt-2 border-t border-border/50 w-full flex items-center justify-between gap-2 text-left text-[12px] text-muted-foreground hover:text-foreground transition-colors"
              >
                <span className="truncate">
                  <strong className="text-brass font-semibold mr-1.5">
                    {t('Latest', '最新', '최신', '最新')}
                  </strong>
                  {translateServerLog(latestLog, activeLocale)}
                </span>
                <span className="text-jade font-semibold shrink-0 inline-flex items-center gap-0.5 whitespace-nowrap">
                  {t('Log', '战报', '기록', 'ログ')} <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            )}
          </section>

          {/* AI Opponents' Tabletop Racks */}
          <section className="space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between px-1 gap-2">
              <h2 className="font-display text-sm font-bold text-muted-foreground truncate">
                {t(
                  `AI Opponents (${bots.length})`,
                  `AI 对手牌架（${bots.length} 位）`,
                  `AI 상대 (${bots.length}명)`,
                  `AI対戦相手（${bots.length}人）`
                )}
              </h2>
              <span className="text-[11.5px] sm:text-[12px] text-muted-foreground font-medium truncate">
                {t(
                  'Low → High · Black < White',
                  '从左到右：小 → 大 · 同号黑 < 白',
                  '작은 수 → 큰 수 · 동수 흑 < 백',
                  '左小→右大・同数字 黒 < 白'
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:gap-3.5">
              {bots.map((bot) => {
                const oppHand = game.hands[bot.username] || [];
                const oppEliminated = isEliminated(bot.username);
                const isBotTurn =
                  bot.username === game.currentTurn &&
                  !oppEliminated &&
                  !isSetupPhase &&
                  !isGameOver;
                const oppHiddenCount = oppHand.filter((c) => !c.isRevealed).length;

                return (
                  <div
                    key={bot.username}
                    className={`baize-felt rounded-2xl p-3 sm:p-4 transition-[border-color,opacity,box-shadow] duration-200 ${
                      oppEliminated
                        ? 'opacity-55 grayscale'
                        : isBotTurn
                          ? 'border-jade/70 ring-2 ring-jade/25 shadow-[0_0_24px_-10px_hsl(var(--jade)/0.45)]'
                          : activeBotThinking
                            ? 'opacity-80'
                            : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200 ${
                            isBotTurn
                              ? 'bg-jade text-jade-foreground shadow-sm'
                              : 'bg-surface border border-border text-foreground'
                          }`}
                        >
                          <Bot className="w-4 h-4" />
                        </span>
                        <span className="font-bold text-sm text-foreground truncate">
                          {bot.username}
                        </span>
                        {oppEliminated ? (
                          <span className="text-[12px] font-semibold text-destructive shrink-0">
                            {t('· Eliminated', '· 已出局', '· 탈락', '・脱落')}
                          </span>
                        ) : isBotTurn ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-jade-soft text-jade text-[11.5px] font-semibold shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse" />
                            <span>
                              {t('is thinking...', '思考中...', '고민 중...', '思考中...')}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums shrink-0 whitespace-nowrap">
                        {t('Hidden ', '暗牌 ', '비공개 ', '伏せ ')}
                        <strong className="text-foreground">{oppHiddenCount}</strong>/{oppHand.length}
                      </span>
                    </div>

                    <div className="tile-rack-rail rack-scroll-fade flex flex-nowrap items-end gap-2 sm:gap-2.5 overflow-x-auto snap-x snap-proximity overscroll-x-contain pt-1.5 sm:pt-2 pb-2 sm:pb-2.5 px-3 scrollbar-thin">
                      {oppHand.map((card, idx) => {
                        const showGuessAction =
                          canHumanGuess && !oppEliminated && !card.isRevealed;
                        return (
                          <GameTile
                            key={card.id}
                            color={card.color}
                            value={card.value}
                            className="shrink-0 snap-center"
                            revealed={card.isRevealed || isGameOver}
                            isGuessable={showGuessAction}
                            interactiveTilt={showGuessAction}
                            animateReveal
                            enableLayout
                            showCornerSuit
                            forcedLocale={activeLocale}
                            feedbackState={tileFeedbackMap[card.id] || null}
                            slotNumber={idx + 1}
                            size="md"
                            ariaLabel={t(
                              `${bot.username}'s tile #${idx + 1}, ${card.color}${
                                card.isRevealed ? `, ${getCardDisplayValue(card.value)}` : ', hidden'
                              }`,
                              `${bot.username} 的第 ${idx + 1} 张${card.color === 'black' ? '黑' : '白'}牌${
                                card.isRevealed ? `，${getCardDisplayValue(card.value)}` : '，暗牌'
                              }`,
                              `${bot.username}의 ${idx + 1}번째 ${card.color === 'black' ? '검은색' : '흰색'} 타일${
                                card.isRevealed ? `, ${getCardDisplayValue(card.value)}` : ', 비공개'
                              }`,
                              `${bot.username}の${idx + 1}枚目の${card.color === 'black' ? '黒' : '白'}カード${
                                card.isRevealed ? `、${getCardDisplayValue(card.value)}` : '、伏せ'
                              }`
                            )}
                            onClick={() => {
                              if (showGuessAction) {
                                playTileTap();
                                setGuessTarget({
                                  username: bot.username,
                                  cardId: card.id,
                                  cardIndex: idx,
                                  color: card.color,
                                });
                                setGuessValue('');
                              }
                            }}
                            onKeyDown={(event) => {
                              if (
                                showGuessAction &&
                                (event.key === 'Enter' || event.key === ' ')
                              ) {
                                event.preventDefault();
                                playTileTap();
                                setGuessTarget({
                                  username: bot.username,
                                  cardId: card.id,
                                  cardIndex: idx,
                                  color: card.color,
                                });
                                setGuessValue('');
                              }
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Desktop Inline My Hand Rack */}
          <section
            className={`hidden lg:block rounded-2xl border p-5 transition-colors duration-200 ${
              humanEliminated
                ? 'bg-destructive/8 border-destructive/30'
                : 'baize-felt'
            }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-jade text-jade-foreground flex items-center justify-center font-display font-bold text-xs">
                  {t('Me', '我', '나', '自')}
                </span>
                <h2 className="font-display text-sm font-bold text-foreground">
                  {t(
                    `My Hand (${humanUsername})`,
                    `我的手牌（${humanUsername}）`,
                    `내 타일 (${humanUsername})`,
                    `自分の手札（${humanUsername}）`
                  )}
                </h2>
                {humanEliminated && (
                  <span className="text-destructive text-xs font-semibold">
                    {t(
                      '· Eliminated (all tiles revealed)',
                      '· 已出局（手牌全部公开）',
                      '· 탈락 (모든 타일 공개됨)',
                      '・脱落（全カード公開）'
                    )}
                  </span>
                )}
              </div>
              <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums">
                {t('Hidden ', '剩余暗牌 ', '남은 비공개 ', '残り伏せ ')}
                <strong className="text-jade">{myHiddenCount}</strong>/{myHand.length}
              </span>
            </div>

            <div className="tile-rack-rail rack-scroll-fade flex flex-nowrap items-end gap-3 overflow-x-auto pt-4 pb-3 px-4 scrollbar-thin">
              {myHand.map((card, idx) => (
                <div
                  key={card.id}
                  ref={(el) => {
                    desktopCardRefs.current[card.id] = el;
                  }}
                  className="shrink-0"
                >
                  <GameTile
                    color={card.color}
                    value={card.value}
                    isOwn
                    revealed={card.isRevealed}
                    isNew={game.lastDrawnCard?.id === card.id}
                    interactiveTilt
                    animateReveal
                    enableLayout
                    showCornerSuit
                    forcedLocale={activeLocale}
                    feedbackState={tileFeedbackMap[card.id] || null}
                    slotNumber={idx + 1}
                    size="lg"
                    onRepositionJoker={
                      !card.isRevealed && card.value === -1 && !isGameOver
                        ? () => {
                            playTileTap();
                            setSelectedJokerCard(card);
                          }
                        : undefined
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Desktop Right Sidebar: Scrollable Battle Log */}
        <aside className="hidden lg:flex lg:col-span-4 salon-panel rounded-2xl p-4 sm:p-5 flex-col h-[calc(100dvh-9.5rem)] sticky top-[4.75rem] overflow-hidden">
          {renderLogList(desktopLogRef)}
        </aside>
      </div>

      {/* Mobile Sticky Bottom "My Hand Dock" */}
      <section
        className={`mobile-landscape-dock lg:hidden sticky bottom-0 z-30 border-t backdrop-blur-xl px-3 pt-2 sm:pt-2.5 pb-safe-tight shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.28)] ${
          humanEliminated
            ? 'bg-destructive/15 border-destructive/40'
            : 'bg-surface/95 border-border/90'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2 px-0.5 min-h-[32px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-display font-bold text-foreground shrink-0 whitespace-nowrap">
              {t('My Hand', '我的手牌', '내 타일', '自分の手札')}
            </span>
            {humanEliminated ? (
              <span className="text-[11px] font-semibold text-destructive shrink-0 whitespace-nowrap">
                {t('Eliminated', '已出局', '탈락', '脱落')}
              </span>
            ) : (
              <span className="text-[11px] text-muted-foreground tabular-nums shrink-0 whitespace-nowrap">
                {t('Hidden ', '暗牌 ', '비공개 ', '伏せ ')}
                <strong className="text-jade">{myHiddenCount}</strong>/{myHand.length}
              </span>
            )}
          </div>

          {isSetupPhase ? (
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmSetup}
              className="h-8 px-3 rounded-lg bg-jade hover:bg-jade/90 text-jade-foreground text-xs font-bold shrink-0 whitespace-nowrap shadow-sm active:scale-95 transition-[transform,background-color] duration-150"
            >
              {t('Confirm Hand', '确认手牌', '배치 완료', '配置確定')}
            </Button>
          ) : isMyTurn && game.turnStatus === 'guessing_again' && !isGameOver ? (
            <Button
              type="button"
              size="sm"
              onClick={handlePassTurn}
              className="h-8 px-3 rounded-lg bg-brass hover:bg-brass/90 text-brass-foreground text-xs font-bold shrink-0 whitespace-nowrap shadow-sm active:scale-95 transition-[transform,background-color] duration-150"
            >
              {t('Pass / End Turn', '收手结束', '차례 넘기기', 'ステイ')}
            </Button>
          ) : (
            <span className="text-[11px] text-muted-foreground truncate">
              {t('Low → High · Swipe', '左小右大 · 滑动查看', '오름차순 · 스와이프', '左小右大・スワイプ')}
            </span>
          )}
        </div>

        <div className="rack-scroll-fade flex flex-nowrap items-end gap-2 overflow-x-auto snap-x snap-proximity overscroll-x-contain pt-3.5 sm:pt-4 pb-1.5 sm:pb-2 px-3 no-scrollbar">
          {myHand.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                mobileCardRefs.current[card.id] = el;
              }}
              className="shrink-0 snap-center"
            >
              <GameTile
                color={card.color}
                value={card.value}
                isOwn
                revealed={card.isRevealed}
                isNew={game.lastDrawnCard?.id === card.id}
                animateReveal
                enableLayout
                showCornerSuit
                forcedLocale={activeLocale}
                feedbackState={tileFeedbackMap[card.id] || null}
                slotNumber={idx + 1}
                size="md"
                onRepositionJoker={
                  !card.isRevealed && card.value === -1 && !isGameOver
                    ? () => {
                        playTileTap();
                        setSelectedJokerCard(card);
                      }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* --- MODALS & DRAWERS --- */}

      {/* Mobile More Actions Bottom Sheet */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <div
            className="sm:hidden fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-end"
            onClick={() => setMobileMoreOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full salon-panel rounded-t-3xl p-4 pb-safe shadow-2xl max-h-[85dvh] overflow-y-auto overscroll-contain"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto mb-3 shrink-0" />
              <div className="flex items-center justify-between px-1 pb-2.5 mb-2 border-b border-border/70">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-foreground">
                    {t('Solo Match Options', '单人局菜单', '솔로 대전 메뉴', 'ソロ対戦メニュー')}
                  </h3>
                  <p className="text-[12px] text-muted-foreground truncate">{modeSummary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle shrink-0"
                  aria-label={t('Close menu', '关闭菜单', '메뉴 닫기', 'メニューを閉じる')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    startNewMatch(botCount, difficulty);
                  }}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    <RotateCcw className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                    <span>{t('Restart Match', '重新发牌开局', '새 대국 시작', '新しい対局を始める')}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    returnToSetup();
                  }}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    <Settings2 className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                    <span>{t('Change Mode / Difficulty', '更改人数或难度', '모드/난이도 변경', '人数・難易度を変更')}</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setRulesOpen(true);
                  }}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    <BookOpen className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                    <span>{t('Quick Rules', '规则速查', '규칙 요약', '早見ルール')}</span>
                  </span>
                </button>

                <div className="w-full px-3.5 py-2.5 rounded-xl bg-surface-subtle/55 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-3 text-foreground font-semibold text-sm">
                      <Globe className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                      <span>{t('Language', '界面语言', '언어 설정', '表示言語')}</span>
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      {LOCALE_LABELS[activeLocale].native}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SUPPORTED_LOCALES.map((loc) => {
                      const isSelected = loc === activeLocale;
                      return (
                        <Link
                          key={loc}
                          href={SOLO_ROUTE_MAP[loc]}
                          onClick={() => {
                            playTileTap();
                            setLang(loc);
                            setMobileMoreOpen(false);
                          }}
                          className={`h-9 px-1.5 rounded-lg text-xs font-display font-bold whitespace-nowrap flex items-center justify-center transition-[background-color,color,border-color] duration-150 ${
                            isSelected
                              ? 'bg-jade text-jade-foreground border border-jade shadow-sm'
                              : 'bg-surface border border-border text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {LOCALE_LABELS[loc].short}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleToggleSound}
                  aria-pressed={soundMuted}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    {soundMuted ? (
                      <VolumeX className="w-[18px] h-[18px] text-muted-foreground shrink-0" strokeWidth={2} />
                    ) : (
                      <Volume2 className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                    )}
                    <span>{t('Sound Effects', '音效开关', '효과음', '効果音')}</span>
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {soundMuted
                      ? t('Muted', '已静音', '음소거', '消音')
                      : t('On', '开启', '켜짐', 'オン')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    {theme === 'light' ? (
                      <Moon className="w-[18px] h-[18px] text-muted-foreground shrink-0" strokeWidth={2} />
                    ) : (
                      <Sun className="w-[18px] h-[18px] text-brass shrink-0" strokeWidth={2} />
                    )}
                    <span>{t('Theme', '明暗主题', '화면 테마', 'テーマ切替')}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {theme === 'light'
                      ? t('Light', '浅色', '라이트', 'ライト')
                      : t('Dark', '深色', '다크', 'ダーク')}
                  </span>
                </button>

                <div className="h-px bg-border/70 my-1.5" />

                <button
                  type="button"
                  disabled={humanEliminated || isGameOver}
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setSurrenderModalOpen(true);
                  }}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-brass-soft/55 hover:bg-brass-soft text-brass font-semibold text-sm disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99] transition-[background-color,transform] duration-150"
                >
                  <span className="inline-flex items-center gap-3">
                    <Flag className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} />
                    <span>{t('Surrender', '认输', '기권', '降参')}</span>
                  </span>
                </button>

                <Link
                  href="/"
                  onClick={() => setLang(activeLocale)}
                  className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Users className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                    <span>{t('Online Multiplayer Lobby', '前往真人联机大厅', '온라인 멀티 로비', 'オンライン対戦ロビー')}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile/Tablet Battle Log Drawer */}
      <AnimatePresence>
        {mobileLogOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-end"
            onClick={() => setMobileLogOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full h-[72dvh] salon-panel rounded-t-3xl p-4 pb-safe flex flex-col shadow-2xl overscroll-contain"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto mb-3 shrink-0" />
              <div className="flex items-center justify-end -mt-2 mb-1">
                <button
                  type="button"
                  onClick={() => setMobileLogOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                  aria-label={t('Close battle log', '关闭对局战报', '대국 기록 닫기', '対局ログを閉じる')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 flex flex-col min-h-0">{renderLogList(mobileLogRef)}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Neutral 0–11 + Wildcard (-) Guess Bottom Sheet (ZERO hints / ZERO highlighting!) */}
      <AnimatePresence>
        {guessTarget && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            onClick={() => {
              setGuessTarget(null);
              setGuessValue('');
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="salon-panel rounded-t-3xl sm:rounded-2xl p-4 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl max-h-[90dvh] overflow-y-auto overscroll-contain"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-2" />

              <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[16px] sm:text-lg font-bold text-foreground truncate">
                    {t(
                      `Guess ${guessTarget.username}’s Tile #${guessTarget.cardIndex + 1}`,
                      `指认 ${guessTarget.username} 的第 ${guessTarget.cardIndex + 1} 张牌`,
                      `${guessTarget.username}의 ${guessTarget.cardIndex + 1}번째 타일 추리`,
                      `${guessTarget.username}の${guessTarget.cardIndex + 1}枚目を推理`
                    )}
                  </h3>
                  <p className="text-[12px] sm:text-[13px] text-muted-foreground mt-0.5">
                    {pickLocale(activeLocale, {
                      en: (
                        <>
                          Target:{' '}
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? 'Black' : 'White'}
                          </strong>
                          {' · Pick 0–11 or Wildcard (-)'}
                        </>
                      ),
                      zh: (
                        <>
                          目标颜色：
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? '黑牌' : '白牌'}
                          </strong>
                          {' · 选择 0–11 或百搭（-）'}
                        </>
                      ),
                      ko: (
                        <>
                          대상 색상:{' '}
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? '검은색 타일' : '흰색 타일'}
                          </strong>
                          {' · 0–11 또는 조커(-) 선택'}
                        </>
                      ),
                      ja: (
                        <>
                          対象の色：
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? '黒カード' : '白カード'}
                          </strong>
                          {'・0〜11またはジョーカー(-)を選択'}
                        </>
                      ),
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGuessTarget(null);
                    setGuessValue('');
                  }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle shrink-0"
                  aria-label={t('Close guess sheet', '关闭猜牌面板', '추리 창 닫기', '推理パネルを閉じる')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Revealed Neighbor Context Preview Strip */}
              <div className="baize-felt rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2.5 mb-2.5 sm:mb-3 overflow-x-auto no-scrollbar rack-scroll-fade overscroll-x-contain">
                <div className="flex items-end gap-1.5 sm:gap-2 min-w-max py-0.5 sm:py-1 px-1.5 sm:px-2">
                  {targetOpponentHand.map((card, idx) => (
                    <div
                      key={card.id}
                      ref={card.id === guessTarget.cardId ? guessPreviewTileRef : undefined}
                      className="shrink-0"
                    >
                      <GameTile
                        color={card.color}
                        value={card.value}
                        revealed={card.isRevealed}
                        isTargeted={card.id === guessTarget.cardId}
                        slotNumber={idx + 1}
                        size="xs"
                        showCornerSuit={false}
                        forcedLocale={activeLocale}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 100% Neutral Number Keypad (0–11 + Wildcard) */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                {Array.from({ length: 12 }, (_, i) => {
                  const isSelected = guessValue === i.toString();
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        playTileTap();
                        setGuessValue(i.toString());
                      }}
                      className={`h-11 sm:h-12 rounded-xl font-display font-bold tabular-nums border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-95 flex items-center justify-center leading-none text-base sm:text-lg ${
                        isSelected
                          ? 'bg-jade text-jade-foreground border-jade shadow-md scale-[1.02]'
                          : 'bg-surface-subtle border-border text-foreground hover:border-jade/55 hover:bg-surface'
                      }`}
                    >
                      <span>{i}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    playTileTap();
                    setGuessValue('-');
                  }}
                  className={`col-span-4 h-10 sm:h-11 rounded-xl font-display font-bold border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-[0.98] text-sm flex items-center justify-center gap-2 ${
                    guessValue === '-'
                      ? 'bg-brass text-brass-foreground border-brass shadow-md'
                      : 'bg-brass-soft/80 border-brass/40 text-brass hover:bg-brass-soft'
                  }`}
                >
                  <span>-</span>
                  <span>{t('Wildcard Joker', '任意百搭牌', '조커 (-)', 'ジョーカー')}</span>
                </button>
              </div>

              <div className="flex gap-2.5">
                <Button
                  type="button"
                  onClick={() => {
                    setGuessTarget(null);
                    setGuessValue('');
                  }}
                  variant="outline"
                  className="flex-1 h-11 sm:h-12 rounded-xl"
                >
                  {t('Cancel', '取消', '취소', 'キャンセル')}
                </Button>
                <Button
                  type="button"
                  onClick={handleSubmitGuess}
                  disabled={guessValue === ''}
                  className="flex-[1.6] h-11 sm:h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm"
                >
                  {guessValue === ''
                    ? t('Select a Value', '请选择数字', '숫자를 선택하세요', '数字を選択')
                    : t(
                        `Confirm [${guessValue}]`,
                        `确认猜测 [${guessValue}]`,
                        `추리 확정 [${guessValue}]`,
                        `アタック確定 [${guessValue}]`
                      )}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Joker Slot Reposition Modal */}
      <AnimatePresence>{renderJokerModal()}</AnimatePresence>

      {/* Match Scores Modal */}
      <AnimatePresence>
        {scoresOpen && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            onClick={() => setScoresOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl max-h-[88dvh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-3" />
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/70">
                <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-brass" />
                  {t('Match Guess Accuracy', '本局命中统计', '이번 판 적중률', '対局アタック成績')}
                </h3>
                <button
                  type="button"
                  aria-label={t('Close scores', '关闭统计', '순위 닫기', '成績を閉じる')}
                  onClick={() => setScoresOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {Object.entries(
                  game.killStats ||
                    Object.fromEntries(match.players.map((p) => [p.username, { correct: 0, wrong: 0 }]))
                )
                  .sort(([, a], [, b]) => b.correct - a.correct)
                  .map(([username, stat], index) => {
                    const total = stat.correct + stat.wrong;
                    const accuracy = total > 0 ? Math.round((stat.correct / total) * 100) : null;
                    return (
                      <div
                        key={username}
                        className="flex items-center justify-between gap-2 rounded-xl bg-surface-subtle border border-border/60 px-3.5 py-2.5 text-sm tabular-nums"
                      >
                        <span className="font-bold text-foreground truncate">
                          <span className="text-muted-foreground mr-2.5 font-display">{index + 1}</span>
                          {username}
                        </span>
                        <span className="text-[12.5px] shrink-0">
                          <b className="text-jade">
                            {t(`Hit ${stat.correct}`, `猜中 ${stat.correct}`, `적중 ${stat.correct}`, `的中 ${stat.correct}`)}
                          </b>
                          <span className="text-muted-foreground/50 mx-1.5">·</span>
                          <b className="text-destructive">
                            {t(`Miss ${stat.wrong}`, `猜错 ${stat.wrong}`, `실패 ${stat.wrong}`, `外れ ${stat.wrong}`)}
                          </b>
                          {accuracy !== null && (
                            <>
                              <span className="text-muted-foreground/50 mx-1.5">·</span>
                              <b className="text-brass">{accuracy}%</b>
                            </>
                          )}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quick Rules Modal */}
      <AnimatePresence>
        {rulesOpen && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            onClick={() => setRulesOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
              <div className="flex items-center justify-between pb-3 border-b border-border/70">
                <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-jade" />
                  {t('Quick Rules', '规则速查', '규칙 요약', '早見ルール')}
                </h3>
                <button
                  type="button"
                  aria-label={t('Close rules', '关闭规则', '규칙 닫기', 'ルールを閉じる')}
                  onClick={() => setRulesOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                {pickLocale(activeLocale, {
                  en: (
                    <>
                      <p>
                        <strong className="text-foreground">1. Sorting Order: </strong>
                        Tiles 0–11 sort strictly ascending left to right. On ties,{' '}
                        <strong className="text-foreground">Black always sits left of White</strong>.
                      </p>
                      <p>
                        <strong className="text-foreground">2. Wildcards (-): </strong>
                        One Black and one White wildcard can sit in any gap, breaking normal order.
                      </p>
                      <p>
                        <strong className="text-foreground">3. Turn Flow: </strong>
                        Draw 1 Black or White tile, then tap an AI tile to guess. Hit to chain or pass; miss and your drawn tile (or leftmost hidden tile on a chained miss) is revealed.
                      </p>
                      <p>
                        <strong className="text-foreground">4. Fair AI: </strong>
                        Bots only see their own hand, revealed tiles, and public misses — zero peeking.
                      </p>
                    </>
                  ),
                  zh: (
                    <>
                      <p>
                        <strong className="text-foreground">1. 排列顺序：</strong>
                        普通牌 0–11 由左至右严格升序排列；数字相同时，<strong className="text-foreground">黑牌一定在白牌左侧</strong>。
                      </p>
                      <p>
                        <strong className="text-foreground">2. 百搭牌（-）：</strong>
                        黑白各 1 张，可自由插在任意缝隙中，不受升序限制。
                      </p>
                      <p>
                        <strong className="text-foreground">3. 回合流程：</strong>
                        先摸 1 张黑牌或白牌，再点击 AI 暗牌猜数。猜中可连猜或收手；首猜错公开新摸牌，连猜失手则公开最左侧剩余暗牌。
                      </p>
                      <p>
                        <strong className="text-foreground">4. 公平 AI：</strong>
                        机器人只看自己手牌、场上公开牌与猜错记录，绝不偷看你的暗牌。
                      </p>
                    </>
                  ),
                  ko: (
                    <>
                      <p>
                        <strong className="text-foreground">1. 정렬 규칙: </strong>
                        0–11은 왼쪽에서 오른쪽으로 오름차순 정렬되며, 같은 숫자일 때는{' '}
                        <strong className="text-foreground">검은색이 항상 흰색 왼쪽</strong>입니다.
                      </p>
                      <p>
                        <strong className="text-foreground">2. 조커(-): </strong>
                        검은색·흰색 각 1장씩 있으며, 어느 틈에나 자유롭게 끼워 넣을 수 있습니다.
                      </p>
                      <p>
                        <strong className="text-foreground">3. 차례 진행: </strong>
                        타일 1장을 가져온 뒤 AI 타일을 추리합니다. 적중 시 연속 추리 또는 패스, 실패 시 새 타일(연속 추리 실패 시 맨 왼쪽 비공개 타일)이 공개됩니다.
                      </p>
                      <p>
                        <strong className="text-foreground">4. 공정한 AI: </strong>
                        AI는 자신의 패, 공개 타일, 오답 기록만 보고 추리하며 절대 훔쳐보지 않습니다.
                      </p>
                    </>
                  ),
                  ja: (
                    <>
                      <p>
                        <strong className="text-foreground">1. 並び順：</strong>
                        0〜11は左から右へ昇順。同数字は{' '}
                        <strong className="text-foreground">必ず黒が左・白が右</strong>です。
                      </p>
                      <p>
                        <strong className="text-foreground">2. ジョーカー(-)：</strong>
                        黒・白各1枚あり、昇順を無視して好きな隙間に差し込めます。
                      </p>
                      <p>
                        <strong className="text-foreground">3. ターンの流れ：</strong>
                        山札から1枚引き、AIの伏せカードへアタック。的中すれば連続アタックかステイ。外れると引いたカード（連続アタック外れは左端の伏せカード）が公開されます。
                      </p>
                      <p>
                        <strong className="text-foreground">4. 公平なAI：</strong>
                        AIは自分の手札・公開カード・過去の外れ宣言のみで推理し、絶対に覗き見しません。
                      </p>
                    </>
                  ),
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Surrender Confirmation Modal */}
      <AnimatePresence>
        {surrenderModalOpen && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            onClick={() => setSurrenderModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-sm w-full shadow-2xl space-y-4 overscroll-contain"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
              <div className="flex items-center gap-2.5 text-brass">
                <Flag className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <h3 className="font-display text-lg font-bold text-foreground">
                  {t('Confirm Surrender?', '确认认输？', '기권하시겠습니까?', '降参しますか？')}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(
                  'All of your tiles will be revealed immediately. You can start a fresh match anytime.',
                  '认输后你的所有手牌将立即公开，随时可以重新开局。',
                  '기권하면 내 모든 타일이 즉시 공개됩니다. 언제든 새 대국을 시작할 수 있습니다.',
                  '降参すると自分の手札がすべて公開されます。いつでも新しい対局を始められます。'
                )}
              </p>
              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  onClick={() => setSurrenderModalOpen(false)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  {t('Cancel', '取消', '취소', 'キャンセル')}
                </Button>
                <Button
                  type="button"
                  onClick={handleSurrender}
                  className="flex-1 h-11 bg-brass hover:bg-brass/90 text-brass-foreground font-bold rounded-xl"
                >
                  {t('Surrender', '确认认输', '기권 확인', '降参する')}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* End-of-Match Settlement Modal */}
      <AnimatePresence>
        {isGameOver && !settlementDismissed && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center z-50 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden salon-panel border-brass/60 rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 pb-safe sm:max-w-lg w-full shadow-2xl text-center space-y-4 max-h-[92dvh] overflow-y-auto overscroll-contain"
            >
              {game.winner === humanUsername && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top,hsl(var(--brass)/0.28),transparent_72%)]"
                  />
                  <VictoryParticles />
                </>
              )}

              <button
                type="button"
                onClick={() => setSettlementDismissed(true)}
                aria-label={t('Inspect final board', '查看终局牌面', '최종 보드 보기', '最終盤面を見る')}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative z-10 w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
              <div className="relative z-10 w-14 h-14 rounded-2xl bg-brass-soft border border-brass/45 text-brass flex items-center justify-center mx-auto shadow-[0_0_24px_-4px_hsl(var(--brass)/0.5)]">
                <Trophy className="w-7 h-7" strokeWidth={2.2} />
              </div>

              <div className="relative z-10">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  {game.winner === humanUsername
                    ? t(
                        'Victory! You Cracked the AI’s Code!',
                        '恭喜获胜！你识破了所有 AI 的密码！',
                        '승리! 모든 AI의 코드를 해독했습니다!',
                        '勝利！見事にAIのコードを解読しました！'
                      )
                    : t(
                        `${game.winner || 'AI'} Wins This Round`,
                        `${game.winner || 'AI'} 赢得了本局胜利`,
                        `${game.winner || 'AI'} 승리`,
                        `${game.winner || 'AI'} の勝利`
                      )}
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {modeSummary}
                </p>
              </div>

              {/* Full Revealed Hands & Hit Accuracy */}
              <div className="relative z-10 baize-felt p-3.5 rounded-2xl text-[13px] text-left space-y-2.5">
                <div className="font-bold text-foreground border-b border-border/60 pb-2 flex items-center justify-between gap-2">
                  <span>{t('Final Hands & Accuracy', '全员底牌与命中率', '최종 패 & 적중률', '最終手札＆的中率')}</span>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1 pb-1 scrollbar-thin">
                  {match.players.map((player) => {
                    const hand = game.hands[player.username] || [];
                    const stat = game.killStats?.[player.username] || { correct: 0, wrong: 0 };
                    const total = stat.correct + stat.wrong;
                    const acc = total > 0 ? Math.round((stat.correct / total) * 100) : null;
                    const isWinnerPlayer = player.username === game.winner;

                    return (
                      <div
                        key={player.username}
                        className="space-y-1.5 pb-3 border-b border-border/50 last:border-0 last:pb-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-bold text-foreground inline-flex items-center gap-1.5">
                            <span>{player.username}</span>
                            {isWinnerPlayer && (
                              <span className="text-[10.5px] px-1.5 py-0.5 rounded-full bg-brass text-brass-foreground font-display font-bold">
                                {t('Winner', '胜者', '우승', '勝者')}
                              </span>
                            )}
                          </span>
                          <span className="text-[11.5px] tabular-nums text-muted-foreground">
                            <b className="text-jade">{stat.correct}</b>
                            {' / '}
                            <b className="text-destructive">{stat.wrong}</b>
                            {acc !== null && (
                              <span className="ml-1.5 text-brass font-bold">({acc}%)</span>
                            )}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-end gap-2 pt-0.5 pb-1.5">
                          {hand.map((card, cIdx) => (
                            <GameTile
                              key={card.id}
                              color={card.color}
                              value={card.value}
                              revealed
                              animateReveal
                              revealDelay={cIdx * 0.04}
                              size="xs"
                              showCornerSuit={false}
                              forcedLocale={activeLocale}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Post-Match Action Buttons */}
              <div className="relative z-10 flex flex-col gap-2.5 pt-1">
                <Button
                  type="button"
                  onClick={() => startNewMatch(botCount, difficulty)}
                  className="w-full h-11 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-display font-bold text-sm gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('Play Again', '再来一局', '다시 하기', 'もう一戦する')}</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleShareResult}
                  className="w-full h-10 rounded-xl border-brass/50 bg-brass-soft/40 hover:bg-brass-soft/75 text-foreground font-display font-bold text-sm gap-2"
                >
                  {shareCopied ? (
                    <>
                      <Check className="w-4 h-4 text-jade" />
                      <span>
                        {t(
                          'Result Copied! Paste to Challenge Friends',
                          '已复制战绩！粘贴发给好友挑战',
                          '결과 복사됨! 친구에게 공유해 보세요',
                          '結果をコピーしました！友達に挑戦しよう'
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-brass" />
                      <span>
                        {t('Share Result Challenge', '分享战绩挑战好友', '전적 공유하고 도전장 보내기', '戦績をシェアして挑戦状を送る')}
                      </span>
                    </>
                  )}
                </Button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={returnToSetup}
                    className="h-11 rounded-xl font-semibold text-sm gap-1.5"
                  >
                    <Settings2 className="w-4 h-4" />
                    <span>
                      {t('Change Mode / Difficulty', '更改人数 / 难度', '모드 / 난이도 변경', '人数・難易度変更')}
                    </span>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="h-11 rounded-xl font-semibold text-sm border-jade/45 text-jade hover:bg-jade-soft/50 gap-1.5"
                  >
                    <Link href="/" onClick={() => setLang(activeLocale)}>
                      <Users className="w-4 h-4" />
                      <span>
                        {t('Play Online with Friends', '和好友在线联机', '친구와 온라인 대전', '友達とオンライン対戦')}
                      </span>
                    </Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
