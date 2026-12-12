'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { GameData, Card as GameCard, getCardDisplayValue } from '@/lib/gameLogic';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';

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
  const [feedFilter, setFeedFilter] = useState<'all' | 'chat'>('all');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [copiedRoomId, setCopiedRoomId] = useState(false);
  const [hasAcknowledgedGameOver, setHasAcknowledgedGameOver] = useState(false);
  const [guessNotification, setGuessNotification] = useState<string | null>(null);
  const guessSubmittingRef = useRef(false);
  const lastNotifiedLogRef = useRef<string | null>(null);
  const lastLogCountRef = useRef(0);
  const lastChatCountRef = useRef(0);
  const hasSeenLogsRef = useRef(false);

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

  // Show each newly received guess result as a transient notification
  useEffect(() => {
    const logs = gameState?.logs || [];
    if (!gameState?.logs) return;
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
    setGuessNotification(guessLog);
    const timer = setTimeout(() => setGuessNotification(null), 9000);
    return () => clearTimeout(timer);
  }, [gameState?.logs?.length, latestGameLog]);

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

  useEffect(() => {
    if (
      !guessTarget &&
      !surrenderModalOpen &&
      !selectedJokerCard &&
      !killBoardOpen &&
      !rulesOpen &&
      !mobileChatOpen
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
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guessTarget, surrenderModalOpen, selectedJokerCard, killBoardOpen, rulesOpen, mobileChatOpen]);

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
          setTurnWarningMsg(`您已思考超过 ${next} 秒，请尽快做出选择`);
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
    try {
      await sendGameAction('confirm_setup');
    } catch (err) {
      if ((err as any)?.code === 'VERSION_CONFLICT') {
        await fetchSnapshot();
        try {
          await sendGameAction('confirm_setup');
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
      await sendGameAction('guess', {
        targetUsername: guessTarget.username,
        cardId: guessTarget.cardId,
        guessValue: serverGuess,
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
    } catch (err) {
      setError(err instanceof Error ? err.message : '跳过回合失败');
    }
  };

  const handleSurrender = async () => {
    if (!gameState || !playerName || room?.status !== 'playing') return;
    try {
      await sendGameAction('surrender');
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
          className="salon-panel border-brass/55 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-lg w-full shadow-2xl space-y-4 max-h-[88dvh] overflow-y-auto"
        >
          <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-brass min-w-0">
              <Sparkles className="w-5 h-5 shrink-0" />
              <h3 className="font-display text-lg font-bold text-foreground truncate">
                安放{selectedJokerCard.color === 'black' ? '黑色' : '白色'}百搭牌（-）
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedJokerCard(null)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            点选下方手牌之间的任意插槽，将金色百搭牌放入指定位置以迷惑对手：
          </p>

          {/* Interactive visual slot picker */}
          <div className="baize-felt rounded-2xl p-3.5 overflow-x-auto scrollbar-thin">
            <div className="flex items-center gap-1.5 min-w-max py-1">
              {Array.from({ length: totalSlots }, (_, slotIdx) => (
                <div key={`slot-group-${slotIdx}`} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => submitJokerReposition(selectedJokerCard.id, slotIdx)}
                    className="h-16 w-10 rounded-xl border-2 border-dashed border-brass/65 bg-brass-soft/55 hover:bg-brass hover:text-brass-foreground text-brass flex flex-col items-center justify-center gap-0.5 font-display font-bold text-xs transition-[background-color,color,transform] duration-150 active:scale-95 shrink-0"
                    title={`插入到第 ${slotIdx + 1} 位`}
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
                onClick={() => submitJokerReposition(selectedJokerCard.id, slotIdx)}
                className="py-2.5 px-3 rounded-xl border border-brass/35 bg-brass-soft/45 hover:bg-brass-soft text-left transition-[background-color,transform] duration-150 active:scale-[0.97]"
              >
                <span className="block text-brass font-display font-bold text-sm tabular-nums">
                  放在第 {slotIdx + 1} 位
                </span>
                <span className="block text-[12px] text-muted-foreground truncate">
                  {slotIdx === 0
                    ? '最左侧'
                    : slotIdx === totalSlots - 1
                      ? '最右侧'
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
          <p className="text-sm sm:text-base font-semibold text-foreground">正在连接牌桌状态...</p>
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
              <AlertCircle className="w-5 h-5 shrink-0" strokeWidth={2.2} /> 发生错误
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p role="alert" aria-live="assertive" className="text-muted-foreground text-sm leading-relaxed mb-6">
              {error}
            </p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/')} variant="secondary" className="flex-1 h-11 rounded-xl">
                返回大厅
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="flex-1 h-11 rounded-xl">
                重试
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
              全部动态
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
              仅看聊天 ({gameState.chat?.length || 0})
            </button>
          </div>
          <span className="text-[12px] text-muted-foreground tabular-nums">
            共 {gameState.logs.length} 条记录
          </span>
        </div>

        <div ref={containerRef} className="flex-1 overflow-y-auto space-y-2.5 pr-1 mb-3 scrollbar-thin">
          {feedFilter === 'all' &&
            gameState.logs.map((log, index) => (
              <div
                key={`log-${index}`}
                className="text-[13px] leading-relaxed bg-surface-subtle/80 text-foreground/85 border-l-2 border-brass/75 px-3 py-2 rounded-r-lg tabular-nums"
              >
                {log}
              </div>
            ))}

          {(gameState.chat || []).length === 0 && feedFilter === 'chat' && (
            <p className="text-center text-sm text-muted-foreground py-10">还没有聊天消息</p>
          )}

          {(gameState.chat || []).map((chat, idx) => (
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
            placeholder="发送牌桌消息..."
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            className="h-10 rounded-xl"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="发送聊天"
            className="bg-jade hover:bg-jade/90 text-jade-foreground rounded-xl h-10 w-10 shrink-0"
          >
            <Send className="w-4 h-4" strokeWidth={2.2} />
          </Button>
        </form>
      </>
    );

    const targetOpponentHand = guessTarget ? gameState.hands[guessTarget.username] || [] : [];

    return (
      <div className="min-h-[100dvh] salon-canvas text-foreground flex flex-col transition-colors duration-200">
        {/* Ultra-Compact Single-Row Game Header */}
        <header className="mobile-landscape-compact-header bg-surface/90 backdrop-blur-md border-b border-border/80 py-2 sm:py-2.5 px-3 sm:px-6 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            {/* Left: Live dot + Brand/Room ID */}
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-live="polite"
                title={isLiveConnected ? '实时同步已连接' : '正在重连'}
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
                <span className="hidden sm:inline">{isLiveConnected ? '实时' : '重连中'}</span>
              </span>

              <BrandMark className="w-7 h-7 shrink-0 hidden md:block" />

              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-display text-sm sm:text-base font-bold text-foreground tabular-nums truncate">
                  #{roomId}
                </span>
                {room?.isPasswordProtected && (
                  <Lock className="w-3.5 h-3.5 text-brass shrink-0" strokeWidth={2.3} />
                )}
              </div>

              {/* Compact Current Turn Pill */}
              <div
                className={`hidden xs:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold border truncate max-w-[130px] sm:max-w-none ${
                  isMyTurn
                    ? 'bg-jade text-jade-foreground border-jade'
                    : 'bg-surface-subtle text-muted-foreground border-border'
                }`}
              >
                <span className="truncate">
                  {isMyTurn ? '你的回合' : `轮到 ${gameState.currentTurn}`}
                </span>
              </div>
            </div>

            {/* Right: Compact Action Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {userStats && (
                <div className="hidden xl:flex items-center gap-1.5 bg-surface-subtle border border-border px-2.5 py-1 rounded-xl text-[13px] tabular-nums mr-1">
                  <span className="text-foreground/85 font-semibold">{userStats.totalGames}场</span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-brass font-bold">
                    胜率{' '}
                    {userStats.totalGames > 0
                      ? Math.round((userStats.totalWins / userStats.totalGames) * 100)
                      : 0}
                    %
                  </span>
                </div>
              )}

              {/* Mobile Chat & Logs Drawer Trigger */}
              <Button
                size="icon"
                variant="outline"
                onClick={() => setMobileChatOpen(true)}
                className="lg:hidden relative h-9 w-9 rounded-xl"
                title="动态与聊天"
                aria-label="打开动态与聊天"
              >
                <MessageSquare className="w-4 h-4 text-foreground" strokeWidth={2} />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-jade text-jade-foreground text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount > 9 ? '9+' : unreadChatCount}
                  </span>
                )}
              </Button>

              <Button
                size="icon"
                variant="outline"
                onClick={() => setRulesOpen(true)}
                className="h-9 w-9 rounded-xl"
                title="规则速查"
                aria-label="规则速查"
              >
                <BookOpen className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setKillBoardOpen(true)}
                className="h-9 px-2.5 rounded-xl text-[13px]"
                title="击杀榜"
              >
                <Trophy className="w-4 h-4 sm:mr-1 text-brass" strokeWidth={2.2} />
                <span className="hidden sm:inline">击杀榜</span>
              </Button>

              <Button
                onClick={toggleTheme}
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl"
                title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                aria-label="切换明暗主题"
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
                title="认输"
              >
                <Flag className="w-4 h-4 sm:mr-1" strokeWidth={2.2} />
                <span className="hidden sm:inline">认输</span>
              </Button>

              <Button
                size="sm"
                onClick={handleLeaveRoom}
                variant="outline"
                className="text-muted-foreground hover:text-foreground h-9 px-2.5 rounded-xl text-[13px]"
                title="退出房间"
              >
                <LogOut className="w-4 h-4 sm:mr-1" strokeWidth={2} />
                <span className="hidden sm:inline">退出</span>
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
              <span>{turnWarningMsg}</span>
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
              className="fixed top-16 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-50 bg-jade text-jade-foreground font-semibold text-[13px] sm:text-sm px-4 py-2.5 rounded-2xl shadow-2xl border border-white/20 sm:max-w-lg text-center"
            >
              {guessNotification}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Tabletop Arena */}
        <div className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 pt-3 sm:pt-5 pb-3 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* Left/Main Tabletop Column */}
          <div className="lg:col-span-8 flex flex-col gap-3.5 sm:gap-4 min-w-0">
            {/* Turn Command & Tactile Black/White Draw Stacks */}
            <section
              className={`rounded-2xl border p-3.5 sm:p-4 transition-colors duration-200 ${
                isMyTurn
                  ? 'bg-jade-soft/65 border-jade/45 shadow-sm'
                  : 'salon-panel'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Turn Phase Explanation */}
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${
                      isMyTurn ? 'bg-jade ring-4 ring-jade/25' : 'bg-muted-foreground/45'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight leading-snug">
                        {gameState.turnStatus === 'setup'
                          ? gameState.setupPending?.includes(playerName || '')
                            ? '私密安放初始百搭牌'
                            : '等待其他玩家整理百搭牌...'
                          : isMyTurn
                            ? gameState.turnStatus === 'drawing'
                              ? '你的回合 · 第一步：摸牌'
                              : gameState.turnStatus === 'guessing'
                                ? '你的回合 · 第二步：猜牌'
                                : gameState.turnStatus === 'guessing_again'
                                  ? '猜中了！继续追击或结束回合'
                                  : '对局结束'
                            : `等待 ${gameState.currentTurn} 行动...`}
                      </h2>
                      {isMyTurn && turnSeconds >= 30 && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-brass tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {Math.floor(turnSeconds / 30) * 30}s+
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-muted-foreground mt-0.5 leading-snug">
                      {gameState.turnStatus === 'setup' &&
                        '百搭牌可自由插入手牌任意缝隙，完成后点击确认。'}
                      {gameState.turnStatus === 'drawing' &&
                        (isMyTurn
                          ? '点击右侧黑牌堆或白牌堆摸取一张暗牌。'
                          : '对手正在思考选择摸黑牌或白牌。')}
                      {gameState.turnStatus === 'guessing' &&
                        (isMyTurn
                          ? '轻触下方任意对手的暗牌，指认它的数字。'
                          : '对手已摸牌，正在推演猜测目标。')}
                      {gameState.turnStatus === 'guessing_again' &&
                        (isMyTurn
                          ? '可继续点对手暗牌连猜，也可立即收手保住新摸的牌。'
                          : '对手上一轮猜中，正在决定是否继续追击。')}
                      {gameState.turnStatus === 'ended' && `本局胜者：${gameState.winner}`}
                    </p>
                  </div>
                </div>

                {/* Right: Tactile Draw Stacks OR Contextual Turn CTA */}
                <div className="flex items-center gap-2 shrink-0">
                  {needsSetupConfirm && (
                    <Button
                      onClick={confirmPrivateSetup}
                      className="bg-jade hover:bg-jade/90 text-jade-foreground text-sm h-10 px-4 font-bold rounded-xl w-full sm:w-auto"
                    >
                      确认手牌就绪
                    </Button>
                  )}

                  {isMyTurn && gameState.turnStatus === 'guessing_again' && (
                    <Button
                      onClick={passTurn}
                      className="bg-brass hover:bg-brass/90 text-brass-foreground text-sm h-10 px-4 font-bold rounded-xl shadow-sm flex-1 sm:flex-none"
                    >
                      收手结束回合
                    </Button>
                  )}

                  {/* Always-visible tactile Black & White Tile Stacks */}
                  {gameState.turnStatus !== 'setup' && (
                    <div className="flex items-center gap-2 flex-1 sm:flex-none justify-end">
                      <button
                        type="button"
                        onClick={() => drawCard('black')}
                        disabled={!canDraw || blackLeft === 0}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 h-11 px-3.5 rounded-xl font-display font-bold text-sm tabular-nums transition-[transform,box-shadow,opacity,border-color] duration-150 ${
                          canDraw && blackLeft > 0
                            ? 'davinci-tile-black border-jade ring-2 ring-jade/35 hover:-translate-y-0.5 active:scale-95 cursor-pointer'
                            : 'davinci-tile-black opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <span className="w-2.5 h-3.5 rounded-[3px] bg-white/15 border border-white/30 shrink-0" />
                        <span>{canDraw ? '摸黑牌' : '黑牌'}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-white/10">{blackLeft}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => drawCard('white')}
                        disabled={!canDraw || whiteLeft === 0}
                        className={`flex-1 sm:flex-none flex items-center justify-center gap-2 h-11 px-3.5 rounded-xl font-display font-bold text-sm tabular-nums transition-[transform,box-shadow,opacity,border-color] duration-150 ${
                          canDraw && whiteLeft > 0
                            ? 'davinci-tile-white border-jade ring-2 ring-jade/35 hover:-translate-y-0.5 active:scale-95 cursor-pointer'
                            : 'davinci-tile-white opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <span className="w-2.5 h-3.5 rounded-[3px] bg-slate-900/10 border border-slate-900/25 shrink-0" />
                        <span>{canDraw ? '摸白牌' : '白牌'}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-slate-900/10">{whiteLeft}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile-only Latest Battle Event Ticker (tap to open full chronicle & chat) */}
              {latestGameLog && (
                <button
                  type="button"
                  onClick={() => setMobileChatOpen(true)}
                  className="lg:hidden mt-3 pt-2.5 border-t border-border/50 w-full flex items-center justify-between gap-2 text-left text-[12.5px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span className="truncate">
                    <strong className="text-brass font-semibold mr-1.5">最新</strong>
                    {latestGameLog}
                  </span>
                  <span className="text-jade font-semibold shrink-0 inline-flex items-center gap-0.5">
                    记录 <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              )}
            </section>

            {/* Opponents' Tabletop Racks (Always single-row horizontal sequence!) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-display text-sm font-bold text-muted-foreground">
                  对手牌架（{opponents.length} 人）
                </h3>
                <span className="text-[12px] text-muted-foreground font-medium">
                  从左到右：小 → 大 · 同号黑 &lt; 白
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {opponents.map((opponent) => {
                  const oppHand = gameState.hands[opponent.username] || [];
                  const oppEliminated = isEliminated(opponent.username);
                  const isOppTurn = opponent.username === gameState.currentTurn && !oppEliminated;
                  const oppHiddenCount = oppHand.filter((c) => !c.isRevealed).length;
                  const isDeparted = !players.some((p) => p.username === opponent.username);

                  return (
                    <div
                      key={opponent.username}
                      className={`baize-felt rounded-2xl p-3.5 sm:p-4 transition-[border-color,opacity] duration-200 ${
                        oppEliminated
                          ? 'opacity-55 grayscale'
                          : isOppTurn
                            ? 'border-jade/60 ring-1 ring-jade/25'
                            : ''
                      }`}
                    >
                      {/* Opponent Seat Header */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs shrink-0 ${
                              isOppTurn
                                ? 'bg-jade text-jade-foreground'
                                : 'bg-surface border border-border text-foreground'
                            }`}
                          >
                            {opponent.username.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-bold text-sm text-foreground truncate">
                            {opponent.username}
                          </span>
                          {oppEliminated ? (
                            <span className="text-[12px] font-semibold text-destructive">· 已出局</span>
                          ) : isOppTurn ? (
                            <span className="text-[12px] font-semibold text-jade">· 思考中</span>
                          ) : isDeparted ? (
                            <span className="text-[12px] font-semibold text-brass">· 已离线</span>
                          ) : null}
                        </div>

                        <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums shrink-0">
                          暗牌 <strong className="text-foreground">{oppHiddenCount}</strong>/{oppHand.length}
                        </span>
                      </div>

                      {/* Strict Single-Row Horizontal Tile Rack */}
                      <div className="tile-rack-rail flex flex-nowrap items-end gap-2 sm:gap-2.5 overflow-x-auto pt-2 pb-2.5 px-0.5 scrollbar-thin">
                        {oppHand.map((card, idx) => {
                          const showGuessAction = canGuess && !oppEliminated && !card.isRevealed;
                          return (
                            <GameTile
                              key={card.id}
                              color={card.color}
                              value={card.value}
                              revealed={card.isRevealed}
                              isGuessable={showGuessAction}
                              slotNumber={idx + 1}
                              size="md"
                              ariaLabel={`${opponent.username} 的第 ${idx + 1} 张${card.color === 'black' ? '黑' : '白'}牌${
                                card.isRevealed ? `，${getCardDisplayValue(card.value)}` : '，暗牌'
                              }`}
                              onClick={() => {
                                if (showGuessAction) {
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
                    我
                  </span>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    我的手牌（{playerName}）
                  </h3>
                  {isEliminated(playerName!) && (
                    <span className="text-destructive text-xs font-semibold">· 您已出局（手牌已公开）</span>
                  )}
                </div>
                <span className="text-[12px] font-display font-semibold text-muted-foreground tabular-nums">
                  剩余暗牌 <strong className="text-jade">{myHiddenCount}</strong>/{myHand.length}
                </span>
              </div>

              <div className="tile-rack-rail flex flex-nowrap items-end gap-3 overflow-x-auto pt-4 pb-3 px-1 scrollbar-thin">
                {myHand.map((card, idx) => (
                  <GameTile
                    key={card.id}
                    color={card.color}
                    value={card.value}
                    isOwn
                    revealed={card.isRevealed}
                    isNew={gameState.lastDrawnCard?.id === card.id}
                    slotNumber={idx + 1}
                    size="lg"
                    onRepositionJoker={
                      !card.isRevealed && card.value === -1
                        ? () => setSelectedJokerCard(card)
                        : undefined
                    }
                  />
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
          className={`mobile-landscape-dock lg:hidden sticky bottom-0 z-30 border-t backdrop-blur-xl px-3 pt-2.5 pb-safe-tight shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.28)] ${
            isEliminated(playerName!)
              ? 'bg-destructive/15 border-destructive/40'
              : 'bg-surface/95 border-border/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-display font-bold text-foreground">我的手牌</span>
              {isEliminated(playerName!) ? (
                <span className="text-[11px] font-semibold text-destructive">已出局</span>
              ) : (
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  暗牌 <strong className="text-jade">{myHiddenCount}</strong>/{myHand.length}
                </span>
              )}
            </div>
            <span className="text-[11px] text-muted-foreground">左小右大 · 滑动查看</span>
          </div>

          <div className="flex flex-nowrap items-end gap-2 overflow-x-auto pt-4 pb-2 px-1 no-scrollbar">
            {myHand.map((card, idx) => (
              <GameTile
                key={card.id}
                color={card.color}
                value={card.value}
                isOwn
                revealed={card.isRevealed}
                isNew={gameState.lastDrawnCard?.id === card.id}
                slotNumber={idx + 1}
                size="md"
                onRepositionJoker={
                  !card.isRevealed && card.value === -1
                    ? () => setSelectedJokerCard(card)
                    : undefined
                }
              />
            ))}
          </div>
        </section>

        {/* --- MODALS & MOBILE BOTTOM SHEETS --- */}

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
                className="w-full h-[76dvh] salon-panel rounded-t-3xl p-4 pb-safe flex flex-col shadow-2xl"
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto mb-3 shrink-0" />
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display text-base font-bold text-foreground">动态与聊天</h3>
                  <button
                    type="button"
                    onClick={() => setMobileChatOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                    aria-label="关闭动态与聊天"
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
                className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl max-h-[90dvh] overflow-y-auto"
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-3" />

                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-foreground truncate">
                      指认 {guessTarget.username} 的第 {guessTarget.cardIndex + 1} 张牌
                    </h3>
                    <p className="text-[13px] text-muted-foreground mt-0.5">
                      目标颜色：
                      <strong className="text-foreground">
                        {guessTarget.color === 'black' ? '黑牌' : '白牌'}
                      </strong>
                      {' · 请选择 0-11 或任意百搭牌（-）'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGuessTarget(null);
                      setGuessValue('');
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle shrink-0"
                    aria-label="关闭猜牌面板"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {turnSeconds >= 30 && (
                  <div className="mb-3 p-2.5 bg-brass-soft border border-brass/40 rounded-xl text-[13px] font-semibold text-brass flex items-center justify-center gap-1.5 tabular-nums">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>已思考超过 {Math.floor(turnSeconds / 30) * 30} 秒，请尽快选择</span>
                  </div>
                )}

                {/* Context Strip: Target Opponent's Rack Preview so you see left/right neighbors */}
                <div className="baize-felt rounded-xl px-3 py-2.5 mb-4 overflow-x-auto no-scrollbar">
                  <div className="flex items-end gap-2 min-w-max py-1 px-0.5">
                    {targetOpponentHand.map((card, idx) => (
                      <GameTile
                        key={card.id}
                        color={card.color}
                        value={card.value}
                        revealed={card.isRevealed}
                        isTargeted={card.id === guessTarget.cardId}
                        slotNumber={idx + 1}
                        size="xs"
                      />
                    ))}
                  </div>
                </div>

                {/* Tactile Number Keypad (0-11 + Joker) */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {Array.from({ length: 12 }, (_, i) => {
                    const isSelected = guessValue === i.toString();
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setGuessValue(i.toString())}
                        className={`h-12 rounded-xl font-display font-bold tabular-nums border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-95 flex items-center justify-center leading-none text-lg ${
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
                    onClick={() => setGuessValue('-')}
                    className={`col-span-4 h-11 rounded-xl font-display font-bold border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-[0.98] text-sm flex items-center justify-center gap-2 ${
                      guessValue === '-'
                        ? 'bg-brass text-brass-foreground border-brass shadow-md'
                        : 'bg-brass-soft/80 border-brass/40 text-brass hover:bg-brass-soft'
                    }`}
                  >
                    <span>-</span>
                    <span>任意百搭牌</span>
                  </button>
                </div>

                <div className="flex gap-2.5">
                  <Button
                    onClick={() => {
                      setGuessTarget(null);
                      setGuessValue('');
                    }}
                    variant="outline"
                    className="flex-1 h-12 rounded-xl"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={submitGuess}
                    disabled={guessValue === ''}
                    className="flex-[1.6] h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm"
                  >
                    {guessValue === '' ? '请选择数字' : `确认猜测 [${guessValue}]`}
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
                className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-3" />
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/70">
                  <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-brass" />
                    本局击杀榜
                  </h3>
                  <button
                    aria-label="关闭击杀榜"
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
                    .map(([username, stat], index) => (
                      <div
                        key={username}
                        className="flex items-center justify-between rounded-xl bg-surface-subtle border border-border/60 px-3.5 py-2.5 text-sm tabular-nums"
                      >
                        <span className="font-bold text-foreground">
                          <span className="text-muted-foreground mr-2.5 font-display">{index + 1}</span>
                          {username}
                        </span>
                        <span className="text-[13px]">
                          <b className="text-jade">猜中 {stat.correct}</b>
                          <span className="text-muted-foreground/50 mx-2">·</span>
                          <b className="text-destructive">猜错 {stat.wrong}</b>
                        </span>
                      </div>
                    ))}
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
                className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-md w-full shadow-2xl space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
                <div className="flex items-center justify-between pb-3 border-b border-border/70">
                  <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-jade" />
                    达芬奇密码规则速查
                  </h3>
                  <button
                    aria-label="关闭规则"
                    onClick={() => setRulesOpen(false)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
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
                className="salon-panel rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-safe sm:max-w-sm w-full shadow-2xl space-y-4"
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
                <div className="flex items-center gap-2.5 text-brass">
                  <Flag className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                  <h3 className="font-display text-lg font-bold text-foreground">确认认输？</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  认输后您的所有手牌将被立即公开并判定本局出局，您仍可留在牌桌观战至结束。
                </p>
                <div className="flex gap-3 pt-1">
                  <Button
                    onClick={() => setSurrenderModalOpen(false)}
                    variant="outline"
                    className="flex-1 h-11 rounded-xl"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={handleSurrender}
                    className="flex-1 h-11 bg-brass hover:bg-brass/90 text-brass-foreground font-bold rounded-xl"
                  >
                    确认认输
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
                className="salon-panel border-brass/60 rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 pb-safe sm:max-w-md w-full shadow-2xl text-center space-y-4 max-h-[92dvh] overflow-y-auto"
              >
                <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1" />
                <div className="w-14 h-14 rounded-2xl bg-brass-soft border border-brass/40 text-brass flex items-center justify-center mx-auto">
                  <Trophy className="w-7 h-7" strokeWidth={2.2} />
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    {gameState.winner === playerName ? '恭喜您获得最终胜利！' : '对局已结束'}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    {gameState.winner === playerName
                      ? '您成功守住暗牌并击败所有对手，独占鳌头'
                      : `本局获胜者：${gameState.winner || '未知'}`}
                  </p>
                </div>

                {/* All Players Final Hands */}
                <div className="baize-felt p-3.5 rounded-2xl text-[13px] text-left space-y-2.5">
                  <div className="font-bold text-foreground border-b border-border/60 pb-2">
                    全员底牌揭晓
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
                              <span className="text-brass font-bold text-xs">获胜</span>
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
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Final Kill Statistics */}
                <div className="bg-brass-soft/45 p-3.5 rounded-2xl border border-brass/30 text-[13px] text-left space-y-2 tabular-nums">
                  <div className="font-bold text-brass border-b border-brass/25 pb-2">本局击杀统计</div>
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
                      .map(([uname, stat], index) => (
                        <div key={uname} className="flex items-center justify-between py-0.5">
                          <span className="font-semibold text-foreground">
                            {index + 1}. {uname}
                          </span>
                          <span>
                            <b className="text-jade">猜中 {stat.correct}</b>
                            <span className="text-muted-foreground/50 mx-1.5">·</span>
                            <b className="text-destructive">猜错 {stat.wrong}</b>
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setHasAcknowledgedGameOver(true);
                    fetchRoomAndPlayers();
                  }}
                  className="w-full h-12 bg-brass hover:bg-brass/90 text-brass-foreground font-bold text-sm sm:text-base rounded-xl shadow-sm"
                >
                  返回房间准备下一局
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
              aria-label="返回大厅并离开房间"
              className="h-9 w-9 sm:w-auto sm:px-3 rounded-xl shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:mr-1.5" strokeWidth={2} />
              <span className="hidden sm:inline text-[13px]">离开</span>
            </Button>

            <div className="min-w-0 flex items-center gap-2">
              <h1 className="font-display text-base sm:text-xl font-bold text-foreground truncate tracking-tight">
                {room?.name || '对局房间'}
              </h1>
              <button
                type="button"
                onClick={handleCopyRoomId}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-surface-subtle hover:bg-accent text-muted-foreground hover:text-foreground text-[13px] rounded-lg font-display font-semibold tabular-nums border border-border transition-colors shrink-0"
                title="点击复制房间号"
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

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums mr-1">
              <Users className="w-4 h-4" />
              <strong className="text-foreground">{players.length}</strong>/{room?.maxPlayers || 4}
            </span>

            {userStats && (
              <div className="hidden md:flex items-center gap-1.5 bg-surface-subtle border border-border px-3 py-1 rounded-xl text-[13px] tabular-nums">
                <span className="text-foreground/85 font-semibold">{userStats.totalGames}场</span>
                <span className="text-muted-foreground/50">·</span>
                <span className="text-brass font-bold">
                  胜率{' '}
                  {userStats.totalGames > 0
                    ? Math.round((userStats.totalWins / userStats.totalGames) * 100)
                    : 0}
                  %
                </span>
              </div>
            )}

            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              aria-label="切换明暗主题"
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
                开始对局
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Waiting Room Body */}
      <main className="flex-1 max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-9 w-full space-y-5">
        <Card className="salon-panel rounded-3xl overflow-hidden">
          <CardContent className="p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  等待玩家入座
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  分享房间号 <strong className="font-display text-foreground">#{roomId}</strong>，满 2 人后房主即可开赛（当前 {players.length}/{room?.maxPlayers || 4} 人）
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyRoomId}
                className="h-9 px-3.5 rounded-xl text-[13px] self-start sm:self-auto shrink-0"
              >
                {copiedRoomId ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1.5 text-jade" />
                    已复制房间号
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                    复制房间号
                  </>
                )}
              </Button>
            </div>

            {/* Last Game Result Banner */}
            {gameState?.winner && (
              <div className="bg-brass-soft/55 border border-brass/35 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brass/20 text-brass flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" strokeWidth={2.2} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-foreground">
                      上一局胜者：
                      <span className="text-brass font-display font-bold text-base ml-1">
                        {gameState.winner}
                      </span>
                    </div>
                    <p className="text-[13px] text-muted-foreground mt-0.5">
                      战绩已自动记录，全员就位即可开启下一局
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 4-Seat Tabletop Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: room?.maxPlayers || 4 }, (_, index) => {
                const player = players[index];
                const isEmpty = !player;
                return (
                  <div
                    key={index}
                    className={`relative p-4 sm:p-5 rounded-2xl border transition-[border-color,background-color] duration-200 text-center flex flex-col items-center justify-center min-h-[124px] sm:min-h-[144px] ${
                      isEmpty
                        ? 'bg-surface-subtle/50 border-border border-dashed text-muted-foreground'
                        : 'baize-felt border-jade/40 text-foreground'
                    }`}
                  >
                    {player?.isHost && (
                      <span
                        className="absolute top-2.5 right-2.5 bg-brass-soft text-brass p-1.5 rounded-lg border border-brass/30"
                        title="房主"
                      >
                        <Crown className="w-3.5 h-3.5 fill-current" />
                      </span>
                    )}

                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl mb-2.5 flex items-center justify-center font-display font-bold text-lg ${
                        isEmpty
                          ? 'bg-surface border border-border text-muted-foreground/60'
                          : 'bg-jade text-jade-foreground shadow-sm'
                      }`}
                    >
                      {isEmpty ? index + 1 : player.username.charAt(0).toUpperCase()}
                    </div>

                    <span className="font-bold text-sm truncate max-w-full block">
                      {isEmpty ? '空位等待中' : player.username}
                    </span>

                    {!isEmpty && (
                      <span className="text-[12px] text-jade mt-0.5 font-semibold">已入座</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Recent Room Logs */}
            {gameState?.logs && gameState.logs.length > 0 && (
              <div className="bg-surface-subtle/75 border border-border rounded-2xl p-4 text-left">
                <div className="text-[13px] font-bold text-foreground mb-2">房间动态</div>
                <div className="space-y-1 max-h-24 overflow-y-auto text-[13px] text-muted-foreground scrollbar-thin">
                  {gameState.logs.slice(-4).map((log, i) => (
                    <div key={i} className="py-1 border-b border-border/50 last:border-0">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Waiting Room Chat */}
            <div className="bg-surface-subtle/75 border border-border rounded-2xl p-4 text-left">
              <div className="text-[13px] font-bold text-foreground mb-2.5 pb-2 border-b border-border/70">
                房间聊天
              </div>
              <div
                ref={waitingChatRef}
                className="h-36 overflow-y-auto space-y-2 pr-1 scrollbar-thin"
                aria-live="polite"
              >
                {(gameState?.chat || []).length === 0 ? (
                  <p className="text-center text-[13px] text-muted-foreground py-10">
                    还没有消息，先和同桌打个招呼吧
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
                  placeholder="发送消息..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  maxLength={500}
                  aria-label="房间聊天消息"
                  className="bg-surface h-10 rounded-xl"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="发送消息"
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
            {players.length >= 2 ? `开始对局（${players.length} 人）` : '等待至少 2 名玩家入座'}
          </Button>
        </div>
      )}

      {/* Joker Reposition Sheet */}
      <AnimatePresence>{renderJokerModal()}</AnimatePresence>

      <Footer compact />
    </div>
  );
}
