'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, LogOut, Users, Crown, User, Send, AlertCircle, HelpCircle, Sun, Moon, Lock, Flag, Sparkles, Clock, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { GameData, Card as GameCard, sortCards, getCardDisplayValue } from '@/lib/gameLogic';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';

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

  // Wait / Connection States
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [error, setError] = useState('');

  // Game Play States
  const [gameState, setGameState] = useState<(GameData & { chat?: ChatMessage[] }) | null>(null);
  const latestGameLog = gameState?.logs?.[gameState.logs.length - 1];
  const [guessTarget, setGuessTarget] = useState<{ username: string; cardId: string; cardIndex: number; color: 'black' | 'white' } | null>(null);
  const [guessValue, setGuessValue] = useState<string>('');
  const [surrenderModalOpen, setSurrenderModalOpen] = useState(false);
  const [killBoardOpen, setKillBoardOpen] = useState(false);
  const [hasAcknowledgedGameOver, setHasAcknowledgedGameOver] = useState(false);
  const [guessNotification, setGuessNotification] = useState<string | null>(null);
  const guessSubmittingRef = useRef(false);
  const lastNotifiedLogRef = useRef<string | null>(null);
  const lastLogCountRef = useRef(0);
  const hasSeenLogsRef = useRef(false);

  // Show each newly received guess result as a transient notification on every
  // connected player's page. The authoritative log is synchronized via SSE.
  useEffect(() => {
    const logs = gameState?.logs || [];
    if (!gameState?.logs) return;
    const previousCount = lastLogCountRef.current;
    lastLogCountRef.current = logs.length;
    // Do not replay old events on first opening/reconnect.
    if (!hasSeenLogsRef.current) {
      hasSeenLogsRef.current = true;
      return;
    }
    const newLogs = logs.slice(Math.max(0, previousCount));
    const guessLog = [...newLogs].reverse().find(log => log.includes('猜'));
    if (!guessLog) return;
    const logKey = `${logs.length}:${guessLog}`;
    if (logKey === lastNotifiedLogRef.current) return;
    lastNotifiedLogRef.current = logKey;
    setGuessNotification(guessLog);
    const timer = setTimeout(() => setGuessNotification(null), 15000);
    return () => clearTimeout(timer);
  }, [gameState?.logs?.length, latestGameLog]);

  // Never carry a notification across game-over, lobby, or a fresh game's
  // setup phase. Reset the log cursor so the new game does not replay old logs.
  useEffect(() => {
    if (room?.status !== 'playing' || gameState?.turnStatus === 'ended' || gameState?.turnStatus === 'setup') {
      setGuessNotification(null);
      lastNotifiedLogRef.current = null;
      lastLogCountRef.current = gameState?.logs?.length || 0;
      hasSeenLogsRef.current = Boolean(gameState?.logs);
    }
  }, [room?.status, gameState?.turnStatus]);

  // Reset acknowledgment when a fresh game is playing
  useEffect(() => {
    if (room?.status === 'playing' && gameState && !gameState.winner && gameState.turnStatus !== 'ended') {
      setHasAcknowledgedGameOver(false);
    }
  }, [room?.status, gameState?.winner, gameState?.turnStatus]);
  
  // User Stats State
  const [userStats, setUserStats] = useState<{ totalGames: number; totalWins: number; totalLosses: number } | null>(null);

  // 30-second Turn Inaction Reminder States (Multiples of 30s: 30s, 60s, 90s...)
  const [turnSeconds, setTurnSeconds] = useState<number>(0);
  const [turnWarningMsg, setTurnWarningMsg] = useState<string>('');
  const lastTurnKeyRef = useRef<string>('');

  // Wildcard Joker (-) Repositioning State
  const [selectedJokerCard, setSelectedJokerCard] = useState<GameCard | null>(null);
  const lastPromptedJokerRef = useRef<string | null>(null);
  const promptedSetupJokersRef = useRef<Set<string>>(new Set());
  const setupHandSignatureRef = useRef('');
  const setupStatusRef = useRef<string | null>(null);

  // Restore the position prompt after a refresh/reconnect when the drawn card
  // is still awaiting the player's guess.
  useEffect(() => {
    const drawn = gameState?.lastDrawnCard;
    if (gameState?.turnStatus === 'setup' && gameState.setupPending?.includes(playerName || '')) {
      if (setupStatusRef.current !== 'setup') {
        promptedSetupJokersRef.current.clear();
        setupHandSignatureRef.current = '';
        setupStatusRef.current = 'setup';
      }
      const ownHand = gameState.hands?.[playerName || ''] || [];
      const signature = ownHand.map((card: any) => card.id).sort().join('|');
      if (setupHandSignatureRef.current !== signature) {
        setupHandSignatureRef.current = signature;
        promptedSetupJokersRef.current.clear();
      }
      const initialJoker = ownHand.find((card: any) => card.value === -1 && !promptedSetupJokersRef.current.has(card.id));
      if (initialJoker) {
        promptedSetupJokersRef.current.add(initialJoker.id);
        lastPromptedJokerRef.current = `setup:${initialJoker.id}`;
        setSelectedJokerCard(initialJoker);
      }
      return;
    }
    setupStatusRef.current = gameState?.turnStatus || null;
    if (drawn?.value === -1 && gameState?.currentTurn === playerName && gameState.turnStatus === 'guessing') {
      if (lastPromptedJokerRef.current !== drawn.id) {
        lastPromptedJokerRef.current = drawn.id;
        setSelectedJokerCard(drawn);
      }
    } else if (!drawn) {
      lastPromptedJokerRef.current = null;
    }
  }, [gameState?.lastDrawnCard?.id, gameState?.currentTurn, gameState?.turnStatus, gameState?.setupPending?.join(','), gameState?.hands?.[playerName || '']?.map((card: any) => card.id).join(','), playerName]);

  useEffect(() => {
    if (!guessTarget && !surrenderModalOpen && !selectedJokerCard && !killBoardOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setGuessTarget(null);
      setSurrenderModalOpen(false);
      setSelectedJokerCard(null);
      setKillBoardOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guessTarget, surrenderModalOpen, selectedJokerCard, killBoardOpen]);

  const submitJokerReposition = async (cardId: string, slotIndex: number) => {
    try {
      const res = await fetch(`/api/rooms/${roomId}/game`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reposition_joker',
          username: playerName,
          cardId,
          targetSlotIndex: slotIndex
        })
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

  // Monitor current turn and trigger 30s / 60s / 90s warning notifications
  useEffect(() => {
    if (!gameState || room?.status !== 'playing') {
      setTurnSeconds(0);
      setTurnWarningMsg('');
      lastTurnKeyRef.current = '';
      return;
    }

    const isMyTurn = gameState.currentTurn === playerName;
    const currentTurnKey = `${gameState.currentTurn}_${gameState.turnStatus}_${gameState.winner || ''}`;

    // Reset timer when turn or turn status changes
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

    // 1-second interval timer when it's my turn
    const timer = setInterval(() => {
      setTurnSeconds(prev => {
        const next = prev + 1;
        // Trigger notification every 30 seconds (30s, 60s, 90s, 120s...)
        if (next > 0 && next % 30 === 0) {
          setTurnWarningMsg(`⏰ 您已思考超过 ${next} 秒，请尽快做出选择！`);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState?.currentTurn, gameState?.turnStatus, gameState?.winner, room?.status, playerName]);

  // Chat States
  const [chatMessage, setChatMessage] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Fetch current user battle stats for header display
  const fetchUserStats = async () => {
    if (!playerName) return;
    try {
      const res = await fetch(`/api/auth/user?username=${encodeURIComponent(playerName)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUserStats({
            totalGames: data.user.totalGames || 0,
            totalWins: data.user.totalWins || 0,
            totalLosses: data.user.totalLosses || 0,
          });
        }
      }
    } catch (e) {
      console.error('获取房间内用户战绩失败:', e);
    }
  };

  // Auto scroll inner chat container to bottom (without scrolling window)
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [gameState?.chat?.length, gameState?.logs?.length]);

  // Main Data Polling Hook (1.5s interval to sync state with PostgreSQL db)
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
        setRoom(data.room); setPlayers(data.players || []);
        setCurrentPlayer((data.players || []).find((p: Player) => p.username === playerName) || null);
        setGameState(data.gameState || null);
        if (data.user) setUserStats({ totalGames: data.user.totalGames || 0, totalWins: data.user.totalWins || 0, totalLosses: data.user.totalLosses || 0 });
        setIsLoading(false);
      });
      source.onerror = () => { setIsLiveConnected(false); source?.close(); source = undefined; if (!document.hidden) reconnect = setTimeout(connect, 2000); };
    };
    const disconnect = () => { setIsLiveConnected(false); if (source) { source.close(); source = undefined; } if (reconnect) { clearTimeout(reconnect); reconnect = undefined; } };
    const onVisibility = () => document.hidden ? disconnect() : connect();
    document.addEventListener('visibilitychange', onVisibility);
    connect();
    return () => { disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, [roomId, playerName]);

  // Keep presence alive while this page is visible and immediately refresh it
  // when returning from a background mobile app. Background tabs may suspend
  // all timers, so the server-side grace period handles the suspended interval.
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

  // Fetch Room details and Players list
  const fetchRoomAndPlayers = async () => {
    try {
      const response = await fetch(`/api/rooms/${roomId}`);
      if (response.ok) {
        const data = await response.json();
        setRoom(data.room);
        setPlayers(data.players || []);
        
        const found = data.players?.find((p: Player) => p.username === playerName);
        if (found) {
          setCurrentPlayer(found);
        }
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

  // Fetch current Game State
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
      setRoom(data.room); setPlayers(data.players || []);
      setCurrentPlayer((data.players || []).find((p: Player) => p.username === playerName) || null);
      setGameState(data.gameState || null);
      if (data.user) setUserStats({ totalGames: data.user.totalGames || 0, totalWins: data.user.totalWins || 0, totalLosses: data.user.totalLosses || 0 });
      setIsLoading(false);
    } catch (error) { console.error('同步房间快照失败:', error); }
  };

  // HTTP API Call to Start Game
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

  // HTTP API Call to Leave Room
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

  // Post Game State updates to server
  const saveGameState = async (updatedState: any) => {
    try {
      const response = await fetch(`/api/rooms/${roomId}/game`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: playerName, gameState: updatedState }),
      });
      if (response.ok) {
        const result = await response.json();
        setGameState({ ...updatedState, version: result.version ?? updatedState.version });
      } else {
        console.error('保存游戏状态失败');
      }
    } catch (err) {
      console.error('保存游戏状态发生网络错误:', err);
    }
  };

  const sendGameAction = async (action: string, payload: Record<string, unknown> = {}) => {
    const response = await fetch(`/api/rooms/${roomId}/game`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, username: playerName, actionId: crypto.randomUUID(), ...payload })
    });
    const result = await response.json();
    if (!response.ok) {
      const error = Object.assign(new Error(result.error || '游戏动作失败'), { code: result.code });
      throw error;
    }
    if (result.gameState) setGameState(result.gameState);
    return result.gameState;
  };

  // Send Chat Message
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !playerName) return;

    setChatMessage('');
    try { await sendGameAction('chat', { message: chatMessage.trim() }); }
    catch (error) { setError(error instanceof Error ? error.message : '发送消息失败'); }
  };

  const confirmPrivateSetup = async () => {
    try {
      await sendGameAction('confirm_setup');
    } catch (error) {
      // Simultaneous confirmations can race on the state version. Refresh and
      // retry once so clicking at the same time remains a valid operation.
      if ((error as any)?.code === 'VERSION_CONFLICT') {
        await fetchSnapshot();
        try { await sendGameAction('confirm_setup'); return; } catch { /* fall through */ }
      }
      setError(error instanceof Error ? error.message : '确认手牌失败');
    }
  };

  // --- GAME ACTIONS IMPLEMENTATION ---

  const getActivePlayers = (hands: { [username: string]: GameCard[] }) => {
    return Object.keys(hands).filter(user => 
      hands[user].some(card => !card.isRevealed)
    );
  };

  const getNextPlayer = (usernames: string[], current: string, hands: { [username: string]: GameCard[] }) => {
    const active = getActivePlayers(hands);
    if (active.length <= 1) return current;
    const index = usernames.indexOf(current);
    for (let i = 1; i <= usernames.length; i++) {
      const nextUser = usernames[(index + i) % usernames.length];
      if (active.includes(nextUser)) {
        return nextUser;
      }
    }
    return current;
  };

  // 1. Draw a Card
  const drawCard = async (color: 'black' | 'white') => {
    if (!gameState || !playerName || gameState.currentTurn !== playerName || gameState.turnStatus !== 'drawing') return;
    try {
      const updated = await sendGameAction('draw', { color });
      const card = updated?.lastDrawnCard;
      if (card?.value === -1) setSelectedJokerCard(card);
    } catch (error) { setError(error instanceof Error ? error.message : '摸牌失败'); }
  };

  // 2. Submit Guess
  const submitGuess = async () => {
    if (!gameState || !playerName || !guessTarget || guessValue === '' || guessSubmittingRef.current) return;
    // Guard against a stale modal after an SSE update changed the turn/card.
    if (gameState.currentTurn !== playerName || !['guessing', 'guessing_again'].includes(gameState.turnStatus)) {
      setGuessTarget(null); setGuessValue('');
      return;
    }

    const serverGuess = guessValue === '-' ? -1 : parseInt(guessValue, 10);
    guessSubmittingRef.current = true;
    try {
      await sendGameAction('guess', { targetUsername: guessTarget.username, cardId: guessTarget.cardId, guessValue: serverGuess });
      setGuessTarget(null); setGuessValue('');
    } catch (error) {
      const message = error instanceof Error ? error.message : '猜牌失败';
      // Another player may have acted while this dialog was open. Refresh the
      // authoritative state instead of showing a disruptive page error.
      if (message.includes('猜牌参数不合法') || message.includes('当前不是你的回合') || message.includes('当前不能猜牌')) {
        setGuessTarget(null); setGuessValue('');
        await fetchSnapshot();
      } else {
        setError(message);
      }
    } finally {
      guessSubmittingRef.current = false;
    }
    return;

    /* Legacy client-side guess calculation retained only as historical reference; server is authoritative.
    const targetUser = guessTarget!.username;
    const cardIdx = guessTarget!.cardIndex;
    const guessVal = guessValue === '-' ? -1 : parseInt(guessValue, 10);

    const updatedHands = JSON.parse(JSON.stringify(gameState.hands));
    const targetCard: GameCard = updatedHands[targetUser][cardIdx];

    const isCorrect = targetCard.value === guessVal;
    let newLogs = [...gameState.logs];

    let nextTurn = gameState.currentTurn;
    let nextStatus = gameState.turnStatus;
    let winner = gameState.winner;
    let lastDrawn = gameState.lastDrawnCard;

    const displayValStr = guessVal === -1 ? '任意百搭牌 [-]' : `[${guessVal}]`;

    if (isCorrect) {
      targetCard.isRevealed = true;
      updatedHands[targetUser][cardIdx] = targetCard;
      newLogs.push(`${playerName} 猜对了 ${targetUser} 的第 ${cardIdx + 1} 张牌，数值确实是 ${displayValStr}！`);

      const activePlayers = getActivePlayers(updatedHands);
      if (activePlayers.length === 1) {
        winner = playerName;
        nextStatus = 'ended';
        newLogs.push(`🎉 恭喜 ${playerName} 击败了所有对手，获得了最后的胜利！`);
      } else {
        nextStatus = 'guessing_again';
        lastDrawn = null; 
      }
    } else {
      newLogs.push(`${playerName} 猜测 ${targetUser} 的牌是 ${displayValStr}，但是猜错了！`);
      
      if (lastDrawn) {
        const myHand: GameCard[] = updatedHands[playerName];
        const drawnInHandIdx = myHand.findIndex(c => c.id === lastDrawn!.id);
        if (drawnInHandIdx !== -1) {
          myHand[drawnInHandIdx].isRevealed = true;
          const drawnValStr = lastDrawn.value === -1 ? '任意百搭牌 [-]' : `[${lastDrawn.value}]`;
          newLogs.push(`${playerName} 必须公开自己本轮摸的牌 ${drawnValStr}。`);
        }
      } else {
        const myHand: GameCard[] = updatedHands[playerName];
        const unrevealedIdx = myHand.findIndex(c => !c.isRevealed);
        if (unrevealedIdx !== -1) {
          myHand[unrevealedIdx].isRevealed = true;
          const penaltyValStr = myHand[unrevealedIdx].value === -1 ? '任意百搭牌 [-]' : `[${myHand[unrevealedIdx].value}]`;
          newLogs.push(`${playerName} 惩罚性公开了自己的第 ${unrevealedIdx + 1} 张牌：${penaltyValStr}。`);
        }
      }

      const activePlayers = getActivePlayers(updatedHands);
      if (activePlayers.length === 1) {
        winner = activePlayers[0];
        nextStatus = 'ended';
        newLogs.push(`🎉 ${playerName} 在猜测失败后所有手牌被公开，出局！胜利者为 ${winner}`);
      } else {
        nextTurn = getNextPlayer(players.map(p => p.username), playerName, updatedHands);
        nextStatus = 'drawing';
        lastDrawn = null;
        newLogs.push(`回合结束。现在是 ${nextTurn} 的回合。`);
      }
    }

    const updatedGameState = {
      ...gameState,
      hands: updatedHands,
      currentTurn: nextTurn,
      turnStatus: nextStatus,
      lastDrawnCard: lastDrawn,
      winner,
      logs: newLogs
    };

    setGuessTarget(null);
    setGuessValue('');

    await saveGameState(updatedGameState);
  };

    */
  };
  // 3. Pass Turn
  const passTurn = async () => {
    if (!gameState || !playerName || gameState.currentTurn !== playerName || gameState.turnStatus !== 'guessing_again') return;

    try { await sendGameAction('pass'); } catch (error) { setError(error instanceof Error ? error.message : '跳过回合失败'); }
    return;

    /* Legacy client-side pass calculation retained only as historical reference.
    const nextPlayer = getNextPlayer(players.map(p => p.username), playerName, gameState.hands);
    const newLogs = [...gameState.logs, `${playerName} 选择结束猜测，跳过回合。现在是 ${nextPlayer} 的回合。`];

    const updatedGameState = {
      ...gameState,
      currentTurn: nextPlayer,
      turnStatus: 'drawing' as const,
      lastDrawnCard: null,
      logs: newLogs
    };

    await saveGameState(updatedGameState);
  };

    */
  };
  // 4. Surrender Match
  const handleSurrender = async () => {
    if (!gameState || !playerName || room?.status !== 'playing') return;

    try { await sendGameAction('surrender'); setSurrenderModalOpen(false); } catch (error) { setError(error instanceof Error ? error.message : '认输失败'); }
    return;

    /* Legacy client-side surrender calculation retained only as historical reference.
    const updatedHands = JSON.parse(JSON.stringify(gameState.hands));
    const myHand: GameCard[] = updatedHands[playerName] || [];

    // Reveal all cards of the surrendering player
    myHand.forEach(card => {
      card.isRevealed = true;
    });

    let newLogs = [...gameState.logs, `🏳️ 玩家 ${playerName} 选择主动认输，手牌已全部公开！`];
    let nextTurn = gameState.currentTurn;
    let nextStatus = gameState.turnStatus;
    let winner = gameState.winner;
    let lastDrawn = gameState.lastDrawnCard;

    const activePlayers = getActivePlayers(updatedHands);
    if (activePlayers.length === 1) {
      winner = activePlayers[0];
      nextStatus = 'ended';
      newLogs.push(`🎉 恭喜 ${winner} 获得了最后的胜利！`);
    } else if (gameState.currentTurn === playerName) {
      nextTurn = getNextPlayer(players.map(p => p.username), playerName, updatedHands);
      nextStatus = 'drawing';
      lastDrawn = null;
      newLogs.push(`由于 ${playerName} 认输，回合切换至 ${nextTurn}。`);
    }

    const updatedGameState = {
      ...gameState,
      hands: updatedHands,
      currentTurn: nextTurn,
      turnStatus: nextStatus,
      lastDrawnCard: lastDrawn,
      winner,
      logs: newLogs
    };

    setSurrenderModalOpen(false);
    await saveGameState(updatedGameState);
    */
  };

  // --- RENDER PARTS ---

  if (isLoading) {
    return (
      <div className="min-h-screen salon-canvas flex items-center justify-center text-foreground">
        <div className="text-center salon-panel px-8 py-7 rounded-2xl">
          <div className="w-10 h-10 border-[3px] border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm sm:text-base font-semibold text-foreground">正在加载房间与对局状态...</p>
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
            <p role="alert" aria-live="assertive" className="text-muted-foreground text-sm leading-relaxed mb-6">{error}</p>
            <div className="flex gap-3">
              <Button onClick={() => router.push('/')} variant="secondary" className="flex-1 rounded-xl">返回大厅</Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="flex-1 rounded-xl">重试</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // GAME BOARD COMPONENT (Renders during active play OR when game over modal is active prior to acknowledgment)
  const isGameOver = Boolean(gameState && (gameState.winner || gameState.turnStatus === 'ended'));
  const shouldShowGameBoard = Boolean(gameState && gameState.hands && (room?.status === 'playing' || (isGameOver && !hasAcknowledgedGameOver)));

  if (shouldShowGameBoard && gameState && gameState.hands) {
    const isMyTurn = gameState.currentTurn === playerName;
    const myHand = gameState.hands[playerName!] || [];
    // A player is removed from room_players when leaving/offline, but their
    // revealed hand remains in game state for the rest of the game. Keep such
    // departed players visible so card positions remain stable for guesses.
    const opponentNames = Array.from(new Set([
      ...players.map(p => p.username),
      ...Object.keys(gameState.hands || {})
    ])).filter(name => name !== playerName);
    const opponents = opponentNames.map(name => players.find(p => p.username === name) || ({
      id: `departed:${name}`, username: name, isHost: false
    } as Player));

    const blackLeft = gameState.deck.filter(c => c.color === 'black').length;
    const whiteLeft = gameState.deck.filter(c => c.color === 'white').length;

    const isEliminated = (user: string) => {
      const hand = gameState.hands[user] || [];
      return hand.length > 0 && hand.every(card => card.isRevealed);
    };

    return (
      <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
        
        {/* Game Header */}
        <header className="bg-surface/85 backdrop-blur-md border-b border-border/80 py-2.5 sm:py-3 px-3 sm:px-6 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            
            {/* Left: Title & Room Code */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-3 shrink-0">
              <div
                aria-live="polite"
                className={`inline-flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-lg border shrink-0 ${
                  isLiveConnected
                    ? 'text-jade border-jade/30 bg-jade-soft/70'
                    : 'text-brass border-brass/35 bg-brass-soft/80'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveConnected ? 'bg-jade' : 'bg-brass animate-pulse'}`} />
                <span>{isLiveConnected ? '实时同步' : '正在重连'}</span>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <BrandMark className="w-7 h-7 shrink-0 hidden sm:block" />
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                  达芬奇密码 <span className="hidden sm:inline font-medium text-muted-foreground">Davinci Code</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="bg-surface-subtle text-muted-foreground px-2.5 py-0.5 rounded-lg text-[13px] font-display font-semibold tabular-nums border border-border whitespace-nowrap">
                  #{roomId}
                </span>
                {room?.isPasswordProtected && (
                  <span className="text-brass p-1" title="加密房间">
                    <Lock className="w-3.5 h-3.5" strokeWidth={2.4} />
                  </span>
                )}
              </div>
            </div>
            
            {/* Right: Actions & Current Turn */}
            <div className="flex w-full items-center justify-start gap-2 border-t border-border/60 pt-2 sm:w-auto sm:justify-end sm:gap-2 sm:border-t-0 sm:pt-0 shrink-0 flex-wrap">
              {/* User Battle Stats Display (Read-Only) */}
              {userStats && (
                <div className="hidden md:flex items-center gap-1.5 whitespace-nowrap bg-surface-subtle border border-border px-2.5 py-1 rounded-xl text-[13px] tabular-nums">
                  <span className="text-foreground/85 font-semibold">{userStats.totalGames}场</span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-brass font-bold">
                    胜率{userStats.totalGames > 0 ? Math.round((userStats.totalWins / userStats.totalGames) * 100) : 0}%
                  </span>
                </div>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setKillBoardOpen(true)}
                className="text-[13px] h-8 px-2.5 sm:px-3 rounded-xl"
              >
                <Trophy className="w-3.5 h-3.5 mr-1 text-brass" strokeWidth={2.2} /> 击杀榜
              </Button>

              <div className="text-[13px] text-muted-foreground whitespace-nowrap bg-surface-subtle px-2.5 py-1 rounded-xl border border-border">
                回合: <span className="font-bold text-jade">{gameState.currentTurn}</span>
              </div>
              
              {/* Theme Toggle Button */}
              <Button
                onClick={toggleTheme}
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-xl shrink-0"
                title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} /> : <Sun className="w-4 h-4 text-brass" strokeWidth={2} />}
              </Button>

              <Button
                size="sm"
                onClick={() => setSurrenderModalOpen(true)}
                disabled={isEliminated(playerName!)}
                variant="outline"
                className="border-brass/40 bg-brass-soft/60 hover:bg-brass-soft text-brass text-[13px] h-8 px-2.5 sm:px-3 rounded-xl shrink-0"
              >
                <Flag className="w-3.5 h-3.5 mr-1" strokeWidth={2.2} /> 认输
              </Button>

              <Button
                size="sm"
                onClick={handleLeaveRoom}
                variant="outline"
                className="text-muted-foreground hover:text-foreground text-[13px] h-8 px-2.5 sm:px-3 rounded-xl shrink-0"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" strokeWidth={2} /> 退出
              </Button>
            </div>
          </div>
        </header>

        {/* 30s Multiples Timeout Warning Toast Banner */}
        <AnimatePresence>
          {turnWarningMsg && (
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-brass text-brass-foreground font-bold text-[13px] sm:text-sm px-5 py-2.5 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-2"
            >
              <Clock className="w-4 h-4 shrink-0" strokeWidth={2.4} />
              <span>{turnWarningMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {guessNotification && (
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              role="status" aria-live="polite"
              className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-jade text-jade-foreground font-semibold text-[13px] sm:text-sm px-5 py-3 rounded-2xl shadow-2xl border border-white/20 max-w-[90vw] text-center"
            >
              {guessNotification}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Board Main Area */}
        <div className="game-board-shell flex-1 max-w-7xl mx-auto w-full p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Game Play Area (Left 3 columns) */}
          <div className="landscape-play-area lg:col-span-3 flex flex-col space-y-4 sm:space-y-5">
            
            {/* Status Warning Banner */}
            <div className={`landscape-status p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors duration-200 ${
              isMyTurn 
                ? 'bg-jade-soft/65 border-jade/45 shadow-sm' 
                : 'salon-panel'
            }`}>
              <div className="flex items-start sm:items-center gap-3.5">
                <div className={`w-3 h-3 rounded-full shrink-0 mt-1 sm:mt-0 ${isMyTurn ? 'bg-jade animate-pulse ring-4 ring-jade/20' : 'bg-muted-foreground/40'}`}></div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight">
                    {gameState.turnStatus === 'setup'
                      ? (gameState.setupPending?.includes(playerName || '') ? '请私密整理您的任意牌' : '其他玩家正在私密整理手牌…')
                      : isMyTurn ? '您的回合！' : `正在等待玩家 ${gameState.currentTurn}...`}
                  </h3>
                  <p className="text-[13px] text-muted-foreground mt-0.5 leading-relaxed">
                    {gameState.turnStatus === 'setup' && '只有您能看到自己的手牌位置，其他玩家不会看到整理过程。'}
                    {gameState.turnStatus === 'drawing' && '请从中间摸取一张黑牌或白牌开始你的回合。'}
                    {gameState.turnStatus === 'guessing' && '点击下方任意对手的一张暗牌，猜它上面的数字。'}
                    {gameState.turnStatus === 'guessing_again' && '刚才猜测正确！你可以继续点对手的牌进行猜测，或者跳过回合。'}
                    {gameState.turnStatus === 'ended' && `对局已结束，获胜者为 ${gameState.winner}！`}
                  </p>
                  {isMyTurn && turnSeconds >= 30 && (
                    <div className="text-[13px] font-bold text-brass mt-1.5 flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>您已思考超过 {Math.floor(turnSeconds / 30) * 30} 秒，请尽快做出选择！</span>
                    </div>
                  )}
                </div>
              </div>
              {isMyTurn && gameState.turnStatus === 'guessing_again' && (
                <Button onClick={passTurn} className="bg-brass hover:bg-brass/90 text-brass-foreground text-[13px] h-9 px-4 font-bold rounded-xl self-end sm:self-auto shrink-0">
                  结束并跳过回合
                </Button>
              )}
              {gameState.turnStatus === 'setup' && gameState.setupPending?.includes(playerName || '') &&
                (gameState.hands?.[playerName || ''] || []).filter((card: any) => card.value === -1)
                  .every((card: any) => gameState.setupArranged?.includes(`${playerName}:${card.id}`)) && (
                <Button onClick={confirmPrivateSetup} className="bg-jade hover:bg-jade/90 text-jade-foreground text-[13px] h-9 px-4 font-bold rounded-xl self-end sm:self-auto shrink-0">
                  确认手牌
                </Button>
              )}
            </div>

            {/* Opponents Area */}
            <div className="landscape-opponents space-y-3">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="font-display text-sm font-bold text-muted-foreground tracking-tight">对手的手牌</h2>
                <div className="landscape-draw-controls items-center gap-2">
                  <Button
                    onClick={() => drawCard('black')}
                    disabled={!isMyTurn || gameState.turnStatus !== 'drawing' || blackLeft === 0}
                    className="h-8 px-3 rounded-lg text-[13px] font-display font-bold tabular-nums bg-[#182028] hover:bg-[#232e39] text-[#f4f6f4] border border-[#3d4c5c] shadow-[0_2px_0_#070a0d] disabled:shadow-none"
                  >
                    黑{blackLeft}
                  </Button>
                  <Button
                    onClick={() => drawCard('white')}
                    disabled={!isMyTurn || gameState.turnStatus !== 'drawing' || whiteLeft === 0}
                    className="h-8 px-3 rounded-lg text-[13px] font-display font-bold tabular-nums bg-[#f7f8f4] hover:bg-white text-[#111820] border border-[#c6cdc3] shadow-[0_2px_0_#b2bab0] disabled:shadow-none"
                  >
                    白{whiteLeft}
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {opponents.map((opponent) => {
                  const oppHand = gameState.hands[opponent.username] || [];
                  const oppEliminated = isEliminated(opponent.username);
                  const isOppTurn = opponent.username === gameState.currentTurn && !oppEliminated;
                  
                  return (
                    <Card
                      key={opponent.username}
                      className={`salon-panel rounded-2xl overflow-hidden transition-[border-color,opacity] duration-200 ${
                        oppEliminated
                          ? 'opacity-55 grayscale'
                          : isOppTurn
                            ? 'border-jade/55'
                            : ''
                      }`}
                    >
                      <CardContent className="p-4 sm:p-5">
                        <div className="flex justify-between items-center mb-3.5 pb-2.5 border-b border-border/60">
                          <span className="font-bold text-sm flex items-center gap-2 text-foreground">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs ${
                              isOppTurn ? 'bg-jade-soft text-jade' : 'bg-surface-subtle text-muted-foreground'
                            }`}>
                              <User className="w-3.5 h-3.5" strokeWidth={2.2} />
                            </span>
                            <span>{opponent.username}</span>
                          </span>
                          {oppEliminated ? (
                            <span className="text-[12px] font-semibold px-2.5 py-0.5 bg-destructive/12 text-destructive border border-destructive/25 rounded-full">
                              已出局
                            </span>
                          ) : opponent.username === gameState.currentTurn ? (
                            <span className="text-[12px] font-semibold px-2.5 py-0.5 bg-jade-soft text-jade border border-jade/30 rounded-full">
                              思考中
                            </span>
                          ) : !players.some(p => p.username === opponent.username) ? (
                            <span className="text-[12px] font-semibold px-2.5 py-0.5 bg-brass-soft text-brass border border-brass/30 rounded-full">已退出</span>
                          ) : null}
                        </div>

                        {/* Cards Row */}
                        <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-0.5 pb-1">
                          {oppHand.map((card, idx) => {
                            const showGuessAction = isMyTurn && !oppEliminated && !card.isRevealed && 
                              (gameState.turnStatus === 'guessing' || gameState.turnStatus === 'guessing_again');
                              
                            return (
                              <div
                                key={card.id}
                                role="button"
                                tabIndex={showGuessAction ? 0 : -1}
                                aria-label={`${opponent.username} 的${idx + 1}号牌${card.isRevealed ? `，${getCardDisplayValue(card.value)}` : '，暗牌'}`}
                                onClick={() => {
                                  if (showGuessAction) {
                                    setGuessTarget({
                                      username: opponent.username,
                                      cardId: card.id,
                                      cardIndex: idx,
                                      color: card.color
                                    });
                                  }
                                }}
                                onKeyDown={(event) => {
                                  if (showGuessAction && (event.key === 'Enter' || event.key === ' ')) {
                                    event.preventDefault();
                                    setGuessTarget({ username: opponent.username, cardId: card.id, cardIndex: idx, color: card.color });
                                  }
                                }}
                                className={`davinci-tile relative w-14 h-20 sm:w-16 sm:h-24 rounded-xl flex flex-col items-center justify-center font-bold ${
                                  showGuessAction ? 'cursor-pointer' : 'cursor-default'
                                } ${
                                  card.isRevealed
                                    ? card.color === 'black'
                                      ? 'davinci-tile-black'
                                      : 'davinci-tile-white'
                                    : card.color === 'black'
                                      ? 'davinci-tile-hidden-black'
                                      : 'davinci-tile-hidden-white'
                                } ${showGuessAction ? 'davinci-tile-guessable' : ''}`}
                              >
                                {card.isRevealed ? (
                                  <>
                                    <span className={`text-2xl sm:text-3xl font-bold leading-none ${card.value === -1 ? 'text-amber-400' : ''}`}>
                                      {getCardDisplayValue(card.value)}
                                    </span>
                                    <span
                                      aria-hidden="true"
                                      className={`w-6 sm:w-7 h-1 rounded-full mt-2 ${
                                        card.value === -1
                                          ? 'davinci-tile-bar-joker'
                                          : card.color === 'black'
                                            ? 'davinci-tile-bar-black'
                                            : 'davinci-tile-bar-white'
                                      }`}
                                    />
                                  </>
                                ) : (
                                  <div className="flex flex-col items-center justify-center p-1 text-center">
                                    <HelpCircle
                                      className={`w-5 h-5 sm:w-6 sm:h-6 ${
                                        showGuessAction
                                          ? 'text-jade'
                                          : card.color === 'black'
                                            ? 'text-slate-400/75'
                                            : 'text-slate-500/75'
                                      }`}
                                      strokeWidth={2.2}
                                    />
                                    {showGuessAction && (
                                      <span className="text-[11px] text-jade font-bold mt-1 leading-none">
                                        猜测
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Draw Decks */}
            <div className="landscape-decks salon-panel rounded-2xl p-4 sm:p-5">
              <h3 className="font-display text-sm font-bold text-muted-foreground mb-3">摸牌面板</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Black Deck */}
                <div className="flex-1 bg-surface-subtle/80 border border-border rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold">黑色牌堆</span>
                    <span className="text-lg font-display font-bold text-foreground mt-0.5 block tabular-nums">剩余 {blackLeft} 张</span>
                  </div>
                  <Button
                    onClick={() => drawCard('black')}
                    disabled={!isMyTurn || gameState.turnStatus !== 'drawing' || blackLeft === 0}
                    className="bg-[#182028] hover:bg-[#232e39] text-white border border-[#3d4c5c] px-4 font-bold rounded-xl"
                  >
                    摸取
                  </Button>
                </div>

                {/* White Deck */}
                <div className="flex-1 bg-surface-subtle/80 border border-border rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="block text-muted-foreground text-xs font-semibold">白色牌堆</span>
                    <span className="text-lg font-display font-bold text-foreground mt-0.5 block tabular-nums">剩余 {whiteLeft} 张</span>
                  </div>
                  <Button
                    onClick={() => drawCard('white')}
                    disabled={!isMyTurn || gameState.turnStatus !== 'drawing' || whiteLeft === 0}
                    className="bg-[#f7f8f4] hover:bg-white text-[#111820] px-4 font-bold border border-[#c6cdc3] rounded-xl"
                  >
                    摸取
                  </Button>
                </div>
              </div>
            </div>

            {/* My Hand */}
            <div className={`landscape-my-hand p-4 sm:p-6 rounded-2xl border transition-colors duration-200 ${
              isEliminated(playerName!)
                ? 'bg-destructive/8 border-destructive/30'
                : 'salon-panel'
            }`}>
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-border/60">
                <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-jade-soft text-jade flex items-center justify-center">
                    <User className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                  <span>我的手牌</span>
                </h3>
                {isEliminated(playerName!) && (
                  <span className="text-destructive text-[12px] font-semibold bg-destructive/12 border border-destructive/25 px-3 py-0.5 rounded-full">
                    您已出局（手牌已被强制公开）
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3 sm:gap-3.5 pt-1.5 pb-2">
                {myHand.map((card) => {
                  const isNew = gameState.lastDrawnCard?.id === card.id;
                  
                  return (
                    <div
                      key={card.id}
                      className={`davinci-tile relative w-14 h-20 sm:w-16 sm:h-24 rounded-xl flex flex-col items-center justify-center font-bold ${
                        card.isRevealed ? 'davinci-tile-revealed-own' : ''
                      } ${
                        card.color === 'black'
                          ? 'davinci-tile-black'
                          : 'davinci-tile-white'
                      } ${isNew ? 'davinci-tile-new -translate-y-1' : ''}`}
                    >
                      {isNew && (
                        <span className="absolute -top-2.5 bg-jade text-jade-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight">
                          新摸
                        </span>
                      )}
                      
                      {card.value === -1 && !isNew && (
                        <span className="absolute -top-2.5 bg-brass text-brass-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight">
                          百搭
                        </span>
                      )}

                      <span className={`text-2xl sm:text-3xl font-bold leading-none ${card.value === -1 ? 'text-amber-400' : ''}`}>
                        {getCardDisplayValue(card.value)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-6 sm:w-7 h-1 rounded-full mt-2 ${
                          card.value === -1
                            ? 'davinci-tile-bar-joker'
                            : card.color === 'black'
                              ? 'davinci-tile-bar-black'
                              : 'davinci-tile-bar-white'
                        }`}
                      />
                      
                      {card.isRevealed ? (
                        <div className="absolute -bottom-2.5 bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm leading-tight">
                          公开
                        </div>
                      ) : card.value === -1 && (
                        <button
                          type="button"
                          onClick={() => setSelectedJokerCard(card)}
                          className="absolute -bottom-2.5 bg-brass hover:bg-brass/90 text-brass-foreground text-[10px] px-2 py-0.5 rounded-full font-bold shadow-sm flex items-center gap-0.5 active:scale-[0.96] transition-transform z-10 leading-tight"
                          title="点击微调此百搭牌在手牌中的插入位置"
                        >
                          <span>⇄ 位置</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Activity Logs & Chat Panel */}
          <div className="salon-panel rounded-2xl p-4 sm:p-5 flex flex-col h-[480px] lg:h-[calc(100dvh-10.5rem)] lg:sticky lg:top-[5.25rem] overflow-hidden">
            <h3 className="font-display text-sm font-bold text-foreground mb-3 pb-2.5 border-b border-border/70">
              动态与聊天
            </h3>

            {/* Logs & Messages Box */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto space-y-2.5 pr-1.5 mb-3.5 scrollbar-thin">
              {gameState.logs.map((log, index) => (
                <div key={`log-${index}`} className="text-[12.5px] leading-relaxed bg-surface-subtle/80 text-foreground/85 border-l-2 border-brass/75 px-2.5 py-2 rounded-r-lg tabular-nums">
                  {log}
                </div>
              ))}

              {(gameState.chat || []).map((chat, idx) => (
                <div key={`chat-${idx}`} className={`text-[13px] p-2.5 rounded-xl max-w-[88%] leading-relaxed ${
                  chat.username === playerName
                    ? 'bg-jade text-jade-foreground ml-auto shadow-sm'
                    : 'bg-surface-subtle border border-border/70 text-foreground'
                }`}>
                  <span className={`block text-[11px] mb-0.5 font-semibold ${
                    chat.username === playerName ? 'text-jade-foreground/80' : 'text-muted-foreground'
                  }`}>
                    {chat.username}
                  </span>
                  <p className="break-all">{chat.message}</p>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={sendChatMessage} className="flex gap-2 pt-2 border-t border-border/60">
              <Input
                type="text"
                placeholder="在此输入聊天..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="h-9 text-[13px] rounded-xl"
              />
              <Button type="submit" size="icon" className="bg-jade hover:bg-jade/90 text-jade-foreground rounded-xl h-9 w-9 shrink-0">
                <Send className="w-3.5 h-3.5" strokeWidth={2.2} />
              </Button>
            </form>
          </div>

        </div>

        {/* Modal Guessing Dialog & Kill Board */}
        <AnimatePresence>
          {killBoardOpen && (
            <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setKillBoardOpen(false)}>
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="salon-panel rounded-2xl p-6 max-w-md w-full shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/70">
                  <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2"><Trophy className="w-5 h-5 text-brass" />本局击杀榜</h3>
                  <button aria-label="关闭击杀榜" onClick={() => setKillBoardOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-subtle transition-colors text-xl leading-none">×</button>
                </div>
                <div className="space-y-2">
                  {Object.entries(gameState.killStats || Object.fromEntries(Array.from(new Set([...players.map(p => p.username), ...Object.keys(gameState.hands || {})])).map(name => [name, { correct: 0, wrong: 0 }]))).sort(([, a], [, b]) => b.correct - a.correct).map(([username, stat], index) => (
                    <div key={username} className="flex items-center justify-between rounded-xl bg-surface-subtle border border-border/60 px-3.5 py-2.5 text-sm tabular-nums">
                      <span className="font-bold text-foreground"><span className="text-muted-foreground mr-2.5 font-display">{index + 1}</span>{username}</span>
                      <span className="text-[13px]"><b className="text-jade">猜中 {stat.correct}</b><span className="text-muted-foreground/50 mx-2">·</span><b className="text-destructive">猜错 {stat.wrong}</b></span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          )}
          {guessTarget && (
            <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="salon-panel rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              >
                <h3 className="font-display text-lg font-bold text-foreground mb-2 flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-jade shrink-0"></span>
                  <span>猜测 {guessTarget.username} 的牌</span>
                </h3>
                {turnSeconds >= 30 && (
                  <div className="mb-3 p-2.5 bg-brass-soft border border-brass/40 rounded-xl text-[13px] font-semibold text-brass flex items-center justify-center gap-1.5 tabular-nums">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>⏰ 您已思考超过 {Math.floor(turnSeconds / 30) * 30} 秒，请尽快做出选择！</span>
                  </div>
                )}
                <p className="text-muted-foreground mb-4 text-[13px] leading-relaxed">
                  猜测其从左数第 <span className="text-jade font-bold tabular-nums">{guessTarget.cardIndex + 1}</span> 张 {guessTarget.color === 'black' ? '黑色' : '白色'} 牌的数值（数字 0-11 或任意百搭牌 [-]）：
                </p>
                
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mb-6">
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGuessValue(i.toString())}
                      className={`py-2.5 rounded-xl font-display font-bold tabular-nums border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-[0.96] text-base ${
                        guessValue === i.toString()
                          ? 'bg-jade text-jade-foreground border-jade shadow-md scale-[1.03]'
                          : 'bg-surface-subtle border-border text-foreground hover:border-jade/50 hover:bg-surface'
                      }`}
                    >
                      {i}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setGuessValue('-')}
                    className={`py-2.5 rounded-xl font-display font-bold border transition-[transform,background-color,border-color,color,box-shadow] duration-150 active:scale-[0.96] text-sm col-span-4 sm:col-span-3 ${
                      guessValue === '-'
                        ? 'bg-brass text-brass-foreground border-brass shadow-md scale-[1.02]'
                        : 'bg-brass-soft/80 border-brass/35 text-brass hover:bg-brass-soft'
                    }`}
                  >
                    - (任意百搭牌)
                  </button>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    onClick={() => {
                      setGuessTarget(null);
                      setGuessValue('');
                    }}
                    variant="outline"
                    className="flex-1 rounded-xl"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={submitGuess}
                    disabled={guessValue === ''}
                    className="flex-1 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                  >
                    确认猜测
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal: Surrender Confirmation */}
        <AnimatePresence>
          {surrenderModalOpen && (
            <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="salon-panel rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
              >
                <div className="flex items-center gap-2.5 text-brass">
                  <Flag className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                  <h3 className="font-display text-lg font-bold text-foreground">
                    确认认输？
                  </h3>
                </div>
                
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  选择认输后，您的所有手牌将被强制公开，本局游戏您将被判定出局，但您可以继续留在房间内观战。
                </p>

                <div className="flex gap-3 pt-1">
                  <Button
                    onClick={() => setSurrenderModalOpen(false)}
                    variant="outline"
                    className="flex-1 rounded-xl"
                  >
                    取消
                  </Button>
                  <Button
                    onClick={handleSurrender}
                    className="flex-1 bg-brass hover:bg-brass/90 text-brass-foreground font-bold rounded-xl"
                  >
                    确认认输
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal: Game Over Victory / Settlement Dialog */}
        <AnimatePresence>
          {isGameOver && !hasAcknowledgedGameOver && (
            <div className="game-over-overlay fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 14 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="game-over-dialog salon-panel border-brass/60 rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-2xl text-center space-y-4"
              >
                <div className="w-14 h-14 rounded-2xl bg-brass-soft border border-brass/40 text-brass flex items-center justify-center mx-auto">
                  <Trophy className="w-7 h-7" strokeWidth={2.2} />
                </div>
                
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    {gameState.winner === playerName ? '🎉 恭喜您获得最终胜利！' : '🎉 游戏对局已结束！'}
                  </h3>
                  <p className="text-muted-foreground text-[13px] sm:text-sm mt-1">
                    {gameState.winner === playerName 
                      ? '您成功击败或等候其他所有对手出局，独占鳌头！'
                      : `本局最终获胜玩家为：【${gameState.winner || '未知'}】`}
                  </p>
                </div>

                {/* All Players Final Hands Display */}
                <div className="bg-surface-subtle/80 p-3.5 sm:p-4 rounded-2xl border border-border text-[13px] text-left space-y-2.5">
                  <div className="font-bold text-foreground flex items-center justify-between border-b border-border/70 pb-2">
                    <span>📋 各玩家手牌明细 (已全量公开)</span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                    {Object.entries(gameState.hands).map(([uname, hand]) => {
                      const isWinnerPlayer = uname === gameState.winner;
                      return (
                        <div key={uname} className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-border/50 last:border-0">
                          <span className="font-bold text-foreground flex items-center gap-1.5">
                            <span>{uname}</span>
                            {isWinnerPlayer && (
                              <span className="text-brass font-bold text-[11px] bg-brass-soft px-2 py-0.5 rounded-md">
                                🏆 获胜
                              </span>
                            )}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {hand.map((card, idx) => (
                              <div
                                key={card.id || idx}
                                className={`davinci-tile w-7 h-9 rounded-md flex items-center justify-center font-bold text-xs ${
                                  card.color === 'black'
                                    ? 'davinci-tile-black'
                                    : 'davinci-tile-white'
                                } ${card.value === -1 ? '!text-amber-400' : ''}`}
                              >
                                {getCardDisplayValue(card.value)}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Final kill statistics */}
                <div className="bg-brass-soft/45 p-3.5 sm:p-4 rounded-2xl border border-brass/30 text-[13px] text-left space-y-2 tabular-nums">
                  <div className="font-bold text-brass border-b border-brass/25 pb-2">🏆 本局击杀次数</div>
                  <div className="space-y-1.5">
                    {Object.entries(gameState.killStats || Object.fromEntries(Object.keys(gameState.hands).map(name => [name, { correct: 0, wrong: 0 }]))).sort(([, a], [, b]) => b.correct - a.correct).map(([uname, stat], index) => (
                      <div key={uname} className="flex items-center justify-between py-0.5">
                        <span className="font-semibold text-foreground">{index + 1}. {uname}</span>
                        <span><b className="text-jade">猜中 {stat.correct}</b><span className="text-muted-foreground/50 mx-1.5">·</span><b className="text-destructive">猜错 {stat.wrong}</b></span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Log summary */}
                <div className="bg-surface-subtle/80 p-3 rounded-2xl border border-border text-[12px] text-left max-h-24 overflow-y-auto scrollbar-thin">
                  {gameState.logs.slice(-3).map((log, i) => (
                    <div key={i} className="text-muted-foreground py-0.5">• {log}</div>
                  ))}
                </div>

                <Button
                  onClick={() => {
                    setHasAcknowledgedGameOver(true);
                    fetchRoomAndPlayers();
                  }}
                  className="w-full h-11 bg-brass hover:bg-brass/90 text-brass-foreground font-bold text-sm sm:text-base rounded-xl shadow-sm"
                >
                  返回房间待命 (准备下一局)
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal: Joker Reposition Dialog */}
        <AnimatePresence>
          {selectedJokerCard && (
            <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="salon-panel border-brass/60 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
              >
                <div className="flex items-center gap-2.5 text-brass">
                  <Sparkles className="w-5 h-5 shrink-0" />
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {gameState?.turnStatus === 'setup' && selectedJokerCard
                      ? `${selectedJokerCard.color === 'black' ? '黑色' : '白色'}任意百搭牌【-】插牌位置设定`
                      : '任意百搭牌【-】插牌位置设定'}
                  </h3>
                </div>
                
                <p className="text-[13px] text-muted-foreground leading-relaxed">
                  按照《达芬奇密码》官方规则，抽到或持有的百搭牌可以插入到您手牌中的<strong className="text-brass font-bold">任意位置</strong>（以此混淆对手猜测）：
                </p>

                <div className="rounded-xl bg-surface-subtle/80 border border-border p-3.5">
                  <div className="text-[12px] font-semibold text-muted-foreground mb-2.5">您的当前手牌</div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                    {(gameState?.hands[playerName!] || []).map((card, index) => (
                      <div
                        key={card.id}
                        className={`davinci-tile flex-shrink-0 w-11 h-14 py-1.5 rounded-lg flex flex-col items-center justify-center text-sm font-bold ${
                          card.id === selectedJokerCard.id
                            ? 'bg-brass-soft border-2 border-brass text-brass'
                            : card.color === 'black'
                              ? 'davinci-tile-black'
                              : 'davinci-tile-white'
                        }`}
                      >
                        <span>{getCardDisplayValue(card.value)}</span>
                        <span className="text-[10px] opacity-65 tabular-nums">#{index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {Array.from({ length: (gameState?.hands[playerName!] || []).length }, (_, slotIdx) => (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => submitJokerReposition(selectedJokerCard.id, slotIdx)}
                      className="p-3 rounded-xl border border-brass/40 font-semibold text-xs flex flex-col items-center justify-center gap-0.5 bg-brass-soft/55 hover:bg-brass-soft active:scale-[0.97] transition-[background-color,transform] duration-150"
                    >
                      <span className="text-brass font-display font-bold text-sm tabular-nums">
                        第 {slotIdx + 1} 个位置
                      </span>
                      <span className="text-[12px] text-muted-foreground">
                        {slotIdx === 0 
                          ? '(最左侧)' 
                          : slotIdx === (gameState?.hands[playerName!] || []).length - 1 
                            ? '(最右侧)' 
                            : `(第 ${slotIdx} 与 ${slotIdx + 1} 张牌之间)`}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-1">
                  <Button
                    onClick={() => setSelectedJokerCard(null)}
                    variant="outline"
                    className="w-full rounded-xl text-[13px]"
                  >
                    取消
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Footer with Real-time Online Counter */}
        <Footer />
      </div>
    );
  }

  // LOBBY WAITING ROOM COMPONENT
  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      
      {/* Top Navigation */}
      <header className="bg-surface/85 backdrop-blur-md border-b border-border/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center justify-start gap-3">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <Button
                  onClick={handleLeaveRoom}
                  variant="outline"
                  aria-label="返回大厅并离开房间"
                  className="flex items-center gap-2 h-9 px-3 rounded-xl text-[13px]"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                  <span className="hidden sm:inline">返回大厅</span>
                </Button>
              
                <div className="w-px h-5 bg-border"></div>
              
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="font-display text-base sm:text-xl font-bold text-foreground truncate max-w-[140px] sm:max-w-none tracking-tight">
                    {room?.name}
                  </h1>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2.5 py-0.5 bg-surface-subtle text-muted-foreground text-[13px] rounded-lg font-display font-semibold tabular-nums border border-border">
                      #{roomId}
                    </span>
                    {room?.isPasswordProtected && (
                      <span className="text-brass p-0.5" title="加密房间">
                        <Lock className="w-3.5 h-3.5" strokeWidth={2.4} />
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 text-muted-foreground text-sm tabular-nums">
                <Users className="w-4 h-4" strokeWidth={2} />
                <span className="font-bold text-foreground">{players.length}/{room?.maxPlayers}</span>
              </div>
            </div>

            <div className="flex w-full items-center justify-start gap-2 border-t border-border/60 pt-2 sm:w-auto sm:justify-end sm:gap-2.5 sm:border-t-0 sm:pt-0 flex-wrap">
              {/* User Battle Stats Display (Read-Only) */}
              {userStats && (
                <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap bg-surface-subtle border border-border px-3 py-1 rounded-xl text-[13px] tabular-nums">
                  <span className="text-foreground/85 font-semibold">{userStats.totalGames} 场对局</span>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="text-brass font-bold">
                    胜率 {userStats.totalGames > 0 ? Math.round((userStats.totalWins / userStats.totalGames) * 100) : 0}%
                  </span>
                </div>
              )}

              {/* Theme Toggle Button */}
              <Button
                onClick={toggleTheme}
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl"
                title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              >
                {theme === 'light' ? <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} /> : <Sun className="w-4 h-4 text-brass" strokeWidth={2} />}
              </Button>

              <div className="flex items-center gap-2 shrink-0">
                {currentPlayer?.isHost && players.length >= 2 && (
                  <Button
                    onClick={handleStartGame}
                    className="bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-[13px] h-9 px-4 rounded-xl shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                    开赛
                  </Button>
                )}

                <Button
                  onClick={handleLeaveRoom}
                  variant="outline"
                  className="hidden sm:flex border-destructive/30 text-destructive hover:bg-destructive/10 text-[13px] h-9 px-3 rounded-xl"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1.5" strokeWidth={2} />
                  离开
                </Button>

              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Waiting Room Body */}
      <main className="flex-1 max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 w-full flex flex-col items-center justify-center">
        <Card className="salon-panel max-w-4xl w-full rounded-3xl overflow-hidden">
          <CardContent className="p-5 sm:p-8 lg:p-10">
            <div className="text-center mb-6 sm:mb-9">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2 tracking-tight">
                等待游戏开始
              </h2>
              <p className="text-muted-foreground text-sm">
                分享房间号，满 2 人后房主即可点击“开赛”
              </p>
            </div>

            {/* Last Game Result Banner */}
            {gameState?.winner && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="bg-brass-soft/55 border border-brass/35 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-brass/20 text-brass flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" strokeWidth={2.2} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-foreground">
                      上一局获胜者：<span className="text-brass font-display font-bold text-base">{gameState.winner}</span> 🏆
                    </div>
                    <p className="text-[13px] text-muted-foreground mt-0.5">所有玩家已返回房间，可开始下一局</p>
                  </div>
                </div>
                <span className="text-[12px] text-brass font-semibold bg-surface/80 px-3 py-1 rounded-full border border-brass/30 whitespace-nowrap shrink-0">
                  战绩已自动记录
                </span>
              </motion.div>
            )}

            {/* Player Slot Grid */}
            <div className="lobby-player-slots grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-6 sm:mb-8">
              {Array.from({ length: room?.maxPlayers || 4 }, (_, index) => {
                const player = players[index];
                const isEmpty = !player;
                
                return (
                  <div
                    key={index}
                    className={`relative p-4 sm:p-6 rounded-2xl border transition-[border-color,background-color] duration-200 text-center flex flex-col items-center justify-center min-h-[132px] sm:min-h-[152px] ${
                      isEmpty
                        ? 'bg-surface-subtle/50 border-border border-dashed text-muted-foreground'
                        : 'bg-surface-subtle/90 border-jade/35 text-foreground shadow-sm'
                    }`}
                  >
                    {player?.isHost && (
                      <span className="absolute top-3 right-3 bg-brass-soft text-brass p-1.5 rounded-lg border border-brass/30" title="房主">
                        <Crown className="w-3.5 h-3.5 fill-current" />
                      </span>
                    )}
                    
                    <div className={`w-14 h-14 rounded-2xl mb-3 flex items-center justify-center font-display font-bold text-lg ${
                      isEmpty 
                        ? 'bg-surface border border-border text-muted-foreground/60' 
                        : 'bg-jade text-jade-foreground shadow-sm'
                    }`}>
                      {isEmpty ? '?' : player.username.charAt(0).toUpperCase()}
                    </div>

                    <span className="font-bold text-sm truncate max-w-full block">
                      {isEmpty ? '等待加入...' : player.username}
                    </span>
                    
                    {!isEmpty && (
                      <span className="text-[12px] text-jade mt-1 font-semibold">
                        已就绪
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Waiting Room Dynamic Event Logs */}
            {gameState?.logs && gameState.logs.length > 0 && (
              <div className="bg-surface-subtle/75 border border-border rounded-2xl p-4 mb-5 max-w-xl mx-auto text-left">
                <div className="text-[13px] font-bold text-foreground mb-2 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-jade opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-jade"></span>
                  </span>
                  <span>📢 房间动态</span>
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto text-[13px] text-muted-foreground scrollbar-thin">
                  {gameState.logs.slice(-4).map((log, i) => (
                    <div key={i} className="py-1 border-b border-border/50 last:border-0">
                      • {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Waiting-room chat: available before the game starts as well as between rounds */}
            <div className="bg-surface-subtle/75 border border-border rounded-2xl p-4 max-w-xl mx-auto w-full text-left">
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-border/70">
                <div className="text-[13px] font-bold text-foreground flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-jade" />
                  <span>房间聊天</span>
                </div>
              </div>
              <div ref={chatContainerRef} className="h-36 overflow-y-auto space-y-2 pr-1 scrollbar-thin" aria-live="polite">
                {(gameState?.chat || []).length === 0 ? (
                  <p className="text-center text-[13px] text-muted-foreground py-10">还没有消息，先打个招呼吧</p>
                ) : (
                  (gameState?.chat || []).map((chat, idx) => (
                    <div key={`waiting-chat-${idx}`} className={`text-[13px] p-2.5 rounded-xl max-w-[88%] leading-relaxed ${
                      chat.username === playerName
                        ? 'bg-jade text-jade-foreground ml-auto shadow-sm'
                        : 'bg-surface text-foreground border border-border/80'
                    }`}>
                      <span className={`block text-[11px] mb-0.5 font-semibold ${chat.username === playerName ? 'text-jade-foreground/80' : 'text-muted-foreground'}`}>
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
                  placeholder="在此输入聊天..."
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  maxLength={500}
                  aria-label="房间聊天消息"
                  className="bg-surface h-9 text-[13px] rounded-xl"
                />
                <Button type="submit" size="icon" aria-label="发送消息" className="bg-jade hover:bg-jade/90 text-jade-foreground rounded-xl h-9 w-9 shrink-0">
                  <Send className="w-3.5 h-3.5" strokeWidth={2.2} />
                </Button>
              </form>
            </div>

          </CardContent>
        </Card>
      </main>

      {/* Modal: Joker Reposition Dialog */}
      <AnimatePresence>
        {selectedJokerCard && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="salon-panel border-brass/60 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2.5 text-brass">
                <Sparkles className="w-5 h-5 shrink-0" />
                <h3 className="font-display text-lg font-bold text-foreground">
                    {gameState?.turnStatus === 'setup' && selectedJokerCard
                      ? `${selectedJokerCard.color === 'black' ? '黑色' : '白色'}任意百搭牌【-】插牌位置设定`
                      : '任意百搭牌【-】插牌位置设定'}
                </h3>
              </div>
              
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                按照《达芬奇密码》官方规则，抽到或持有的百搭牌可以插入到您手牌中的<strong className="text-brass font-bold">任意位置</strong>（以此混淆对手猜测）：
              </p>

              <div className="rounded-xl bg-surface-subtle/80 border border-border p-3.5">
                <div className="text-[12px] font-semibold text-muted-foreground mb-2.5">您的当前手牌</div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                  {(gameState?.hands[playerName!] || []).map((card, index) => (
                    <div
                      key={card.id}
                      className={`davinci-tile flex-shrink-0 w-11 h-15 py-1.5 rounded-lg flex flex-col items-center justify-center text-sm font-bold ${
                        card.id === selectedJokerCard.id
                          ? 'bg-brass-soft border-2 border-brass text-brass'
                          : card.color === 'black'
                            ? 'davinci-tile-black'
                            : 'davinci-tile-white'
                      }`}
                    >
                      <span>{getCardDisplayValue(card.value)}</span>
                      <span className="text-[10px] opacity-65 tabular-nums">#{index + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {Array.from({ length: (gameState?.hands[playerName!] || []).length }, (_, slotIdx) => (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => submitJokerReposition(selectedJokerCard.id, slotIdx)}
                    className="p-3 rounded-xl border border-brass/40 font-semibold text-xs flex flex-col items-center justify-center gap-0.5 bg-brass-soft/55 hover:bg-brass-soft active:scale-[0.97] transition-[background-color,transform] duration-150"
                  >
                    <span className="text-brass font-display font-bold text-sm tabular-nums">
                      第 {slotIdx + 1} 个位置
                    </span>
                    <span className="text-[12px] text-muted-foreground">
                      {slotIdx === 0 
                        ? '(最左侧)' 
                        : slotIdx === (gameState?.hands[playerName!] || []).length - 1 
                          ? '(最右侧)' 
                          : `(第 ${slotIdx} 与 ${slotIdx + 1} 张牌之间)`}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-1">
                <Button
                  onClick={() => setSelectedJokerCard(null)}
                  variant="outline"
                  className="w-full rounded-xl text-[13px]"
                >
                  取消
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Footer with Real-time Online Counter */}
      <Footer />
    </div>
  );
}
