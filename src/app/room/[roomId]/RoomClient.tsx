'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Play,
  LogOut,
  Users,
  Crown,
  Send,
  AlertCircle,
  Sun,
  Moon,
  Lock,
  Flag,
  Sparkles,
  Clock,
  Trophy,
  MessageSquare,
  BookOpen,
  Copy,
  Check,
  X,
  ArrowRight,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Flame,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { GameData, Card as GameCard, getCardDisplayValue } from '@/lib/gameLogic';
import { useTheme } from '@/lib/useTheme';
import { translateServerError, translateServerLog, useLanguage } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import {
  isSoundMuted,
  toggleSoundMuted,
  playTileTap,
  playTileDraw,
  playGuessHit,
  playGuessMiss,
  playTurnAlert,
  playVictoryFanfare,
} from '@/lib/soundEffects';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { TileStackButton } from '@/components/room/TileStackButton';
import { LogEntryCard } from '@/components/room/LogEntryCard';
import { VictoryParticles } from '@/components/room/VictoryParticles';

const LOBBY_TIPS_ZH = [
  '同数字的两张牌，黑牌永远在白牌左侧——这是最快的定位线索。',
  '百搭牌（-）可自由插入任意位置，当对手某处数字违背升序时，多半藏着百搭牌。',
  '连猜风险与收益并存：猜错会被迫公开本轮刚摸的牌，适时收手同样是高手策略。',
  '先扫一眼自己手牌与场上公开牌，排除已出现的同色数字，推理效率翻倍。',
];

const LOBBY_TIPS_EN = [
  'On equal numbers, Black always sits to the left of White — your fastest deduction clue.',
  'Wildcards (-) can fit anywhere; whenever a sequence seems broken, suspect a hidden wildcard.',
  'Chaining guesses is high-reward, high-risk: a miss exposes your newly drawn tile. Passing safely is smart play.',
  'Scan your own hand and revealed tiles first to eliminate same-color numbers you already know.',
];

interface Player {
  id: string;
  username: string;
  isHost: boolean;
}

interface Room {
  id: string;
  name: string;
  isPasswordProtected?: boolean;
  status: 'waiting' | 'playing' | 'settling' | 'finished' | 'closed';
  maxPlayers: number;
}

interface ChatMessage {
  username: string;
  message: string;
  timestamp: string;
}

export default function RoomPage({ params }: { params: { roomId: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  let playerName = searchParams.get('name');
  if (!playerName && typeof window !== 'undefined') {
    try {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        if (parsed?.username) {
          playerName = parsed.username;
        }
      }
    } catch (e) {
      // ignore
    }
  }
  const { roomId } = params;
  const { theme, toggleTheme } = useTheme();
  const { lang, isEn, toggleLang } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const lobbyTips = isEn ? LOBBY_TIPS_EN : LOBBY_TIPS_ZH;

  // Sound Mute Toggle (SSR-safe hydration sync)
  const [soundMuted, setSoundMutedState] = useState(false);
  useEffect(() => {
    setSoundMutedState(isSoundMuted());
  }, []);
  const handleToggleSound = useCallback(() => {
    const nextMuted = toggleSoundMuted();
    setSoundMutedState(nextMuted);
    if (!nextMuted) {
      playTileTap();
    }
  }, []);

  // Waiting Room Tip Carousel State
  const [activeTipIndex, setActiveTipIndex] = useState(0);

  // Room & Connection States
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState('');

  // Game Play States
  const [gameState, setGameState] = useState<(GameData & { chat?: ChatMessage[] }) | null>(null);
  const latestGameLog = gameState?.logs?.[gameState.logs.length - 1];
  const [guessTarget, setGuessTarget] = useState<{
    username: string;
    cardId: string;
    cardIndex: number;
    color: 'black' | 'white';
  } | null>(null);
  const [guessValue, setGuessValue] = useState<string>('');
  const [surrenderModalOpen, setSurrenderModalOpen] = useState(false);
  const [killBoardOpen, setKillBoardOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [feedFilter, setFeedFilter] = useState<'all' | 'logs' | 'chat'>('all');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [copiedRoomId, setCopiedRoomId] = useState(false);
  const [hasAcknowledgedGameOver, setHasAcknowledgedGameOver] = useState(false);
  const [guessNotification, setGuessNotification] = useState<{
    text: string;
    kind: 'hit' | 'miss' | 'info';
  } | null>(null);
  const [guessStreak, setGuessStreak] = useState(0);
  const guessStreakRef = useRef(0);
  const [tileFeedbackMap, setTileFeedbackMap] = useState<Record<string, 'hit' | 'miss'>>({});
  const feedbackTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const prevHandsRef = useRef<Record<string, GameCard[]> | null>(null);
  const prevIsMyTurnRef = useRef<boolean | null>(null);
  const lastVictoryKeyRef = useRef<string | null>(null);
  const wasPlayingRef = useRef(false);
  const desktopCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mobileCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const guessPreviewTileRef = useRef<HTMLDivElement | null>(null);
  const lastScrolledDrawnIdRef = useRef<string | null>(null);
  const guessSubmittingRef = useRef(false);
  const lastNotifiedLogRef = useRef<string | null>(null);
  const lastLogCountRef = useRef(0);
  const lastChatCountRef = useRef(0);
  const hasSeenLogsRef = useRef(false);

  const scheduleTileFeedback = useCallback((cardIds: string[], kind: 'hit' | 'miss') => {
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

  useEffect(() => {
    const timers = feedbackTimersRef.current;
    return () => {
      Object.values(timers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  // Waiting room rotating deduction tips (every 8s)
  useEffect(() => {
    if (room?.status === 'playing') return;
    const timer = setInterval(() => {
      setActiveTipIndex((prev) => (prev + 1) % LOBBY_TIPS_ZH.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [room?.status]);

  // Track unread chat messages for mobile drawer badge
  useEffect(() => {
    const count = gameState?.chat?.length || 0;
    if (mobileChatOpen) {
      setUnreadChatCount(0);
      lastChatCountRef.current = count;
      return;
    }
    if (count > lastChatCountRef.current) {
      const added = count - lastChatCountRef.current;
      // Only increment if it's not the very first snapshot load
      if (lastChatCountRef.current > 0 || hasSeenLogsRef.current) {
        setUnreadChatCount((prev) => prev + added);
      }
    }
    lastChatCountRef.current = count;
  }, [gameState?.chat?.length, mobileChatOpen]);

  // Show each newly received guess result as a transient notification + sound + tile feedback
  useEffect(() => {
    const logs = gameState?.logs || [];
    const currentHands = gameState?.hands || null;
    if (!gameState?.logs) {
      prevHandsRef.current = currentHands;
      return;
    }
    const previousHands = prevHandsRef.current;
    prevHandsRef.current = currentHands;

    const previousCount = lastLogCountRef.current;
    lastLogCountRef.current = logs.length;
    if (!hasSeenLogsRef.current) {
      hasSeenLogsRef.current = true;
      return;
    }

    const newLogs = logs.slice(Math.max(0, previousCount));
    const guessLog = [...newLogs].reverse().find((log) => log.includes('猜'));
    if (!guessLog) return;
    const logKey = `${logs.length}:${guessLog}`;
    if (logKey === lastNotifiedLogRef.current) return;
    lastNotifiedLogRef.current = logKey;

    const isHit = guessLog.includes('猜对') || guessLog.includes('猜中');
    const isMiss = guessLog.includes('猜错');
    const kind: 'hit' | 'miss' | 'info' = isHit ? 'hit' : isMiss ? 'miss' : 'info';

    setGuessNotification({ text: guessLog, kind });

    // Compute newly revealed tiles between previousHands and currentHands
    const newlyRevealedIds: string[] = [];
    if (previousHands && currentHands) {
      for (const [uname, hand] of Object.entries(currentHands)) {
        const prevHand = previousHands[uname] || [];
        hand.forEach((card) => {
          const prevCard = prevHand.find((c) => c.id === card.id);
          if (card.isRevealed && prevCard && !prevCard.isRevealed) {
            newlyRevealedIds.push(card.id);
          }
        });
      }
    }

    if (isHit) {
      const nextStreak = guessStreakRef.current + 1;
      guessStreakRef.current = nextStreak;
      setGuessStreak(nextStreak);
      playGuessHit(nextStreak);
      scheduleTileFeedback(newlyRevealedIds, 'hit');
    } else if (isMiss) {
      guessStreakRef.current = 0;
      setGuessStreak(0);
      playGuessMiss();
      scheduleTileFeedback(newlyRevealedIds, 'miss');
    }

    const timer = setTimeout(() => setGuessNotification(null), 9000);
    return () => clearTimeout(timer);
  }, [gameState?.logs?.length, latestGameLog, gameState?.hands, scheduleTileFeedback]);

  // Reset guess streak whenever turn changes or leaves guessing_again
  const hasGameState = Boolean(gameState);
  const currentTurn = gameState?.currentTurn;
  const currentTurnStatus = gameState?.turnStatus;
  const currentWinner = gameState?.winner;

  useEffect(() => {
    if (
      !hasGameState ||
      room?.status !== 'playing' ||
      currentTurnStatus === 'drawing' ||
      currentTurnStatus === 'setup' ||
      currentTurnStatus === 'ended'
    ) {
      guessStreakRef.current = 0;
      setGuessStreak(0);
    }
  }, [hasGameState, currentTurn, currentTurnStatus, room?.status]);

  // Play gentle bell when turn transitions to me (never on initial hydration)
  useEffect(() => {
    if (
      !hasGameState ||
      room?.status !== 'playing' ||
      currentWinner ||
      currentTurnStatus === 'ended' ||
      currentTurnStatus === 'setup'
    ) {
      prevIsMyTurnRef.current = null;
      return;
    }
    const nowMyTurn = currentTurn === playerName;
    if (prevIsMyTurnRef.current === false && nowMyTurn) {
      playTurnAlert();
    }
    prevIsMyTurnRef.current = nowMyTurn;
  }, [hasGameState, currentTurn, currentTurnStatus, currentWinner, room?.status, playerName]);

  // Play victory fanfare and track match completion once when a live match ends
  useEffect(() => {
    if (room?.status === 'playing' && !gameState?.winner && gameState?.turnStatus !== 'ended') {
      wasPlayingRef.current = true;
      return;
    }
    if (!gameState?.winner || (gameState.turnStatus !== 'ended' && room?.status !== 'finished')) {
      return;
    }
    const key = `${roomId}:${gameState.winner}:${gameState.logs?.length || 0}`;
    if (lastVictoryKeyRef.current === key) return;
    lastVictoryKeyRef.current = key;
    if (wasPlayingRef.current) {
      wasPlayingRef.current = false;
      trackEvent('game_finish', {
        isWinner: gameState.winner === playerName,
        playerCount: players.length || Object.keys(gameState.hands || {}).length,
      });
    }
    if (gameState.winner === playerName) {
      playVictoryFanfare();
    }
  }, [gameState?.winner, gameState?.turnStatus, gameState?.logs?.length, gameState?.hands, room?.status, roomId, playerName, players.length]);

  // Smoothly scroll newly drawn tile into view on both desktop and mobile hand racks
  useEffect(() => {
    const drawnId = gameState?.lastDrawnCard?.id;
    if (!drawnId || drawnId === lastScrolledDrawnIdRef.current) return;
    if (gameState?.currentTurn !== playerName) return;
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
  }, [gameState?.lastDrawnCard?.id, gameState?.currentTurn, playerName, shouldReduceMotion]);

  useEffect(() => {
    if (
      room?.status !== 'playing' ||
      gameState?.turnStatus === 'ended' ||
      gameState?.turnStatus === 'setup'
    ) {
      setGuessNotification(null);
      lastNotifiedLogRef.current = null;
      lastLogCountRef.current = gameState?.logs?.length || 0;
      hasSeenLogsRef.current = Boolean(gameState?.logs);
    }
  }, [room?.status, gameState?.turnStatus]);

  useEffect(() => {
    if (
      room?.status === 'playing' &&
      gameState &&
      !gameState.winner &&
      gameState.turnStatus !== 'ended'
    ) {
      setHasAcknowledgedGameOver(false);
    }
  }, [room?.status, gameState?.winner, gameState?.turnStatus]);

  // User Stats State
  const [userStats, setUserStats] = useState<{
    totalGames: number;
    totalWins: number;
    totalLosses: number;
  } | null>(null);

  // 30-second Turn Inaction Reminder States
  const [turnSeconds, setTurnSeconds] = useState<number>(0);
  const [turnWarningMsg, setTurnWarningMsg] = useState<string>('');
  const lastTurnKeyRef = useRef<string>('');

  // Wildcard Joker (-) Repositioning State
  const [selectedJokerCard, setSelectedJokerCard] = useState<GameCard | null>(null);
  const lastPromptedJokerRef = useRef<string | null>(null);
  const promptedSetupJokersRef = useRef<Set<string>>(new Set());
  const setupHandSignatureRef = useRef('');
  const setupStatusRef = useRef<string | null>(null);

  useEffect(() => {
    const drawn = gameState?.lastDrawnCard;
    if (gameState?.turnStatus === 'setup' && gameState.setupPending?.includes(playerName || '')) {
      if (setupStatusRef.current !== 'setup') {
        promptedSetupJokersRef.current.clear();
        setupHandSignatureRef.current = '';
        setupStatusRef.current = 'setup';
      }
      const ownHand = gameState.hands?.[playerName || ''] || [];
      const signature = ownHand
        .map((card: any) => card.id)
        .sort()
        .join('|');
      if (setupHandSignatureRef.current !== signature) {
        setupHandSignatureRef.current = signature;
        promptedSetupJokersRef.current.clear();
      }
      const initialJoker = ownHand.find(
        (card: any) => card.value === -1 && !promptedSetupJokersRef.current.has(card.id)
      );
      if (initialJoker) {
        promptedSetupJokersRef.current.add(initialJoker.id);
        lastPromptedJokerRef.current = `setup:${initialJoker.id}`;
        setSelectedJokerCard(initialJoker);
      }
      return;
    }
    setupStatusRef.current = gameState?.turnStatus || null;
    if (
      drawn?.value === -1 &&
      gameState?.currentTurn === playerName &&
      gameState.turnStatus === 'guessing'
    ) {
      if (lastPromptedJokerRef.current !== drawn.id) {
        lastPromptedJokerRef.current = drawn.id;
        setSelectedJokerCard(drawn);
      }
    } else if (!drawn) {
      lastPromptedJokerRef.current = null;
    }
  }, [
    gameState?.lastDrawnCard?.id,
    gameState?.currentTurn,
    gameState?.turnStatus,
    gameState?.setupPending?.join(','),
    gameState?.hands?.[playerName || '']?.map((card: any) => card.id).join(','),
    playerName,
  ]);

  // Auto-center target tile inside the guess sheet neighbor preview strip
  useEffect(() => {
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

  useEffect(() => {
    if (
      !guessTarget &&
      !surrenderModalOpen &&
      !selectedJokerCard &&
      !killBoardOpen &&
      !rulesOpen &&
      !mobileChatOpen &&
      !mobileMoreOpen
    )
      return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setGuessTarget(null);
      setSurrenderModalOpen(false);
      setSelectedJokerCard(null);
      setKillBoardOpen(false);
      setRulesOpen(false);
      setMobileChatOpen(false);
      setMobileMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    guessTarget,
    surrenderModalOpen,
    selectedJokerCard,
    killBoardOpen,
    rulesOpen,
    mobileChatOpen,
    mobileMoreOpen,
  ]);

  const submitJokerReposition = async (cardId: string, slotIndex: number) => {
    try {
      const res = await fetch(`/api/rooms/${roomId}/game`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reposition_joker',
          username: playerName,
          cardId,
          targetSlotIndex: slotIndex,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.gameState) {
          setGameState(data.gameState);
        }
      }
    } catch (e) {
      console.error('调整百搭牌位置失败:', e);
    } finally {
      setSelectedJokerCard(null);
    }
  };

  useEffect(() => {
    if (!gameState || room?.status !== 'playing') {
      setTurnSeconds(0);
      setTurnWarningMsg('');
      lastTurnKeyRef.current = '';
      return;
    }

    const isMyTurn = gameState.currentTurn === playerName;
    const currentTurnKey = `${gameState.currentTurn}_${gameState.turnStatus}_${gameState.winner || ''}`;

    if (lastTurnKeyRef.current !== currentTurnKey) {
      lastTurnKeyRef.current = currentTurnKey;
      setTurnSeconds(0);
      setTurnWarningMsg('');
    }

    if (!isMyTurn || gameState.winner) {
      setTurnSeconds(0);
      setTurnWarningMsg('');
      return;
    }

    const timer = setInterval(() => {
      setTurnSeconds((prev) => {
        const next = prev + 1;
        if (next > 0 && next % 30 === 0) {
          setTurnWarningMsg(String(next));
          playTurnAlert();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState?.currentTurn, gameState?.turnStatus, gameState?.winner, room?.status, playerName]);

  // Chat States
  const [chatMessage, setChatMessage] = useState('');
  const desktopChatRef = useRef<HTMLDivElement>(null);
  const mobileChatRef = useRef<HTMLDivElement>(null);
  const waitingChatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    [desktopChatRef.current, mobileChatRef.current, waitingChatRef.current].forEach((el) => {
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [gameState?.chat?.length, gameState?.logs?.length, mobileChatOpen, feedFilter]);

  // SSE Live Connection
  useEffect(() => {
    if (!playerName) {
      setError('用户名不能为空');
      setIsLoading(false);
      return;
    }

    if (playerName === 'admin') {
      setError('管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！');
      setIsLoading(false);
      return;
    }

    fetchSnapshot();
    let source: EventSource | undefined;
    let reconnect: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      if (document.hidden || source) return;
      source = new EventSource(`/api/rooms/${roomId}/events`);
      setIsLiveConnected(true);
      source.addEventListener('snapshot', (event) => {
        const data = JSON.parse((event as MessageEvent).data);
        setRoom(data.room);
        setPlayers(data.players || []);
        setCurrentPlayer((data.players || []).find((p: Player) => p.username === playerName) || null);
        setGameState(data.gameState || null);
        if (data.user) {
          setUserStats({
            totalGames: data.user.totalGames || 0,
            totalWins: data.user.totalWins || 0,
            totalLosses: data.user.totalLosses || 0,
          });
        }
        setIsLoading(false);
      });
      source.onerror = () => {
        setIsLiveConnected(false);
        source?.close();
        source = undefined;
        if (!document.hidden) reconnect = setTimeout(connect, 2000);
      };
    };
    const disconnect = () => {
      setIsLiveConnected(false);
      if (source) {
        source.close();
        source = undefined;
      }
      if (reconnect) {
        clearTimeout(reconnect);
        reconnect = undefined;
      }
    };
    const onVisibility = () => (document.hidden ? disconnect() : connect());
    document.addEventListener('visibilitychange', onVisibility);
    connect();
    return () => {
      disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [roomId, playerName]);

  // Keep presence alive
  useEffect(() => {
    if (!playerName) return;
    const touchPresence = () => {
      if (!document.hidden) void fetch('/api/online-count', { cache: 'no-store' }).catch(() => {});
    };
    touchPresence();
    const interval = setInterval(touchPresence, 15000);
    document.addEventListener('visibilitychange', touchPresence);
    window.addEventListener('pageshow', touchPresence);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', touchPresence);
      window.removeEventListener('pageshow', touchPresence);
    };
  }, [playerName]);

  const fetchRoomAndPlayers = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setRoom(data.room);
        setPlayers(data.players || []);
        const found = data.players?.find((p: Player) => p.username === playerName);
        if (found) setCurrentPlayer(found);
        setIsLoading(false);
      } else {
        setError('获取房间或玩家信息失败');
        setIsLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError('连接服务器失败，请重试');
      setIsLoading(false);
    }
  };

  const fetchGameState = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/game`);
      if (response.ok) {
        const data = await response.json();
        setGameState(data.gameState);
      }
    } catch (err) {
      console.error('获取游戏状态失败:', err);
    }
  };

  const fetchSnapshot = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/snapshot`);
      if (!response.ok) return;
      const data = await response.json();
      setRoom(data.room);
      setPlayers(data.players || []);
      setCurrentPlayer((data.players || []).find((p: Player) => p.username === playerName) || null);
      setGameState(data.gameState || null);
      if (data.user) {
        setUserStats({
          totalGames: data.user.totalGames || 0,
          totalWins: data.user.totalWins || 0,
          totalLosses: data.user.totalLosses || 0,
        });
      }
      setIsLoading(false);
    } catch (err) {
      console.error('同步房间快照失败:', err);
    }
  };

  const handleStartGame = async () => {
    if (!currentPlayer?.isHost) return;
    try {
      const response = await fetch(`/api/rooms/${roomId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: playerName }),
      });
      if (response.ok) {
        trackEvent('game_start', { playerCount: players.length });
        fetchRoomAndPlayers();
        fetchGameState();
      } else {
        setError('启动游戏失败');
      }
    } catch (err) {
      console.error(err);
      setError('网络故障，启动游戏失败');
    }
  };

  const handleLeaveRoom = async () => {
    try {
      await fetch(`/api/rooms/${roomId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: playerName }),
      });
    } catch (err) {
      console.error(err);
    }
    router.push('/');
  };

  const handleCopyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopiedRoomId(true);
      setTimeout(() => setCopiedRoomId(false), 1800);
    } catch {
      // ignore if clipboard blocked
    }
  };

  const sendGameAction = async (action: string, payload: Record<string, unknown> = {}) => {
    const response = await fetch(`/api/rooms/${roomId}/game`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        username: playerName,
        actionId: crypto.randomUUID(),
        ...payload,
      }),
    });
    const result = await response.json();
    if (!response.ok) {
      const err = Object.assign(new Error(result.error || '游戏动作失败'), { code: result.code });
      throw err;
    }
    if (result.gameState) setGameState(result.gameState);
    return result.gameState;
  };

  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !playerName) return;
    const text = chatMessage.trim();
    setChatMessage('');
    try {
      await sendGameAction('chat', { message: text });
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送消息失败');
    }
  };

  const confirmPrivateSetup = async () => {
    const hadJoker = Boolean(
      playerName && gameState?.hands?.[playerName]?.some((c) => c.value === -1)
    );
    try {
      await sendGameAction('confirm_setup');
      trackEvent('game_setup_confirm', { hadJoker });
    } catch (err) {
      if ((err as any)?.code === 'VERSION_CONFLICT') {
        await fetchSnapshot();
        try {
          await sendGameAction('confirm_setup');
          trackEvent('game_setup_confirm', { hadJoker });
          return;
        } catch {
          /* fall through */
        }
      }
      setError(err instanceof Error ? err.message : '确认手牌失败');
    }
  };

  const drawCard = async (color: 'black' | 'white') => {
    if (
      !gameState ||
      !playerName ||
      gameState.currentTurn !== playerName ||
      gameState.turnStatus !== 'drawing'
    )
      return;
    try {
      const updated = await sendGameAction('draw', { color });
      playTileDraw();
      const card = updated?.lastDrawnCard;
      if (card?.value === -1) setSelectedJokerCard(card);
    } catch (err) {
      setError(err instanceof Error ? err.message : '摸牌失败');
    }
  };

  const submitGuess = async () => {
    if (!gameState || !playerName || !guessTarget || guessValue === '' || guessSubmittingRef.current)
      return;
    if (
      gameState.currentTurn !== playerName ||
      !['guessing', 'guessing_again'].includes(gameState.turnStatus)
    ) {
      setGuessTarget(null);
      setGuessValue('');
      return;
    }

    const serverGuess = guessValue === '-' ? -1 : parseInt(guessValue, 10);
    guessSubmittingRef.current = true;
    try {
      const updated = await sendGameAction('guess', {
        targetUsername: guessTarget.username,
        cardId: guessTarget.cardId,
        guessValue: serverGuess,
      });
      const latestGuessLog = [...(updated?.logs || [])]
        .reverse()
        .find((log: string) => log.includes('猜'));
      const isHit = Boolean(
        latestGuessLog
          ? latestGuessLog.includes('猜对') || latestGuessLog.includes('猜中')
          : updated?.turnStatus === 'guessing_again' || updated?.winner === playerName
      );
      trackEvent('game_guess_result', {
        outcome: isHit ? 'hit' : 'miss',
        isWildcard: serverGuess === -1,
      });
      setGuessTarget(null);
      setGuessValue('');
    } catch (err) {
      const message = err instanceof Error ? err.message : '猜牌失败';
      if (
        message.includes('猜牌参数不合法') ||
        message.includes('当前不是你的回合') ||
        message.includes('当前不能猜牌')
      ) {
        setGuessTarget(null);
        setGuessValue('');
        await fetchSnapshot();
      } else {
        setError(message);
      }
    } finally {
      guessSubmittingRef.current = false;
    }
  };

  const passTurn = async () => {
    if (
      !gameState ||
      !playerName ||
      gameState.currentTurn !== playerName ||
      gameState.turnStatus !== 'guessing_again'
    )
      return;
    try {
      await sendGameAction('pass');
      trackEvent('game_pass', { streak: Math.max(1, guessStreakRef.current) });
    } catch (err) {
      setError(err instanceof Error ? err.message : '跳过回合失败');
    }
  };

  const handleSurrender = async () => {
    if (!gameState || !playerName || room?.status !== 'playing') return;
    try {
      await sendGameAction('surrender');
      trackEvent('game_surrender');
      setSurrenderModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : '认输失败');
    }
  };

  // Helper to render Joker reposition modal (shared between game & waiting states)
  const renderJokerModal = () => {
    if (!selectedJokerCard) return null;
    const ownHand = gameState?.hands?.[playerName!] || [];
    const otherCards = ownHand.filter((c) => c.id !== selectedJokerCard.id);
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
                {isEn
                  ? `Place ${selectedJokerCard.color === 'black' ? 'Black' : 'White'} Wildcard (-)`
                  : `安放${selectedJokerCard.color === 'black' ? '黑色' : '白色'}百搭牌（-）`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedJokerCard(null)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
              aria-label={isEn ? 'Close' : '关闭'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {isEn
              ? 'Tap any slot between your tiles below to place your golden wildcard and disguise your sequence:'
              : '点选下方手牌之间的任意插槽，将金色百搭牌放入指定位置以迷惑对手：'}
          </p>

          {/* Interactive visual slot picker with generous >=44px touch targets */}
          <div className="baize-felt rounded-2xl p-3.5 overflow-x-auto scrollbar-thin rack-scroll-fade">
            <div className="flex items-center gap-2 min-w-max py-1 px-2">
              {Array.from({ length: totalSlots }, (_, slotIdx) => (
                <div key={`slot-group-${slotIdx}`} className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    onClick={() => {
                      playTileTap();
                      submitJokerReposition(selectedJokerCard.id, slotIdx);
                    }}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : {
                            borderColor: [
                              'hsl(var(--brass) / 0.45)',
                              'hsl(var(--brass) / 0.95)',
                              'hsl(var(--brass) / 0.45)',
                            ],
                          }
                    }
                    transition={
                      shouldReduceMotion
                        ? undefined
                        : { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: slotIdx * 0.1 }
                    }
                    className="h-[4.5rem] min-w-[44px] w-11 rounded-xl border-2 border-dashed border-brass/70 bg-brass-soft/55 hover:bg-brass hover:text-brass-foreground text-brass flex flex-col items-center justify-center gap-0.5 font-display font-bold text-xs shadow-[0_0_12px_-4px_hsl(var(--brass)/0.45)] transition-[background-color,color,transform,box-shadow] duration-150 active:scale-95 shrink-0"
                    title={isEn ? `Insert at slot #${slotIdx + 1}` : `插入到第 ${slotIdx + 1} 位`}
                  >
                    <span className="text-base leading-none">+</span>
                    <span className="text-[10px] tabular-nums">#{slotIdx + 1}</span>
                  </motion.button>

                  {otherCards[slotIdx] && (
                    <GameTile
                      color={otherCards[slotIdx].color}
                      value={otherCards[slotIdx].value}
                      isOwn
                      revealed={otherCards[slotIdx].isRevealed}
                      size="sm"
                      showCornerSuit
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick position grid for fast thumb tapping */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: totalSlots }, (_, slotIdx) => (
              <button
                key={`btn-${slotIdx}`}
                type="button"
                onClick={() => {
                  playTileTap();
                  submitJokerReposition(selectedJokerCard.id, slotIdx);
                }}
                className="min-h-[52px] py-2.5 px-3 rounded-xl border border-brass/40 bg-brass-soft/45 hover:bg-brass-soft text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]"
              >
                <span className="block text-brass font-display font-bold text-sm tabular-nums">
                  {isEn ? `Slot #${slotIdx + 1}` : `放在第 ${slotIdx + 1} 位`}
                </span>
                <span className="block text-[12px] text-muted-foreground truncate">
                  {slotIdx === 0
                    ? isEn
                      ? 'Far left'
                      : '最左侧'
                    : slotIdx === totalSlots - 1
                      ? isEn
                        ? 'Far right'
                        : '最右侧'
                      : isEn
                        ? `Between ${getCardDisplayValue(otherCards[slotIdx - 1]?.value)} & ${getCardDisplayValue(otherCards[slotIdx]?.value)}`
                        : `${getCardDisplayValue(otherCards[slotIdx - 1]?.value)} 与 ${getCardDisplayValue(otherCards[slotIdx]?.value)} 之间`}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  };

  // --- LOADING / ERROR STATES ---
  if (isLoading) {
    return (
      <div className="min-h-screen salon-canvas flex items-center justify-center text-foreground p-4">
        <div className="text-center salon-panel px-8 py-7 rounded-2xl">
          <div className="w-10 h-10 border-[3px] border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm sm:text-base font-semibold text-foreground">
            {isEn ? 'Connecting to the table...' : '正在连接牌桌状态...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen salon-canvas flex items-center justify-center p-4">
        <Card className="max-w-md w-full salon-panel rounded-2xl p-2">
          <CardHeader>
            <CardTitle className="text-destructive font-display text-xl flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" strokeWidth={2.2} />{' '}
              {isEn ? 'Something went wrong' : '发生错误'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p role="alert" aria-live="assertive" className="text-muted-foreground text-sm leading-relaxed mb-6">
              {translateServerError(error, lang)}
            </p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/')} variant="secondary" className="flex-1 h-11 rounded-xl">
                {isEn ? 'Back to Lobby' : '返回大厅'}
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="flex-1 h-11 rounded-xl">
                {isEn ? 'Retry' : '重试'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- ACTIVE GAME BOARD ---
  const isGameOver = Boolean(gameState && (gameState.winner || gameState.turnStatus === 'ended'));
  const shouldShowGameBoard = Boolean(
    gameState &&
      gameState.hands &&
      (room?.status === 'playing' || (isGameOver && !hasAcknowledgedGameOver))
  );

  if (shouldShowGameBoard && gameState && gameState.hands) {
    const isMyTurn = gameState.currentTurn === playerName;
    const myHand = gameState.hands[playerName!] || [];
    const opponentNames = Array.from(
      new Set([...players.map((p) => p.username), ...Object.keys(gameState.hands || {})])
    ).filter((uname) => uname !== playerName);
    const opponents = opponentNames.map(
      (uname) =>
        players.find((p) => p.username === uname) ||
        ({ id: `departed:${uname}`, username: uname, isHost: false } as Player)
    );

    const blackLeft = gameState.deck.filter((c) => c.color === 'black').length;
    const whiteLeft = gameState.deck.filter((c) => c.color === 'white').length;

    const isEliminated = (user: string) => {
      const hand = gameState.hands[user] || [];
      return hand.length > 0 && hand.every((card) => card.isRevealed);
    };

    const myHiddenCount = myHand.filter((c) => !c.isRevealed).length;
    const canDraw = isMyTurn && gameState.turnStatus === 'drawing';
    const canGuess =
      isMyTurn && (gameState.turnStatus === 'guessing' || gameState.turnStatus === 'guessing_again');
    const needsSetupConfirm =
      gameState.turnStatus === 'setup' &&
      gameState.setupPending?.includes(playerName || '') &&
      myHand
        .filter((card: any) => card.value === -1)
        .every((card: any) => gameState.setupArranged?.includes(`${playerName}:${card.id}`));

    const renderFeedContent = (containerRef: React.RefObject<HTMLDivElement>) => (
      <>
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-border/70">
          <div className="inline-flex bg-surface-subtle p-0.5 rounded-lg border border-border/70">
            <button
              type="button"
              onClick={() => setFeedFilter('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-[background-color,color] duration-150 ${
                feedFilter === 'all'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {isEn ? 'All' : '全部'}
            </button>
            <button
              type="button"
              onClick={() => setFeedFilter('logs')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-[background-color,color] duration-150 ${
                feedFilter === 'logs'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {isEn ? 'Log' : '战报'}
            </button>
            <button
              type="button"
              onClick={() => setFeedFilter('chat')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-[background-color,color] duration-150 ${
                feedFilter === 'chat'
                  ? 'bg-surface text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {isEn ? `Chat (${gameState.chat?.length || 0})` : `聊天 (${gameState.chat?.length || 0})`}
            </button>
          </div>
          <span className="text-[12px] text-muted-foreground tabular-nums shrink-0">
            {isEn ? `${gameState.logs.length} events` : `共 ${gameState.logs.length} 条`}
          </span>
        </div>

        <div ref={containerRef} className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3 scrollbar-thin">
          {(feedFilter === 'all' || feedFilter === 'logs') &&
            gameState.logs.map((log, index) => (
              <LogEntryCard key={`log-${index}`} log={log} />
            ))}

          {feedFilter === 'logs' && gameState.logs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-10">
              {isEn ? 'No battle events yet' : '暂无战报记录'}
            </p>
          )}

          {(gameState.chat || []).length === 0 && feedFilter === 'chat' && (
            <p className="text-center text-sm text-muted-foreground py-10">
              {isEn ? 'No chat messages yet' : '还没有聊天消息'}
            </p>
          )}

          {(feedFilter === 'all' || feedFilter === 'chat') &&
            (gameState.chat || []).map((chat, idx) => (
              <div
                key={`chat-${idx}`}
                className={`text-[13px] p-2.5 rounded-xl max-w-[88%] leading-relaxed ${
                  chat.username === playerName
                    ? 'bg-jade text-jade-foreground ml-auto shadow-sm'
                    : 'bg-surface-subtle border border-border/70 text-foreground'
                }`}
              >
                <span
                  className={`block text-[11px] mb-0.5 font-semibold ${
                    chat.username === playerName ? 'text-jade-foreground/80' : 'text-muted-foreground'
                  }`}
                >
                  {chat.username}
                </span>
                <p className="break-all">{chat.message}</p>
              </div>
            ))}
        </div>

        <form onSubmit={sendChatMessage} className="flex gap-2 pt-2.5 border-t border-border/60">
          <Input
            type="text"
            placeholder={isEn ? 'Send table message...' : '发送牌桌消息...'}
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            className="h-10 rounded-xl"
          />
          <Button
            type="submit"
            size="icon"
            aria-label={isEn ? 'Send chat message' : '发送聊天'}
            className="bg-jade hover:bg-jade/90 text-jade-foreground rounded-xl h-10 w-10 shrink-0"
          >
            <Send className="w-4 h-4" strokeWidth={2.2} />
          </Button>
        </form>
      </>
    );

    const targetOpponentHand = guessTarget ? gameState.hands[guessTarget.username] || [] : [];

    // 30-second periodic progress bar calculation
    const cycleSeconds = turnSeconds > 0 && turnSeconds % 30 === 0 ? 30 : turnSeconds % 30;
    const progressPct = Math.min(100, (cycleSeconds / 30) * 100);
    const progressBarColorClass =
      cycleSeconds >= 28
        ? 'bg-destructive'
        : cycleSeconds >= 20
          ? 'bg-brass'
          : 'bg-jade';
    const hasActiveOpponentThinking =
      !isMyTurn && gameState.turnStatus !== 'setup' && gameState.turnStatus !== 'ended';

    return (
      <div className="min-h-[100dvh] salon-canvas text-foreground flex flex-col transition-colors duration-200">
        {/* Ultra-Compact Single-Row Game Header */}
        <header className="mobile-landscape-compact-header bg-surface/90 backdrop-blur-md border-b border-border/80 py-2 sm:py-2.5 px-3 sm:px-6 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            {/* Left: Live dot + Brand/Room ID + Current Turn Pill */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span
                aria-live="polite"
                title={isEn ? (isLiveConnected ? 'Live sync connected' : 'Reconnecting') : isLiveConnected ? '实时同步已连接' : '正在重连'}
                className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2 py-1 rounded-lg border shrink-0 ${
                  isLiveConnected
                    ? 'text-jade border-jade/30 bg-jade-soft/75'
                    : 'text-brass border-brass/35 bg-brass-soft/80'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLiveConnected ? 'bg-jade' : 'bg-brass animate-pulse'
                  }`}
                />
                <span className="hidden sm:inline">
                  {isEn ? (isLiveConnected ? 'Live' : 'Syncing') : isLiveConnected ? '实时' : '重连中'}
                </span>
              </span>

              <BrandMark className="w-7 h-7 shrink-0 hidden md:block" />

              <div className="flex items-center gap-1 min-w-0">
                <span className="font-display text-sm sm:text-base font-bold text-foreground tabular-nums truncate">
                  #{roomId}
                </span>
                {room?.isPasswordProtected && (
                  <Lock className="w-3.5 h-3.5 text-brass shrink-0" strokeWidth={2.3} />
                )}
              </div>

              {/* Compact Current Turn Pill (always visible on mobile & desktop) */}
              <div
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-[11.5px] sm:text-[12px] font-semibold border truncate max-w-[92px] sm:max-w-none shrink-0 ${
                  isMyTurn
                    ? 'bg-jade text-jade-foreground border-jade'
                    : 'bg-surface-subtle text-muted-foreground border-border'
                }`}
              >
                <span className="truncate">
                  {isMyTurn ? (
                    isEn ? 'Your Turn' : '你的回合'
                  ) : isEn ? (
                    <>
                      <span className="sm:hidden">{gameState.currentTurn}</span>
                      <span className="hidden sm:inline">{gameState.currentTurn}’s Turn</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">等 {gameState.currentTurn}</span>
                      <span className="hidden sm:inline">轮到 {gameState.currentTurn}</span>
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Right (Mobile < sm): 3 high-frequency 40px touch targets */}
            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
              <Button
                size="icon"
                variant="outline"
                onClick={() => setMobileChatOpen(true)}
                className="relative h-10 w-10 rounded-xl"
                title={isEn ? 'Logs & Chat' : '动态与聊天'}
                aria-label={isEn ? 'Open Logs & Chat' : '打开动态与聊天'}
              >
                <MessageSquare className="w-[18px] h-[18px] text-foreground" strokeWidth={2} />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-jade text-jade-foreground text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount > 9 ? '9+' : unreadChatCount}
                  </span>
                )}
              </Button>

              <Button
                size="icon"
                variant="outline"
                onClick={() => setKillBoardOpen(true)}
                className="h-10 w-10 rounded-xl"
                title={isEn ? 'Match Scores' : '击杀榜'}
                aria-label={isEn ? 'Match Scores' : '击杀榜'}
              >
                <Trophy className="w-[18px] h-[18px] text-brass" strokeWidth={2.2} />
              </Button>

              <Button
                size="icon"
                variant="outline"
                onClick={() => setMobileMoreOpen(true)}
                className="h-10 w-10 rounded-xl"
                title={isEn ? 'More Options' : '更多菜单'}
                aria-label={isEn ? 'Open More Options' : '打开更多菜单'}
                aria-expanded={mobileMoreOpen}
              >
                <MoreHorizontal className="w-[18px] h-[18px] text-foreground" strokeWidth={2.2} />
              </Button>
            </div>

            {/* Right (Desktop sm+): Complete original toolbar */}
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              {userStats && (
                <div className="hidden xl:flex items-center gap-1.5 bg-surface-subtle border border-border px-2.5 py-1 rounded-xl text-[13px] tabular-nums mr-1">
                  <span className="text-foreground/85 font-semibold">
                    {isEn ? `${userStats.totalGames}G` : `${userStats.totalGames}场`}
                  </span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-brass font-bold">
                    {isEn ? 'WR ' : '胜率 '}
                    {userStats.totalGames > 0
                      ? Math.round((userStats.totalWins / userStats.totalGames) * 100)
                      : 0}
                    %
                  </span>
                </div>
              )}

              {/* Tablet Chat & Logs Drawer Trigger */}
              <Button
                size="icon"
                variant="outline"
                onClick={() => setMobileChatOpen(true)}
                className="lg:hidden relative h-9 w-9 rounded-xl"
                title={isEn ? 'Logs & Chat' : '动态与聊天'}
                aria-label={isEn ? 'Open Logs & Chat' : '打开动态与聊天'}
              >
                <MessageSquare className="w-4 h-4 text-foreground" strokeWidth={2} />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-jade text-jade-foreground text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount > 9 ? '9+' : unreadChatCount}
                  </span>
                )}
              </Button>

              <Button
                size="icon"
                variant="outline"
                onClick={() => setRulesOpen(true)}
                className="h-9 w-9 rounded-xl"
                title={isEn ? 'Quick Rules' : '规则速查'}
                aria-label={isEn ? 'Quick Rules' : '规则速查'}
              >
                <BookOpen className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setKillBoardOpen(true)}
                className="h-9 px-2.5 rounded-xl text-[13px]"
                title={isEn ? 'Match Scores' : '击杀榜'}
                aria-label={isEn ? 'Match Scores' : '击杀榜'}
              >
                <Trophy className="w-4 h-4 mr-1 text-brass" strokeWidth={2.2} />
                <span>{isEn ? 'Scores' : '击杀榜'}</span>
              </Button>

              <LanguageToggleButton compact />

              <Button
                onClick={handleToggleSound}
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl"
                title={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '静音音效'}
                aria-label={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '静音音效'}
                aria-pressed={soundMuted}
              >
                {soundMuted ? (
                  <VolumeX className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                ) : (
                  <Volume2 className="w-4 h-4 text-jade" strokeWidth={2} />
                )}
              </Button>

              <Button
                onClick={toggleTheme}
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl"
                title={isEn ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                aria-label={isEn ? 'Toggle theme' : '切换明暗主题'}
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                ) : (
                  <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
                )}
              </Button>

              <Button
                size="sm"
                onClick={() => setSurrenderModalOpen(true)}
                disabled={isEliminated(playerName!)}
                variant="outline"
                className="border-brass/40 bg-brass-soft/60 hover:bg-brass-soft text-brass h-9 px-2.5 rounded-xl text-[13px]"
                title={isEn ? 'Surrender' : '认输'}
                aria-label={isEn ? 'Surrender' : '认输'}
              >
                <Flag className="w-4 h-4 mr-1" strokeWidth={2.2} />
                <span>{isEn ? 'Surrender' : '认输'}</span>
              </Button>

              <Button
                size="sm"
                onClick={handleLeaveRoom}
                variant="outline"
                className="text-muted-foreground hover:text-foreground h-9 px-2.5 rounded-xl text-[13px]"
                title={isEn ? 'Leave Room' : '退出房间'}
                aria-label={isEn ? 'Leave Room' : '退出房间'}
              >
                <LogOut className="w-4 h-4 mr-1" strokeWidth={2} />
                <span>{isEn ? 'Leave' : '退出'}</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Transient Toasts: 30s Timeout & Live Guess Announcement */}
        <AnimatePresence>
          {turnWarningMsg && (
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-16 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 bg-brass text-brass-foreground font-bold text-[13px] sm:text-sm px-4 py-2.5 rounded-2xl shadow-2xl border border-white/20 flex items-center justify-center gap-2"
            >
              <Clock className="w-4 h-4 shrink-0" strokeWidth={2.4} />
              <span>
                {isEn
                  ? `You've been thinking for over ${turnWarningMsg}s — please make your move`
                  : `您已思考超过 ${turnWarningMsg} 秒，请尽快做出选择`}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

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
              <span>{translateServerLog(guessNotification.text, lang)}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Tabletop Arena */}
        <div className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 pt-2.5 sm:pt-5 pb-3 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
          {/* Left/Main Tabletop Column */}
          <div className="lg:col-span-8 flex flex-col gap-2.5 sm:gap-4 min-w-0">
            {/* Turn Command & Adaptive Black/White Draw Stacks */}
            <section
              className={`relative overflow-hidden rounded-2xl border p-3 sm:p-4 transition-colors duration-200 ${
                isMyTurn
                  ? 'bg-jade-soft/65 border-jade/45 shadow-sm'
                  : 'salon-panel'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                {/* Turn Phase Explanation */}
                <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                      isMyTurn ? 'bg-jade ring-4 ring-jade/25' : 'bg-muted-foreground/45'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <h2 className="font-display font-bold text-[15px] sm:text-lg text-foreground tracking-tight leading-snug">
                        {isEn
                          ? gameState.turnStatus === 'setup'
                            ? gameState.setupPending?.includes(playerName || '')
                              ? 'Private Opening Setup'
                              : 'Waiting for other players to confirm...'
                            : isMyTurn
                              ? gameState.turnStatus === 'drawing'
                                ? 'Your Turn · Draw a Tile'
                                : gameState.turnStatus === 'guessing'
                                  ? 'Your Turn · Guess a Tile'
                                  : gameState.turnStatus === 'guessing_again'
                                    ? 'Correct! Keep Guessing or Pass'
                                    : 'Match Ended'
                              : `Waiting for ${gameState.currentTurn}...`
                          : gameState.turnStatus === 'setup'
                            ? gameState.setupPending?.includes(playerName || '')
                              ? '私密安放初始百搭牌'
                              : '等待其他玩家整理百搭牌...'
                            : isMyTurn
                              ? gameState.turnStatus === 'drawing'
                                ? '你的回合 · 摸牌'
                                : gameState.turnStatus === 'guessing'
                                  ? '你的回合 · 猜牌'
                                  : gameState.turnStatus === 'guessing_again'
                                    ? '猜中了！继续追击或收手'
                                    : '对局结束'
                              : `等待 ${gameState.currentTurn} 行动...`}
                      </h2>
                      {isMyTurn && gameState.turnStatus === 'guessing_again' && guessStreak >= 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-display font-bold bg-brass text-brass-foreground shadow-sm tabular-nums">
                          <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                          {isEn ? `Streak ×${guessStreak}` : `连猜 ×${guessStreak}`}
                        </span>
                      )}
                      {isMyTurn && turnSeconds >= 30 && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-brass tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {Math.floor(turnSeconds / 30) * 30}s+
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] sm:text-[13px] text-muted-foreground mt-0.5 leading-snug">
                      {gameState.turnStatus === 'setup' && (
                        <>
                          <span className="sm:hidden">
                            {isEn
                              ? 'Place any wildcard in any slot, then tap Ready below.'
                              : '百搭牌可插任意位置，整理后点底栏确认。'}
                          </span>
                          <span className="hidden sm:inline">
                            {isEn
                              ? 'Place any opening wildcard in any gap, then confirm your hand.'
                              : '百搭牌可自由插入手牌任意缝隙，完成后点击确认。'}
                          </span>
                        </>
                      )}
                      {gameState.turnStatus === 'drawing' &&
                        (isMyTurn ? (
                          <>
                            <span className="sm:hidden">
                              {isEn
                                ? 'Tap the Black or White deck below to draw.'
                                : '轻触下方黑牌堆或白牌堆摸取暗牌。'}
                            </span>
                            <span className="hidden sm:inline">
                              {isEn
                                ? 'Pick a hidden tile from the Black or White deck on the right.'
                                : '点击右侧黑牌堆或白牌堆摸取一张暗牌。'}
                            </span>
                          </>
                        ) : isEn ? (
                          'Opponent is choosing a Black or White tile.'
                        ) : (
                          '对手正在选择摸黑牌或白牌。'
                        ))}
                      {gameState.turnStatus === 'guessing' &&
                        (isMyTurn
                          ? isEn
                            ? 'Tap any opponent’s hidden tile to call its number.'
                            : '轻触任意对手的暗牌指认数字。'
                          : isEn
                            ? 'Opponent has drawn and is choosing a target.'
                            : '对手已摸牌，正在推演猜测目标。')}
                      {gameState.turnStatus === 'guessing_again' &&
                        (isMyTurn ? (
                          <>
                            <span className="sm:hidden">
                              {isEn
                                ? 'Tap another hidden tile or tap Pass below.'
                                : '可继续猜暗牌，或在底栏一键收手。'}
                            </span>
                            <span className="hidden sm:inline">
                              {isEn
                                ? 'Keep guessing opponent tiles, or pass to protect your newly drawn tile.'
                                : '可继续点对手暗牌连猜，也可立即收手保住新摸的牌。'}
                            </span>
                          </>
                        ) : isEn ? (
                          'Opponent guessed right and is deciding whether to continue.'
                        ) : (
                          '对手上一轮猜中，正在决定是否追击。'
                        ))}
                      {gameState.turnStatus === 'ended' &&
                        (isEn ? `Winner: ${gameState.winner}` : `本局胜者：${gameState.winner}`)}
                    </p>
                  </div>
                </div>

                {/* Right: Tactile Draw Stacks OR Contextual Turn CTA */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  {needsSetupConfirm && (
                    <Button
                      onClick={confirmPrivateSetup}
                      className="hidden sm:inline-flex bg-jade hover:bg-jade/90 text-jade-foreground text-sm h-10 px-4 font-bold rounded-xl"
                    >
                      {isEn ? 'Confirm Ready' : '确认手牌就绪'}
                    </Button>
                  )}

                  {isMyTurn && gameState.turnStatus === 'guessing_again' && (
                    <Button
                      onClick={passTurn}
                      className="hidden sm:inline-flex bg-brass hover:bg-brass/90 text-brass-foreground text-sm h-10 px-4 font-bold rounded-xl shadow-sm"
                    >
                      {isEn ? 'Pass & End Turn' : '收手结束回合'}
                    </Button>
                  )}

                  {gameState.turnStatus !== 'setup' && (
                    <>
                      {/* Mobile (< sm): Full 3D draw piles only during drawing phase; compact pill otherwise */}
                      {canDraw || gameState.turnStatus === 'drawing' ? (
                        <div className="flex sm:hidden items-center gap-2.5 w-full">
                          <TileStackButton
                            color="black"
                            count={blackLeft}
                            canDraw={canDraw}
                            onClick={() => drawCard('black')}
                          />
                          <TileStackButton
                            color="white"
                            count={whiteLeft}
                            canDraw={canDraw}
                            onClick={() => drawCard('white')}
                          />
                        </div>
                      ) : (
                        <div className="flex sm:hidden items-center justify-between gap-2 w-full rounded-xl bg-surface-subtle/75 border border-border/65 px-3 py-1.5 text-[12px] font-display font-semibold tabular-nums text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 text-foreground">
                            <span aria-hidden="true" className="text-[11px] opacity-80">◆</span>
                            {isEn ? 'Black' : '黑余'} <strong>{blackLeft}</strong>
                          </span>
                          <span aria-hidden="true" className="text-muted-foreground/50">·</span>
                          <span className="inline-flex items-center gap-1.5 text-foreground">
                            <span aria-hidden="true" className="text-[11px] opacity-80">◇</span>
                            {isEn ? 'White' : '白余'} <strong>{whiteLeft}</strong>
                          </span>
                        </div>
                      )}

                      {/* Desktop (sm+): Always-visible tactile 3D Stacked Black & White Tile Piles */}
                      <div className="hidden sm:flex items-center gap-2.5 flex-none justify-end">
                        <TileStackButton
                          color="black"
                          count={blackLeft}
                          canDraw={canDraw}
                          onClick={() => drawCard('black')}
                        />
                        <TileStackButton
                          color="white"
                          count={whiteLeft}
                          canDraw={canDraw}
                          onClick={() => drawCard('white')}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Mobile-only Latest Battle Event Ticker (tap to open full chronicle & chat) */}
              {latestGameLog && (
                <button
                  type="button"
                  onClick={() => setMobileChatOpen(true)}
                  className="lg:hidden mt-2 pt-2 border-t border-border/50 w-full flex items-center justify-between gap-2 text-left text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span className="truncate">
                    <strong className="text-brass font-semibold mr-1.5">
                      {isEn ? 'Latest' : '最新'}
                    </strong>
                    {translateServerLog(latestGameLog, lang)}
                  </span>
                  <span className="text-jade font-semibold shrink-0 inline-flex items-center gap-0.5">
                    {isEn ? 'Log' : '记录'} <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              )}

              {/* Subtle 30-second periodic turn progress bar */}
              {isMyTurn && !isGameOver && gameState.turnStatus !== 'setup' && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-border/35 overflow-hidden"
                >
                  <div
                    className={`h-full transition-[width,background-color] duration-700 ease-linear ${progressBarColorClass}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              )}
            </section>

            {/* Opponents' Tabletop Racks (Always single-row horizontal sequence!) */}
            <section className="space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-display text-sm font-bold text-muted-foreground">
                  {isEn ? `Opponents (${opponents.length})` : `对手牌架（${opponents.length} 人）`}
                </h3>
                <span className="text-[11.5px] sm:text-[12px] text-muted-foreground font-medium">
                  {isEn ? 'Low → High · Black < White' : '从左到右：小 → 大 · 同号黑 < 白'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:gap-3.5">
                {opponents.map((opponent) => {
                  const oppHand = gameState.hands[opponent.username] || [];
                  const oppEliminated = isEliminated(opponent.username);
                  const isOppTurn = opponent.username === gameState.currentTurn && !oppEliminated;
                  const oppHiddenCount = oppHand.filter((c) => !c.isRevealed).length;
                  const isDeparted = !players.some((p) => p.username === opponent.username);

                  return (
                    <div
                      key={opponent.username}
                      className={`baize-felt rounded-2xl p-3 sm:p-4 transition-[border-color,opacity,box-shadow] duration-200 ${
                        oppEliminated
                          ? 'opacity-50 grayscale'
                          : isOppTurn
                            ? 'border-jade/70 ring-2 ring-jade/25 shadow-[0_0_24px_-10px_hsl(var(--jade)/0.45)]'
                            : hasActiveOpponentThinking
                              ? 'opacity-80'
                              : ''
                      }`}
                    >
                      {/* Opponent Seat Header */}
                      <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs shrink-0 transition-colors duration-200 ${
                              isOppTurn
                                ? 'bg-jade text-jade-foreground shadow-sm'
                                : 'bg-surface border border-border text-foreground'
                            }`}
                          >
                            {opponent.username.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-bold text-sm text-foreground truncate">
                            {opponent.username}
                          </span>
                          {oppEliminated ? (
                            <span className="text-[12px] font-semibold text-destructive shrink-0">
                              {isEn ? '· Eliminated' : '· 已出局'}
                            </span>
                          ) : isOppTurn ? (
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-jade shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse" />
                              {isEn ? 'Thinking' : '思考中'}
                            </span>
                          ) : isDeparted ? (
                            <span className="text-[12px] font-semibold text-brass shrink-0">
                              {isEn ? '· Offline' : '· 已离线'}
                            </span>
                          ) : null}
                        </div>

                        <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums shrink-0">
                          {isEn ? 'Hidden ' : '暗牌 '}
                          <strong className="text-foreground">{oppHiddenCount}</strong>/{oppHand.length}
                        </span>
                      </div>

                      {/* Strict Single-Row Horizontal Tile Rack */}
                      <div className="tile-rack-rail rack-scroll-fade flex flex-nowrap items-end gap-2 sm:gap-2.5 overflow-x-auto snap-x snap-proximity overscroll-x-contain pt-1.5 sm:pt-2 pb-2 sm:pb-2.5 px-3 scrollbar-thin">
                        {oppHand.map((card, idx) => {
                          const showGuessAction = canGuess && !oppEliminated && !card.isRevealed;
                          return (
                            <GameTile
                              key={card.id}
                              color={card.color}
                              value={card.value}
                              className="shrink-0 snap-center"
                              revealed={card.isRevealed}
                              isGuessable={showGuessAction}
                              interactiveTilt={showGuessAction}
                              animateReveal
                              enableLayout
                              showCornerSuit
                              feedbackState={tileFeedbackMap[card.id] || null}
                              slotNumber={idx + 1}
                              size="md"
                              ariaLabel={
                                isEn
                                  ? `${opponent.username}'s tile #${idx + 1}, ${card.color}${
                                      card.isRevealed ? `, ${getCardDisplayValue(card.value)}` : ', hidden'
                                    }`
                                  : `${opponent.username} 的第 ${idx + 1} 张${card.color === 'black' ? '黑' : '白'}牌${
                                      card.isRevealed ? `，${getCardDisplayValue(card.value)}` : '，暗牌'
                                    }`
                              }
                              onClick={() => {
                                if (showGuessAction) {
                                  playTileTap();
                                  setGuessTarget({
                                    username: opponent.username,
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
                                    username: opponent.username,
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

            {/* Desktop Inline My Hand Rack (Mobile uses the Sticky Bottom Dock below!) */}
            <section
              className={`hidden lg:block rounded-2xl border p-5 transition-colors duration-200 ${
                isEliminated(playerName!)
                  ? 'bg-destructive/8 border-destructive/30'
                  : 'baize-felt'
              }`}
            >
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-jade text-jade-foreground flex items-center justify-center font-display font-bold text-xs">
                    {isEn ? 'Me' : '我'}
                  </span>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    {isEn ? `My Hand (${playerName})` : `我的手牌（${playerName}）`}
                  </h3>
                  {isEliminated(playerName!) && (
                    <span className="text-destructive text-xs font-semibold">
                      {isEn ? '· Eliminated (all tiles revealed)' : '· 您已出局（手牌已公开）'}
                    </span>
                  )}
                </div>
                <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums">
                  {isEn ? 'Hidden ' : '剩余暗牌 '}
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
                      isNew={gameState.lastDrawnCard?.id === card.id}
                      interactiveTilt
                      animateReveal
                      enableLayout
                      showCornerSuit
                      feedbackState={tileFeedbackMap[card.id] || null}
                      slotNumber={idx + 1}
                      size="lg"
                      onRepositionJoker={
                        !card.isRevealed && card.value === -1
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

          {/* Desktop Right Column: Chronicle & Chat Sidebar */}
          <aside className="hidden lg:flex lg:col-span-4 salon-panel rounded-2xl p-4 sm:p-5 flex-col h-[calc(100dvh-9.5rem)] sticky top-[4.75rem] overflow-hidden">
            {renderFeedContent(desktopChatRef)}
          </aside>
        </div>

        {/* Mobile-only Sticky Bottom "My Hand Dock" — always visible while scanning opponents! */}
        <section
          className={`mobile-landscape-dock lg:hidden sticky bottom-0 z-30 border-t backdrop-blur-xl px-3 pt-2 sm:pt-2.5 pb-safe-tight shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.28)] ${
            isEliminated(playerName!)
              ? 'bg-destructive/15 border-destructive/40'
              : 'bg-surface/95 border-border/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2 px-0.5 min-h-[32px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-display font-bold text-foreground shrink-0">
                {isEn ? 'My Hand' : '我的手牌'}
              </span>
              {isEliminated(playerName!) ? (
                <span className="text-[11px] font-semibold text-destructive shrink-0">
                  {isEn ? 'Eliminated' : '已出局'}
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                  {isEn ? 'Hidden ' : '暗牌 '}
                  <strong className="text-jade">{myHiddenCount}</strong>/{myHand.length}
                </span>
              )}
            </div>

            {needsSetupConfirm ? (
              <Button
                type="button"
                size="sm"
                onClick={confirmPrivateSetup}
                className="h-8 px-3 rounded-lg bg-jade hover:bg-jade/90 text-jade-foreground text-xs font-bold shrink-0 shadow-sm active:scale-95 transition-[transform,background-color] duration-150"
              >
                {isEn ? 'Ready' : '确认就绪'}
              </Button>
            ) : isMyTurn && gameState.turnStatus === 'guessing_again' ? (
              <Button
                type="button"
                size="sm"
                onClick={passTurn}
                className="h-8 px-3 rounded-lg bg-brass hover:bg-brass/90 text-brass-foreground text-xs font-bold shrink-0 shadow-sm active:scale-95 transition-[transform,background-color] duration-150"
              >
                {isEn ? 'Pass Turn' : '收手结束'}
              </Button>
            ) : (
              <span className="text-[11px] text-muted-foreground truncate">
                {isEn ? 'Low → High · Swipe' : '左小右大 · 滑动查看'}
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
                  isNew={gameState.lastDrawnCard?.id === card.id}
                  animateReveal
                  enableLayout
                  showCornerSuit
                  feedbackState={tileFeedbackMap[card.id] || null}
                  slotNumber={idx + 1}
                  size="md"
                  onRepositionJoker={
                    !card.isRevealed && card.value === -1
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

        {/* --- MODALS & MOBILE BOTTOM SHEETS --- */}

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
                      {isEn ? 'More Options' : '更多选项'}
                    </h3>
                    <p className="text-[12px] text-muted-foreground tabular-nums truncate">
                      {isEn
                        ? `Room #${roomId} · ${isLiveConnected ? 'Connected' : 'Reconnecting'}`
                        : `房间 #${roomId} · ${isLiveConnected ? '实时已连接' : '正在重连'}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMoreOpen(false)}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle shrink-0"
                    aria-label={isEn ? 'Close menu' : '关闭更多菜单'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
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
                      <span>{isEn ? 'Quick Rules' : '规则速查'}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/70" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTileTap();
                      toggleLang();
                    }}
                    className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-surface-subtle/55 hover:bg-surface-subtle text-foreground font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Globe className="w-[18px] h-[18px] text-jade shrink-0" strokeWidth={2} />
                      <span>{isEn ? 'Language' : '界面语言'}</span>
                    </span>
                    <span className="text-xs font-display font-bold px-2 py-0.5 rounded-md bg-jade-soft text-jade border border-jade/30">
                      {isEn ? 'English → 中文' : '中文 → EN'}
                    </span>
                  </button>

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
                      <span>{isEn ? 'Sound Effects' : '音效开关'}</span>
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                        soundMuted
                          ? 'bg-surface border border-border text-muted-foreground'
                          : 'bg-jade-soft text-jade border border-jade/30'
                      }`}
                    >
                      {isEn ? (soundMuted ? 'Muted' : 'On') : soundMuted ? '已静音' : '已开启'}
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
                      <span>{isEn ? 'Theme' : '切换明暗主题'}</span>
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      {isEn ? (theme === 'light' ? 'Light' : 'Dark') : theme === 'light' ? '当前浅色' : '当前深色'}
                    </span>
                  </button>

                  <div className="h-px bg-border/70 my-1.5" />

                  <button
                    type="button"
                    disabled={isEliminated(playerName!)}
                    onClick={() => {
                      setMobileMoreOpen(false);
                      setSurrenderModalOpen(true);
                    }}
                    className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-brass-soft/55 hover:bg-brass-soft text-brass font-semibold text-sm disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.99] transition-[background-color,transform] duration-150"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Flag className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} />
                      <span>{isEn ? 'Surrender' : '认输'}</span>
                    </span>
                    <span className="text-xs opacity-80">
                      {isEliminated(playerName!)
                        ? isEn
                          ? 'Eliminated'
                          : '已出局'
                        : isEn
                          ? 'Confirm first'
                          : '需二次确认'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      handleLeaveRoom();
                    }}
                    className="w-full h-12 px-3.5 rounded-xl flex items-center justify-between gap-3 bg-destructive/10 hover:bg-destructive/15 text-destructive font-semibold text-sm active:scale-[0.99] transition-[background-color,transform] duration-150"
                  >
                    <span className="inline-flex items-center gap-3">
                      <LogOut className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} />
                      <span>{isEn ? 'Leave Room' : '退出房间'}</span>
                    </span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Mobile Chat & Chronicle Drawer */}
        <AnimatePresence>
          {mobileChatOpen && (
            <div
              className="lg:hidden fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-end"
              onClick={() => setMobileChatOpen(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-[76dvh] salon-panel rounded-t-3xl p-4 pb-safe flex flex-col shadow-2xl overscroll-contain"
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto mb-3 shrink-0" />
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-base font-bold text-foreground">
                    {isEn ? 'Logs & Chat' : '动态与聊天'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMobileChatOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                    aria-label={isEn ? 'Close logs & chat' : '关闭动态与聊天'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 flex flex-col min-h-0">{renderFeedContent(mobileChatRef)}</div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Smart Deduction Guessing Bottom Sheet (Mobile) / Modal (Desktop) */}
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
                      {isEn
                        ? `Guess ${guessTarget.username}’s Tile #${guessTarget.cardIndex + 1}`
                        : `指认 ${guessTarget.username} 的第 ${guessTarget.cardIndex + 1} 张牌`}
                    </h3>
                    <p className="text-[12px] sm:text-[13px] text-muted-foreground mt-0.5">
                      {isEn ? (
                        <>
                          Target:{' '}
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? 'Black' : 'White'}
                          </strong>
                          {' · Pick 0–11 or Wildcard (-)'}
                        </>
                      ) : (
                        <>
                          目标颜色：
                          <strong className="text-foreground">
                            {guessTarget.color === 'black' ? '黑牌' : '白牌'}
                          </strong>
                          {' · 选择 0-11 或百搭（-）'}
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGuessTarget(null);
                      setGuessValue('');
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle shrink-0"
                    aria-label={isEn ? 'Close guess sheet' : '关闭猜牌面板'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {turnSeconds >= 30 && (
                  <div className="mb-2 sm:mb-3 p-2 sm:p-2.5 bg-brass-soft border border-brass/40 rounded-xl text-[12px] sm:text-[13px] font-semibold text-brass flex items-center justify-center gap-1.5 tabular-nums">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      {isEn
                        ? `Over ${Math.floor(turnSeconds / 30) * 30}s elapsed — please choose soon`
                        : `已思考超过 ${Math.floor(turnSeconds / 30) * 30} 秒，请尽快选择`}
                    </span>
                  </div>
                )}

                {/* Context Strip: Target Opponent's Rack Preview so you see left/right neighbors */}
                <div className="baize-felt rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2.5 mb-2 sm:mb-3 overflow-x-auto no-scrollbar rack-scroll-fade overscroll-x-contain">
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
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tactile Number Keypad (0-11 + Joker) */}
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
                    <span>{isEn ? 'Wildcard Joker' : '任意百搭牌'}</span>
                  </button>
                </div>

                <div className="flex gap-2.5">
                  <Button
                    onClick={() => {
                      setGuessTarget(null);
                      setGuessValue('');
                    }}
                    variant="outline"
                    className="flex-1 h-11 sm:h-12 rounded-xl"
                  >
                    {isEn ? 'Cancel' : '取消'}
                  </Button>
                  <Button
                    onClick={submitGuess}
                    disabled={guessValue === ''}
                    className="flex-[1.6] h-11 sm:h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm"
                  >
                    {guessValue === ''
                      ? isEn
                        ? 'Select a Value'
                        : '请选择数字'
                      : isEn
                        ? `Confirm [${guessValue}]`
                        : `确认猜测 [${guessValue}]`}
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Kill Board Modal */}
        <AnimatePresence>
          {killBoardOpen && (
            <div
              className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
              onClick={() => setKillBoardOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl max-h-[88dvh] overflow-y-auto overscroll-contain"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-3" />
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/70">
                  <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-brass" />
                    {isEn ? 'Match Guess Leaderboard' : '本局击杀榜'}
                  </h3>
                  <button
                    aria-label={isEn ? 'Close leaderboard' : '关闭击杀榜'}
                    onClick={() => setKillBoardOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {Object.entries(
                    gameState.killStats ||
                      Object.fromEntries(
                        Array.from(
                          new Set([
                            ...players.map((p) => p.username),
                            ...Object.keys(gameState.hands || {}),
                          ])
                        ).map((uname) => [uname, { correct: 0, wrong: 0 }])
                      )
                  )
                    .sort(([, a], [, b]) => b.correct - a.correct)
                    .map(([username, stat], index) => {
                      const totalGuesses = stat.correct + stat.wrong;
                      const accuracy =
                        totalGuesses > 0 ? Math.round((stat.correct / totalGuesses) * 100) : null;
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
                            <b className="text-jade">{isEn ? `Hit ${stat.correct}` : `猜中 ${stat.correct}`}</b>
                            <span className="text-muted-foreground/50 mx-1.5">·</span>
                            <b className="text-destructive">{isEn ? `Miss ${stat.wrong}` : `猜错 ${stat.wrong}`}</b>
                            {accuracy !== null && (
                              <>
                                <span className="text-muted-foreground/50 mx-1.5">·</span>
                                <b className="text-brass">{isEn ? `${accuracy}%` : `命中 ${accuracy}%`}</b>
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

        {/* Quick Rules Reference Modal */}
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
                    {isEn ? 'Da Vinci Code Quick Rules' : '达芬奇密码规则速查'}
                  </h3>
                  <button
                    aria-label={isEn ? 'Close rules' : '关闭规则'}
                    onClick={() => setRulesOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                  {isEn ? (
                    <>
                      <p>
                        <strong className="text-foreground">1. Sorting Order: </strong>
                        Tiles 0–11 sort strictly ascending left to right. On ties,{' '}
                        <strong className="text-foreground">Black always sits left of White</strong>.
                      </p>
                      <p>
                        <strong className="text-foreground">2. Wildcards (-): </strong>
                        One Black and one White wildcard can be inserted into any gap, breaking normal order.
                      </p>
                      <p>
                        <strong className="text-foreground">3. Turn Flow: </strong>
                        Draw 1 Black or White tile, then tap an opponent’s hidden tile to guess. Hit to chain or pass; miss and your newly drawn tile is revealed.
                      </p>
                      <p>
                        <strong className="text-foreground">4. Victory: </strong>
                        Revealing all tiles eliminates a player. The last survivor holding a hidden tile wins.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong className="text-foreground">1. 排列顺序：</strong>
                        所有手牌按数值从小到大（0-11）由左至右排列；同数字时，<strong className="text-foreground">黑牌一定在白牌左侧</strong>。
                      </p>
                      <p>
                        <strong className="text-foreground">2. 百搭牌（-）：</strong>
                        黑白各 1 张，可插在手牌任意位置，不遵守升序规则。
                      </p>
                      <p>
                        <strong className="text-foreground">3. 回合流程：</strong>
                        先摸 1 张黑牌或白牌，再点击对手暗牌猜数。猜中可继续猜或收手结束回合；猜错必须公开本轮刚摸的牌。
                      </p>
                      <p>
                        <strong className="text-foreground">4. 胜负判定：</strong>
                        手牌全部被公开者出局，最后保有暗牌的玩家获胜。
                      </p>
                    </>
                  )}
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
                    {isEn ? 'Confirm Surrender?' : '确认认输？'}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isEn
                    ? 'All of your tiles will be revealed immediately and you will be eliminated from this match. You may still stay to spectate.'
                    : '认输后您的所有手牌将被立即公开并判定本局出局，您仍可留在牌桌观战至结束。'}
                </p>
                <div className="flex gap-3 pt-1">
                  <Button
                    onClick={() => setSurrenderModalOpen(false)}
                    variant="outline"
                    className="flex-1 h-11 rounded-xl"
                  >
                    {isEn ? 'Cancel' : '取消'}
                  </Button>
                  <Button
                    onClick={handleSurrender}
                    className="flex-1 h-11 bg-brass hover:bg-brass/90 text-brass-foreground font-bold rounded-xl"
                  >
                    {isEn ? 'Surrender' : '确认认输'}
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Game Over Victory / Settlement Dialog */}
        <AnimatePresence>
          {isGameOver && !hasAcknowledgedGameOver && (
            <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center z-50 sm:p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden salon-panel border-brass/60 rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 pb-safe sm:max-w-md w-full shadow-2xl text-center space-y-4 max-h-[92dvh] overflow-y-auto overscroll-contain"
              >
                {/* Warm Champagne-Gold Top Spotlight & Victory Particle Burst */}
                {gameState.winner === playerName && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_at_top,hsl(var(--brass)/0.28),transparent_72%)]"
                    />
                    <VictoryParticles />
                  </>
                )}

                <div className="relative z-10 w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
                <div className="relative z-10 w-14 h-14 rounded-2xl bg-brass-soft border border-brass/45 text-brass flex items-center justify-center mx-auto shadow-[0_0_24px_-4px_hsl(var(--brass)/0.5)]">
                  <Trophy className="w-7 h-7" strokeWidth={2.2} />
                </div>

                <div className="relative z-10">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    {isEn
                      ? gameState.winner === playerName
                        ? 'Victory! You Cracked the Code!'
                        : 'Match Over'
                      : gameState.winner === playerName
                        ? '恭喜您获得最终胜利！'
                        : '对局已结束'}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {isEn
                      ? gameState.winner === playerName
                        ? 'You outlasted every opponent and kept your hidden tiles intact.'
                        : `Winner: ${gameState.winner || 'Unknown'}`
                      : gameState.winner === playerName
                        ? '您成功守住暗牌并击败所有对手，独占鳌头'
                        : `本局获胜者：${gameState.winner || '未知'}`}
                  </p>
                </div>

                {/* All Players Final Hands (staggered 3D flip reveal) */}
                <div className="relative z-10 baize-felt p-3.5 rounded-2xl text-[13px] text-left space-y-2.5">
                  <div className="font-bold text-foreground border-b border-border/60 pb-2">
                    {isEn ? 'All Final Hands Revealed' : '全员底牌揭晓'}
                  </div>
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                    {Object.entries(gameState.hands).map(([uname, hand]) => {
                      const isWinnerPlayer = uname === gameState.winner;
                      return (
                        <div
                          key={uname}
                          className="space-y-1.5 pb-2 border-b border-border/50 last:border-0 last:pb-0"
                        >
                          <div className="font-bold text-foreground flex items-center justify-between">
                            <span>{uname}</span>
                            {isWinnerPlayer && (
                              <span className="text-brass font-bold text-xs">
                                {isEn ? 'Winner' : '获胜'}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {hand.map((card, idx) => (
                              <GameTile
                                key={card.id || idx}
                                color={card.color}
                                value={card.value}
                                isOwn
                                size="xs"
                                animateReveal
                                revealDelay={idx * 0.07}
                                showCornerSuit={false}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Final Kill Statistics with Hit Rate % */}
                <div className="relative z-10 bg-brass-soft/45 p-3.5 rounded-2xl border border-brass/30 text-[13px] text-left space-y-2 tabular-nums">
                  <div className="font-bold text-brass border-b border-brass/25 pb-2">
                    {isEn ? 'Match Guess Stats' : '本局击杀统计'}
                  </div>
                  <div className="space-y-1.5">
                    {Object.entries(
                      gameState.killStats ||
                        Object.fromEntries(
                          Object.keys(gameState.hands).map((uname) => [
                            uname,
                            { correct: 0, wrong: 0 },
                          ])
                        )
                    )
                      .sort(([, a], [, b]) => b.correct - a.correct)
                      .map(([uname, stat], index) => {
                        const totalGuesses = stat.correct + stat.wrong;
                        const accuracy =
                          totalGuesses > 0 ? Math.round((stat.correct / totalGuesses) * 100) : null;
                        return (
                          <div key={uname} className="flex items-center justify-between gap-2 py-0.5">
                            <span className="font-semibold text-foreground truncate">
                              {index + 1}. {uname}
                            </span>
                            <span className="text-[12.5px] shrink-0">
                              <b className="text-jade">{isEn ? `Hit ${stat.correct}` : `猜中 ${stat.correct}`}</b>
                              <span className="text-muted-foreground/50 mx-1.5">·</span>
                              <b className="text-destructive">{isEn ? `Miss ${stat.wrong}` : `猜错 ${stat.wrong}`}</b>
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
                </div>

                <Button
                  onClick={() => {
                    setHasAcknowledgedGameOver(true);
                    fetchRoomAndPlayers();
                  }}
                  className="relative z-10 w-full h-12 bg-brass hover:bg-brass/90 text-brass-foreground font-bold text-sm sm:text-base rounded-xl shadow-sm"
                >
                  {isEn ? 'Return to Waiting Room' : '返回房间准备下一局'}
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Joker Reposition Sheet */}
        <AnimatePresence>{renderJokerModal()}</AnimatePresence>

        <div className="hidden lg:block">
          <Footer compact />
        </div>
      </div>
    );
  }

  // --- WAITING ROOM LOBBY ---
  return (
    <div className="min-h-[100dvh] salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Compact Single-Row Waiting Header */}
      <header className="bg-surface/85 backdrop-blur-md border-b border-border/80 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Button
              onClick={handleLeaveRoom}
              variant="outline"
              size="icon"
              aria-label={isEn ? 'Leave room and return to lobby' : '返回大厅并离开房间'}
              className="h-9 w-9 sm:w-auto sm:px-3 rounded-xl shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:mr-1.5" strokeWidth={2} />
              <span className="hidden sm:inline text-[13px]">{isEn ? 'Leave' : '离开'}</span>
            </Button>

            <div className="min-w-0 flex items-center gap-2">
              <h1 className="font-display text-base sm:text-xl font-bold text-foreground truncate tracking-tight">
                {room?.name || (isEn ? 'Game Room' : '对局房间')}
              </h1>
              <button
                type="button"
                onClick={handleCopyRoomId}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-surface-subtle hover:bg-accent text-muted-foreground hover:text-foreground text-[13px] rounded-lg font-display font-semibold tabular-nums border border-border transition-colors shrink-0"
                title={isEn ? 'Copy room code' : '点击复制房间号'}
              >
                <span>#{roomId}</span>
                {copiedRoomId ? (
                  <Check className="w-3.5 h-3.5 text-jade" />
                ) : (
                  <Copy className="w-3 h-3 opacity-70" />
                )}
              </button>
              {room?.isPasswordProtected && (
                <Lock className="w-3.5 h-3.5 text-brass shrink-0" strokeWidth={2.3} />
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums mr-1">
              <Users className="w-4 h-4" />
              <strong className="text-foreground">{players.length}</strong>/{room?.maxPlayers || 4}
            </span>

            {userStats && (
              <div className="hidden md:flex items-center gap-1.5 bg-surface-subtle border border-border px-3 py-1 rounded-xl text-[13px] tabular-nums">
                <span className="text-foreground/85 font-semibold">
                  {isEn ? `${userStats.totalGames}G` : `${userStats.totalGames}场`}
                </span>
                <span className="text-muted-foreground/50">·</span>
                <span className="text-brass font-bold">
                  {isEn ? 'WR ' : '胜率 '}
                  {userStats.totalGames > 0
                    ? Math.round((userStats.totalWins / userStats.totalGames) * 100)
                    : 0}
                  %
                </span>
              </div>
            )}

            <LanguageToggleButton compact />

            <Button
              onClick={handleToggleSound}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '静音音效'}
              aria-label={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '静音音效'}
              aria-pressed={soundMuted}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              ) : (
                <Volume2 className="w-4 h-4 text-jade" strokeWidth={2} />
              )}
            </Button>

            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={isEn ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              aria-label={isEn ? 'Toggle theme' : '切换明暗主题'}
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              ) : (
                <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
              )}
            </Button>

            {currentPlayer?.isHost && players.length >= 2 && (
              <Button
                onClick={handleStartGame}
                className="hidden sm:inline-flex bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-[13px] h-9 px-4 rounded-xl shadow-sm"
              >
                <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                {isEn ? 'Start Match' : '开始对局'}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Waiting Room Body */}
      <main className="flex-1 max-w-4xl mx-auto px-3 sm:px-6 py-3.5 sm:py-9 w-full space-y-4 sm:space-y-5">
        <Card className="salon-panel rounded-3xl overflow-hidden">
          <CardContent className="p-4 sm:p-8 space-y-4 sm:space-y-6">
            {/* Mobile-only prominent Room ID & Share Card Strip */}
            <div className="sm:hidden rounded-2xl border border-jade/35 bg-jade-soft/45 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold text-foreground tabular-nums tracking-tight">
                    #{roomId}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-display font-bold bg-surface/90 border border-border/80 text-muted-foreground tabular-nums">
                    <Users className="w-3 h-3" />
                    {players.length}/{room?.maxPlayers || 4}
                  </span>
                </div>
                <p className="text-[11.5px] text-muted-foreground mt-0.5">
                  {isEn ? 'Host can start with 2+ players' : '满 2 人后房主即可开赛'}
                </p>
              </div>
              <Button
                type="button"
                onClick={handleCopyRoomId}
                className={`h-10 px-3.5 rounded-xl text-[13px] font-bold shrink-0 transition-[background-color,color,transform] duration-150 active:scale-95 ${
                  copiedRoomId
                    ? 'bg-jade text-jade-foreground'
                    : 'bg-surface hover:bg-accent text-foreground border border-border'
                }`}
              >
                {copiedRoomId ? (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    {isEn ? 'Copied' : '已复制'}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" />
                    {isEn ? 'Copy Code' : '复制房号'}
                  </>
                )}
              </Button>
            </div>

            <div className="hidden sm:flex flex-row items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">
                  {isEn ? 'Waiting for Players' : '等待玩家入座'}
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {isEn ? (
                    <>
                      Share room code <strong className="font-display text-foreground">#{roomId}</strong> — host can start once 2+ players join ({players.length}/{room?.maxPlayers || 4})
                    </>
                  ) : (
                    <>
                      分享房间号 <strong className="font-display text-foreground">#{roomId}</strong>，满 2 人后房主即可开赛（当前 {players.length}/{room?.maxPlayers || 4} 人）
                    </>
                  )}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyRoomId}
                className="h-9 px-3.5 rounded-xl text-[13px] shrink-0"
              >
                {copiedRoomId ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1.5 text-jade" />
                    {isEn ? 'Code Copied' : '已复制房间号'}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                    {isEn ? 'Copy Code' : '复制房间号'}
                  </>
                )}
              </Button>
            </div>

            <h2 className="sm:hidden font-display text-lg font-bold text-foreground tracking-tight -mb-1.5">
              {isEn ? 'Waiting for Players' : '等待玩家入座'}
            </h2>

            {/* Last Game Result Banner */}
            {gameState?.winner && (
              <div className="bg-brass-soft/55 border border-brass/35 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brass/20 text-brass flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" strokeWidth={2.2} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-foreground">
                      {isEn ? 'Last Match Winner:' : '上一局胜者：'}
                      <span className="text-brass font-display font-bold text-base ml-1">
                        {gameState.winner}
                      </span>
                    </div>
                    <p className="text-[13px] text-muted-foreground mt-0.5">
                      {isEn
                        ? 'Stats recorded — ready for the next round anytime.'
                        : '战绩已自动记录，全员就位即可开启下一局'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 4-Seat Tabletop Grid with spring seating & breathing empty slots */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
              {Array.from({ length: room?.maxPlayers || 4 }, (_, index) => {
                const player = players[index];
                const isEmpty = !player;
                return (
                  <motion.div
                    key={player ? `seat-${player.id}` : `empty-${index}`}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : isEmpty
                          ? { opacity: [0.68, 0.96, 0.68], y: 0, scale: 1 }
                          : { opacity: 1, y: 0, scale: 1 }
                    }
                    transition={
                      shouldReduceMotion
                        ? undefined
                        : isEmpty
                          ? {
                              opacity: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 },
                              y: { type: 'spring', stiffness: 280, damping: 24 },
                              scale: { type: 'spring', stiffness: 280, damping: 24 },
                            }
                          : {
                              type: 'spring',
                              stiffness: 320,
                              damping: 22,
                              delay: index * 0.04,
                            }
                    }
                    className={`relative p-3 sm:p-5 rounded-2xl border transition-[border-color,background-color] duration-200 text-center flex flex-col items-center justify-center min-h-[108px] sm:min-h-[144px] ${
                      isEmpty
                        ? 'bg-surface-subtle/50 border-border border-dashed text-muted-foreground'
                        : 'baize-felt border-jade/45 text-foreground shadow-sm'
                    }`}
                  >
                    {player?.isHost && (
                      <span
                        className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 bg-brass-soft text-brass p-1 sm:p-1.5 rounded-lg border border-brass/40 shadow-[0_0_14px_-2px_hsl(var(--brass)/0.55)]"
                        title={isEn ? 'Host' : '房主'}
                      >
                        <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                      </span>
                    )}

                    <div
                      className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl mb-2 sm:mb-2.5 flex items-center justify-center font-display font-bold text-base sm:text-lg ${
                        isEmpty
                          ? 'bg-surface border border-dashed border-border text-muted-foreground/60'
                          : 'bg-jade text-jade-foreground shadow-sm'
                      }`}
                    >
                      {isEmpty ? index + 1 : player.username.charAt(0).toUpperCase()}
                    </div>

                    <span className="font-bold text-[13px] sm:text-sm truncate max-w-full block">
                      {isEmpty ? (isEn ? 'Open Seat' : '空位等待中') : player.username}
                    </span>

                    {!isEmpty && (
                      <span className="text-[11px] sm:text-[12px] text-jade mt-0.5 font-semibold">
                        {isEn ? 'Seated' : '已入座'}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Rotating Lobby Deduction Tips Strip */}
            <div className="rounded-2xl border border-brass/30 bg-brass-soft/35 px-3.5 py-2.5 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-brass-soft border border-brass/35 text-brass flex items-center justify-center shrink-0">
                <Lightbulb className="w-3.5 h-3.5" strokeWidth={2.2} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-display font-bold text-brass uppercase tracking-wide mb-0.5">
                  <span>{isEn ? 'Table Tip' : '开局小贴士'}</span>
                  <span className="text-muted-foreground font-normal tabular-nums">
                    {activeTipIndex + 1}/{lobbyTips.length}
                  </span>
                </div>
                <div className="min-h-[2.25rem] sm:min-h-[1.35rem] flex items-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${lang}-${activeTipIndex}`}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[12.5px] sm:text-[13px] text-foreground/85 leading-snug"
                    >
                      {lobbyTips[activeTipIndex]}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTipIndex((prev) => (prev - 1 + lobbyTips.length) % lobbyTips.length)
                  }
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface/70 transition-colors"
                  aria-label={isEn ? 'Previous tip' : '上一条小贴士'}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTipIndex((prev) => (prev + 1) % lobbyTips.length)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface/70 transition-colors"
                  aria-label={isEn ? 'Next tip' : '下一条小贴士'}
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Recent Room Logs */}
            {gameState?.logs && gameState.logs.length > 0 && (
              <div className="bg-surface-subtle/75 border border-border rounded-2xl p-4 text-left">
                <div className="text-[13px] font-bold text-foreground mb-2">
                  {isEn ? 'Room Activity' : '房间动态'}
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
                  {gameState.logs.slice(-4).map((log, i) => (
                    <LogEntryCard key={i} log={log} />
                  ))}
                </div>
              </div>
            )}

            {/* Waiting Room Chat */}
            <div className="bg-surface-subtle/75 border border-border rounded-2xl p-3 sm:p-4 text-left">
              <div className="text-[13px] font-bold text-foreground mb-2 pb-2 border-b border-border/70">
                {isEn ? 'Room Chat' : '房间聊天'}
              </div>
              <div
                ref={waitingChatRef}
                className="h-32 sm:h-36 overflow-y-auto space-y-2 pr-1 scrollbar-thin"
                aria-live="polite"
              >
                {(gameState?.chat || []).length === 0 ? (
                  <p className="text-center text-[13px] text-muted-foreground py-10">
                    {isEn ? 'No messages yet — say hello to the table!' : '还没有消息，先和同桌打个招呼吧'}
                  </p>
                ) : (
                  (gameState?.chat || []).map((chat, idx) => (
                    <div
                      key={`waiting-chat-${idx}`}
                      className={`text-[13px] p-2.5 rounded-xl max-w-[88%] leading-relaxed ${
                        chat.username === playerName
                          ? 'bg-jade text-jade-foreground ml-auto shadow-sm'
                          : 'bg-surface text-foreground border border-border/80'
                      }`}
                    >
                      <span
                        className={`block text-[11px] mb-0.5 font-semibold ${
                          chat.username === playerName
                            ? 'text-jade-foreground/80'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {chat.username}
                      </span>
                      <p className="break-all">{chat.message}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={sendChatMessage} className="flex gap-2 mt-3">
                <Input
                  type="text"
                  placeholder={isEn ? 'Type a message...' : '发送消息...'}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  maxLength={500}
                  aria-label={isEn ? 'Room chat message' : '房间聊天消息'}
                  className="bg-surface h-10 rounded-xl"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label={isEn ? 'Send message' : '发送消息'}
                  className="bg-jade hover:bg-jade/90 text-jade-foreground rounded-xl h-10 w-10 shrink-0"
                >
                  <Send className="w-4 h-4" strokeWidth={2.2} />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Mobile Sticky Host Start Bar */}
      {currentPlayer?.isHost && (
        <div className="sm:hidden sticky bottom-0 z-30 bg-surface/95 backdrop-blur-xl border-t border-border/85 px-4 pt-3 pb-safe">
          <Button
            onClick={handleStartGame}
            disabled={players.length < 2}
            className="w-full h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-base rounded-xl shadow-sm"
          >
            <Play className="w-4 h-4 mr-1.5 fill-current" />
            {isEn
              ? players.length >= 2
                ? `Start Match (${players.length} Players)`
                : 'Waiting for 2+ Players'
              : players.length >= 2
                ? `开始对局（${players.length} 人）`
                : '等待至少 2 名玩家入座'}
          </Button>
        </div>
      )}

      {/* Joker Reposition Sheet */}
      <AnimatePresence>{renderJokerModal()}</AnimatePresence>

      <Footer compact />
    </div>
  );
}
