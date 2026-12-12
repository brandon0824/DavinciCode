'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Users,
  ArrowRight,
  Lock,
  Key,
  Sun,
  Moon,
  ShieldCheck,
  LogOut,
  User,
  Trophy,
  LogIn,
  UserPlus,
  Crown,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { validateUsername, validateRoomName } from '@/lib/utils';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';

interface Room {
  id: string;
  name: string;
  hostUsername?: string;
  isPasswordProtected?: boolean;
  status: string;
  maxPlayers: number;
  createdAt: Date;
}

interface UserSession {
  id?: string | number;
  username: string;
  role?: 'player' | 'admin';
  totalGames: number;
  totalWins: number;
  totalLosses: number;
  mustChangePassword?: boolean;
}

export default function HomePage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [lobbyActionTab, setLobbyActionTab] = useState<'create' | 'join'>('create');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (!changePasswordOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = document.getElementById('change-password-dialog');
      if (!dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('input,button')).filter(
        (element) => !element.hasAttribute('disabled')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [changePasswordOpen]);

  const [name, setName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [useRoomPassword, setUseRoomPassword] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [customRoomId, setCustomRoomId] = useState('');
  const [useCustomRoomId, setUseCustomRoomId] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);

  const refreshUserData = async (uname: string) => {
    if (!uname) return;
    try {
      const response = await fetch(`/api/auth/user?username=${encodeURIComponent(uname)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          const freshSession: UserSession = {
            id: data.user.id,
            username: data.user.username,
            totalGames: data.user.totalGames || 0,
            totalWins: data.user.totalWins || 0,
            totalLosses: data.user.totalLosses || 0,
          };
          setCurrentUser(freshSession);
          sessionStorage.setItem('davinci_user', JSON.stringify(freshSession));
        }
      }
    } catch (err) {
      console.error('从数据库实时同步用户战绩失败:', err);
    }
  };

  useEffect(() => {
    try {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        const parsed: UserSession = JSON.parse(savedUserStr);
        if (parsed && parsed.username) {
          setCurrentUser(parsed);
          setName(parsed.username);
          if (parsed.role === 'admin' || parsed.username === 'admin') {
            router.replace('/admin');
            return;
          }
          refreshUserData(parsed.username);
        }
      }
    } catch (e) {
      console.error('读取用户缓存失败:', e);
    }

    const handleFocus = () => {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        try {
          const parsed: UserSession = JSON.parse(savedUserStr);
          if (parsed && parsed.username) {
            refreshUserData(parsed.username);
          }
        } catch (e) {}
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const [selectedRoomForPassword, setSelectedRoomForPassword] = useState<Room | null>(null);
  const [modalPasswordInput, setModalPasswordInput] = useState('');

  useEffect(() => {
    if (!selectedRoomForPassword) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedRoomForPassword(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRoomForPassword]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUsername.trim() || !authPassword.trim()) {
      setError('用户名和密码不能为空');
      return;
    }
    if (authPassword.trim().length < 7) {
      setError('密码长度至少需要7个字符');
      return;
    }

    setIsAuthSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const endpoint = authTab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authUsername.trim(),
          password: authPassword.trim(),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const userSession: UserSession = {
          id: data.user.id,
          username: data.user.username,
          role: data.user.role === 'admin' || data.user.username === 'admin' ? 'admin' : 'player',
          totalGames: data.user.totalGames || 0,
          totalWins: data.user.totalWins || 0,
          totalLosses: data.user.totalLosses || 0,
          mustChangePassword: Boolean(data.user.mustChangePassword),
        };
        setCurrentUser(userSession);
        setName(userSession.username);
        sessionStorage.setItem('davinci_user', JSON.stringify(userSession));
        if (userSession.role === 'admin') {
          router.replace('/admin');
          return;
        }
        setSuccess(
          authTab === 'login'
            ? `欢迎回来，${userSession.username}！`
            : `注册成功！欢迎加入，${userSession.username}！`
        );
        setAuthPassword('');
        if (data.user.mustChangePassword) setChangePasswordOpen(true);
      } else {
        setError(data.error || '认证失败');
      }
    } catch (err) {
      console.error('认证错误:', err);
      setError('网络通信错误，请稍后重试');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const submitPasswordChange = async () => {
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '修改密码失败');
      sessionStorage.removeItem('davinci_user');
      setCurrentUser(null);
      setName('');
      setAuthTab('login');
      setAuthUsername('');
      setAuthPassword('');
      setChangePasswordOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('密码已更新，请使用新密码重新登录');
    } catch (err) {
      setError(err instanceof Error ? err.message : '修改密码失败');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    sessionStorage.removeItem('davinci_user');
    setCurrentUser(null);
    setName('');
    setSuccess('已成功退出登录');
  };

  const fetchAvailableRooms = async (isSilent = false) => {
    if (!isSilent && availableRooms.length === 0) {
      setIsLoadingRooms(true);
    }
    try {
      const response = await fetch('/api/rooms');
      if (response.ok) {
        const data = await response.json();
        setAvailableRooms(data.rooms || []);
      }

      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        try {
          const parsed = JSON.parse(savedUserStr);
          if (parsed?.username) {
            refreshUserData(parsed.username);
          }
        } catch (e) {}
      }
    } catch (err) {
      console.error('获取房间列表失败:', err);
    } finally {
      if (!isSilent) {
        setIsLoadingRooms(false);
      }
    }
  };

  useEffect(() => {
    fetchAvailableRooms(false);
    let source: EventSource | undefined;
    let reconnect: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      if (document.hidden || source) return;
      source = new EventSource('/api/rooms/events');
      source.addEventListener('rooms', (event) => {
        const data = JSON.parse((event as MessageEvent).data);
        setAvailableRooms(data.rooms || []);
        setIsLoadingRooms(false);
      });
      source.onerror = () => {
        source?.close();
        source = undefined;
        if (!document.hidden) reconnect = setTimeout(connect, 2000);
      };
    };
    const disconnect = () => {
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
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const handleCreateRoom = async () => {
    if (!currentUser || !currentUser.username) {
      setError('请先在上方注册或登录账号，登录后方可创建房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError('管理员账号 (admin) 专用于全服数据管理，无建房与切局对战权限！');
      return;
    }

    if (!validateUsername(name)) {
      setError('用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）');
      return;
    }
    if (!validateRoomName(roomName)) {
      setError('房间名格式不正确（1-50个字符）');
      return;
    }

    if (useRoomPassword && !roomPassword.trim()) {
      setError('请输入房间密码或取消勾选密码设定');
      return;
    }

    if (useCustomRoomId && customRoomId.trim()) {
      if (customRoomId.length < 4 || customRoomId.length > 10) {
        setError('自定义房间号长度应为4-10个字符');
        return;
      }
      if (!/^[a-zA-Z0-9]+$/.test(customRoomId)) {
        setError('自定义房间号只能包含字母和数字');
        return;
      }
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: roomName,
          username: currentUser.username,
          password: useRoomPassword ? roomPassword.trim() : undefined,
          customRoomId: useCustomRoomId ? customRoomId.trim() : undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`房间创建成功！房间号: ${data.roomId}`);
        setRoomId(data.roomId);
        fetchAvailableRooms();
        setTimeout(() => {
          router.push(`/room/${data.roomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 700);
      } else {
        setError(data.error || '创建房间失败');
      }
    } catch (err) {
      console.error('创建房间错误:', err);
      setError('网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async (directPassword?: string) => {
    if (!currentUser || !currentUser.username) {
      setError('请先在上方注册或登录账号，登录后方可加入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError('管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！');
      return;
    }

    if (!validateUsername(name)) {
      setError('用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）');
      return;
    }
    if (!roomId.trim() || roomId.trim().length < 4) {
      setError('房间号格式不正确（至少需要4个字符）');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/rooms/${roomId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: currentUser.username,
          password: directPassword || joinPassword || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('加入房间成功！');
        setTimeout(() => {
          router.push(`/room/${roomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(data.error || '加入房间失败，请检查房间号与密码');
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError('网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinAvailableRoomClick = (roomItem: Room) => {
    if (!currentUser || !currentUser.username) {
      setError('请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError('管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！');
      return;
    }

    const isHost = roomItem.hostUsername === currentUser.username;

    if (roomItem.isPasswordProtected && !isHost) {
      setSelectedRoomForPassword(roomItem);
      setModalPasswordInput('');
    } else {
      executeJoinRoom(roomItem.id);
    }
  };

  const handleModalPasswordSubmit = async () => {
    if (!currentUser || !currentUser.username) {
      setError('请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (!selectedRoomForPassword) return;
    if (!modalPasswordInput.trim()) {
      setError('请输入房间密码');
      return;
    }

    await executeJoinRoom(selectedRoomForPassword.id, modalPasswordInput.trim());
    setSelectedRoomForPassword(null);
  };

  const executeJoinRoom = async (targetRoomId: string, pass?: string) => {
    if (!currentUser || !currentUser.username) {
      setError('请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError('管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/rooms/${targetRoomId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: currentUser.username,
          password: pass || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('加入房间成功！');
        setTimeout(() => {
          router.push(`/room/${targetRoomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(data.error || '加入房间失败');
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError('网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const winRate =
    currentUser && currentUser.totalGames > 0
      ? Math.round((currentUser.totalWins / currentUser.totalGames) * 100)
      : 0;

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Compact Single-Row Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-foreground truncate">
              达芬奇密码{' '}
              <span className="hidden sm:inline font-medium text-muted-foreground text-base">
                Da Vinci Code
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {currentUser && (
              <>
                {/* Desktop inline player stats */}
                <div className="hidden md:flex items-center gap-2.5 bg-surface-subtle/85 border border-border px-3 py-1.5 rounded-xl mr-1">
                  <span className="w-6 h-6 rounded-md bg-jade-soft text-jade flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" strokeWidth={2.3} />
                  </span>
                  <span className="text-[13px] font-bold text-foreground max-w-[120px] truncate">
                    {currentUser.username}
                  </span>
                  <span className="text-border">|</span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">
                    {currentUser.totalGames}场 ·{' '}
                    <strong className="text-brass font-semibold">胜率 {winRate}%</strong>
                  </span>
                </div>

                {currentUser.username === 'admin' && (
                  <Button
                    onClick={() => router.push('/admin')}
                    size="sm"
                    className="h-9 px-2.5 sm:px-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[13px] font-bold rounded-xl"
                    title="进入管理员全服控制台"
                  >
                    <Crown className="w-4 h-4 sm:mr-1.5 fill-current" />
                    <span className="hidden sm:inline">管理后台</span>
                  </Button>
                )}

                <Button
                  onClick={() => router.push('/stats')}
                  variant="outline"
                  size="sm"
                  className="h-9 px-2.5 sm:px-3 text-[13px] font-semibold rounded-xl"
                  title="查看战绩明细与胜率排行榜"
                >
                  <Trophy className="w-4 h-4 sm:mr-1.5 text-brass" />
                  <span className="hidden sm:inline">战绩榜</span>
                </Button>

                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-xl"
                  title="退出登录"
                  aria-label="退出登录"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            )}

            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl shrink-0"
              title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
              ) : (
                <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-9 space-y-5 sm:space-y-7">
        {/* Compact Tabletop Masthead with Authentic Ordered Tile Sequence */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 sm:pb-5 border-b border-border/70">
          <div className="space-y-1.5 max-w-xl">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.12]">
              黑白数字密码对决
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              手牌由左至右严格升序排列，同号黑牌居白牌左侧，推理并揭开所有对手的暗牌。
            </p>
          </div>

          {/* Signature physical tile sequence illustrating real Da Vinci Code ordering */}
          <div
            aria-hidden="true"
            className="flex items-end gap-2 sm:gap-2.5 self-start md:self-center py-1"
          >
            <GameTile color="black" value={2} isOwn size="sm" />
            <GameTile color="white" value={2} isOwn size="sm" />
            <GameTile color="black" value={-1} isOwn size="sm" />
            <GameTile color="white" value={7} isOwn size="sm" />
            <GameTile color="black" value={11} revealed={false} size="sm" />
          </div>
        </section>

        {/* Mobile-only Compact Player Identity Bar when logged in */}
        {currentUser && (
          <div className="md:hidden flex items-center justify-between gap-3 px-4 py-3 rounded-2xl salon-panel">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-jade-soft text-jade flex items-center justify-center font-display font-bold text-sm shrink-0">
                {currentUser.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground truncate">
                  {currentUser.username}
                </div>
                <div className="text-[13px] text-muted-foreground tabular-nums">
                  {currentUser.totalGames} 场对局 ·{' '}
                  <span className="text-brass font-semibold">胜率 {winRate}%</span>
                </div>
              </div>
            </div>
            <Button
              onClick={() => router.push('/stats')}
              variant="outline"
              size="sm"
              className="rounded-xl h-9 px-3 text-[13px] shrink-0"
            >
              <Trophy className="w-3.5 h-3.5 mr-1 text-brass" />
              战绩
            </Button>
          </div>
        )}

        {/* Primary Two-Column Salon Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          {/* Left Column: Auth OR Unified Create/Join Room Console */}
          <div className="lg:col-span-7">
            {!currentUser ? (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-7 pb-5 border-b border-border/60">
                  <div className="space-y-1">
                    <CardTitle className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                      {authTab === 'login' ? '玩家登录' : '创建玩家账号'}
                    </CardTitle>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {authTab === 'login'
                        ? '登录后自动同步对局记录与全服胜率排行'
                        : '注册专属玩家昵称，密码将加密保存'}
                    </p>
                  </div>

                  {/* Segmented Auth Control */}
                  <div className="grid grid-cols-2 bg-surface-subtle p-1 rounded-xl mt-4 border border-border/70">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setError('');
                        setSuccess('');
                      }}
                      className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
                        authTab === 'login'
                          ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <LogIn className="w-4 h-4" />
                      <span>登录账号</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('register');
                        setError('');
                        setSuccess('');
                      }}
                      className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
                        authTab === 'register'
                          ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>注册账号</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        用户名
                      </label>
                      <Input
                        type="text"
                        placeholder="1-20个字符（中文、英文、数字、下划线）"
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        autoComplete="username"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        密码
                      </label>
                      <div className="relative">
                        <Input
                          type={showAuthPassword ? 'text' : 'password'}
                          placeholder="至少7个字符"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthPassword(!showAuthPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-2 flex items-center justify-center rounded-lg"
                          title={showAuthPassword ? '隐藏密码' : '显示密码'}
                          tabIndex={-1}
                        >
                          {showAuthPassword ? (
                            <EyeOff className="w-4 h-4" strokeWidth={2} />
                          ) : (
                            <Eye className="w-4 h-4" strokeWidth={2} />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isAuthSubmitting || !authUsername.trim() || !authPassword.trim()}
                      className="w-full h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm shadow-sm mt-2"
                    >
                      {isAuthSubmitting
                        ? authTab === 'login'
                          ? '登录中...'
                          : '注册中...'
                        : authTab === 'login'
                          ? '立即登录'
                          : '创建并登录账号'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              /* Unified Action Console with Segmented Create / Join Toggle */
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-7 pb-5 border-b border-border/60">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                        {lobbyActionTab === 'create' ? '创建对局房间' : '输入房间号加入'}
                      </CardTitle>
                      <p className="text-muted-foreground text-sm">
                        {lobbyActionTab === 'create'
                          ? '支持 2 至 4 人同桌竞技，可设置密码保护'
                          : '输入好友分享的房间号即可直接入座'}
                      </p>
                    </div>
                  </div>

                  {/* Segmented Mode Selector */}
                  <div className="grid grid-cols-2 bg-surface-subtle p-1 rounded-xl mt-4 border border-border/70">
                    <button
                      type="button"
                      onClick={() => setLobbyActionTab('create')}
                      className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
                        lobbyActionTab === 'create'
                          ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Plus className="w-4 h-4 text-jade" strokeWidth={2.4} />
                      <span>创建房间</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLobbyActionTab('join')}
                      className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
                        lobbyActionTab === 'join'
                          ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4 text-brass" strokeWidth={2.4} />
                      <span>加入房间</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  {lobbyActionTab === 'create' ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          房间名称
                        </label>
                        <Input
                          type="text"
                          placeholder="给牌桌起个名字，例如：午夜推理局"
                          value={roomName}
                          onChange={(e) => setRoomName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && roomName.trim() && !isLoading) {
                              handleCreateRoom();
                            }
                          }}
                        />
                      </div>

                      <div className="space-y-3 pt-2 border-t border-border/60">
                        <label className="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer select-none py-0.5">
                          <input
                            type="checkbox"
                            id="useRoomPassword"
                            checked={useRoomPassword}
                            onChange={(e) => setUseRoomPassword(e.target.checked)}
                            className="w-4 h-4 accent-amber-600 dark:accent-amber-400 rounded cursor-pointer"
                          />
                          <Lock className="w-3.5 h-3.5 text-brass" strokeWidth={2.2} />
                          <span>设置房间密码（防陌生人打扰）</span>
                        </label>

                        <AnimatePresence initial={false}>
                          {useRoomPassword && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="pb-1 pl-6">
                                <Input
                                  type="password"
                                  placeholder="输入进入密码"
                                  value={roomPassword}
                                  onChange={(e) => setRoomPassword(e.target.value)}
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <label className="flex items-center gap-2.5 text-sm font-medium text-foreground cursor-pointer select-none py-0.5">
                          <input
                            type="checkbox"
                            id="useCustomRoomId"
                            checked={useCustomRoomId}
                            onChange={(e) => setUseCustomRoomId(e.target.checked)}
                            className="w-4 h-4 accent-teal-700 dark:accent-teal-400 rounded cursor-pointer"
                          />
                          <span>自定义房间号（4-10位字母数字）</span>
                        </label>

                        <AnimatePresence initial={false}>
                          {useCustomRoomId && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="pb-1 pl-6">
                                <Input
                                  type="text"
                                  placeholder="例如：8888 或 CODE01"
                                  value={customRoomId}
                                  onChange={(e) => setCustomRoomId(e.target.value)}
                                  className="tabular-nums font-display tracking-wider"
                                  maxLength={10}
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <Button
                        onClick={handleCreateRoom}
                        disabled={isLoading || !name.trim() || !roomName.trim()}
                        className="w-full h-12 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm shadow-sm"
                      >
                        {isLoading ? '创建中...' : '创建并进入牌桌'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            房间号
                          </label>
                          <Input
                            type="text"
                            placeholder="输入至少4位房间号"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            className="font-display tracking-wider tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            密码（如有）
                          </label>
                          <Input
                            type="password"
                            placeholder="公开房间可留空"
                            value={joinPassword}
                            onChange={(e) => setJoinPassword(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && roomId.trim() && !isLoading) {
                                handleJoinRoom();
                              }
                            }}
                          />
                        </div>
                      </div>

                      <Button
                        onClick={() => handleJoinRoom()}
                        disabled={isLoading || !name.trim() || !roomId.trim()}
                        className="w-full h-12 bg-foreground hover:bg-foreground/90 text-background font-bold rounded-xl text-sm shadow-sm"
                      >
                        {isLoading ? '加入中...' : '立即加入牌桌'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Live Room Directory OR Visual Rule Guide when logged out */}
          <div className="lg:col-span-5">
            {!currentUser ? (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-6 pb-4 border-b border-border/60">
                  <CardTitle className="font-display text-lg font-bold tracking-tight text-foreground">
                    核心推理规则
                  </CardTitle>
                  <p className="text-muted-foreground text-sm">
                    三分钟上手经典桌游《达芬奇密码》
                  </p>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-4 text-sm">
                  <div className="space-y-2 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">严格升序 · 同号黑在白左</div>
                    <p className="text-muted-foreground leading-relaxed">
                      26 张牌包含黑白各 0-11 及 2 张百搭牌（-）。手牌从左到右按数字从小到大排列，数字相同时黑牌永远排在白牌左侧。
                    </p>
                  </div>

                  <div className="space-y-2 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">摸牌推理 · 连猜或收手</div>
                    <p className="text-muted-foreground leading-relaxed">
                      每回合先从黑白牌堆任选摸一张牌，再指认对手的一张暗牌猜测数字。猜中可选择继续追击或结束回合；猜错须公开本轮刚摸的牌。
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="font-bold text-foreground">百搭暗牌 · 自由迷阵</div>
                    <p className="text-muted-foreground leading-relaxed">
                      抽到金色百搭牌（-）时可自由插入手牌任意缝隙，打破常规升序判断，扰乱对手推理。最后保留暗牌者获胜。
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-6 pb-4 border-b border-border/60">
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                        大厅牌桌
                      </CardTitle>
                      <p className="text-muted-foreground text-sm">
                        当前等待中、可直接入座的房间
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-jade tabular-nums">
                      {availableRooms.length} 桌
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6">
                  {isLoadingRooms ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-jade border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">同步活跃房间中...</p>
                    </div>
                  ) : availableRooms.length > 0 ? (
                    <div className="divide-y divide-border/70 max-h-[420px] overflow-y-auto scrollbar-thin -mx-1 px-1">
                      {availableRooms.map((roomItem) => (
                        <div
                          key={roomItem.id}
                          className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-foreground text-sm truncate">
                                {roomItem.name}
                              </h4>
                              {roomItem.isPasswordProtected && (
                                <span className="text-brass shrink-0" title="加密房间">
                                  <Lock className="w-3.5 h-3.5" strokeWidth={2.3} />
                                </span>
                              )}
                            </div>
                            <p className="text-[13px] text-muted-foreground mt-0.5 font-display tabular-nums">
                              #{roomItem.id}
                              {roomItem.hostUsername ? ` · 房主 ${roomItem.hostUsername}` : ''}
                            </p>
                          </div>

                          <Button
                            onClick={() => handleJoinAvailableRoomClick(roomItem)}
                            size="sm"
                            className="bg-jade hover:bg-jade/90 text-jade-foreground font-semibold rounded-xl px-4 h-9 shrink-0 flex items-center gap-1"
                          >
                            {roomItem.isPasswordProtected ? (
                              <Key className="w-3.5 h-3.5" strokeWidth={2} />
                            ) : null}
                            <span>入座</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 px-4">
                      <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border/70 flex items-center justify-center mx-auto mb-3.5 text-muted-foreground">
                        <Users className="w-5 h-5" strokeWidth={1.8} />
                      </div>
                      <p className="text-foreground font-semibold mb-1 text-sm">暂无等待中的牌桌</p>
                      <p className="text-[13px] text-muted-foreground">
                        在左侧创建一个新房间，邀请朋友开始对决吧
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Modal: Temporary Password Change */}
      <AnimatePresence>
        {changePasswordOpen && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            role="presentation"
          >
            <motion.div
              id="change-password-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="change-password-title"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl salon-panel p-6 pb-safe space-y-4 shadow-2xl"
            >
              <h3
                id="change-password-title"
                className="font-display text-lg font-bold text-foreground"
              >
                请先修改临时密码
              </h3>
              <Input
                type="password"
                placeholder="当前临时密码"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoFocus
              />
              <Input
                type="password"
                placeholder="新密码（至少 7 个字符）"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button
                className="w-full h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                onClick={submitPasswordChange}
                disabled={!currentPassword || newPassword.length < 7}
              >
                保存新密码
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Password Verification for Protected Rooms */}
      <AnimatePresence>
        {selectedRoomForPassword && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4"
            role="presentation"
            onClick={() => setSelectedRoomForPassword(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="room-password-title"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="salon-panel rounded-t-3xl sm:rounded-2xl p-6 pb-safe sm:max-w-sm w-full shadow-2xl space-y-4"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-1" />
              <div className="flex items-center gap-2.5 text-brass">
                <ShieldCheck className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <h3
                  id="room-password-title"
                  className="font-display text-lg font-bold text-foreground"
                >
                  该房间需要密码进入
                </h3>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                正在加入 <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span>（
                <span className="tabular-nums">#{selectedRoomForPassword.id}</span>），请输入房主设置的密码：
              </p>

              <Input
                type="password"
                placeholder="输入房间密码"
                value={modalPasswordInput}
                onChange={(e) => setModalPasswordInput(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleModalPasswordSubmit();
                  }
                }}
              />

              <div className="flex gap-3 pt-1">
                <Button
                  onClick={() => setSelectedRoomForPassword(null)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  取消
                </Button>
                <Button
                  onClick={handleModalPasswordSubmit}
                  className="flex-1 h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                >
                  验证入座
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            role="alert"
            aria-live="assertive"
            className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 bg-destructive text-destructive-foreground px-4 py-3 rounded-xl shadow-2xl z-50 sm:max-w-sm flex items-center gap-2.5 border border-white/15"
          >
            <div className="w-2 h-2 rounded-full bg-white shrink-0" />
            <span className="text-sm font-semibold">{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Success Alert */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 bg-jade text-jade-foreground px-4 py-3 rounded-xl shadow-2xl z-50 sm:max-w-sm flex items-center gap-2.5 border border-white/15"
          >
            <div className="w-2 h-2 rounded-full bg-white shrink-0" />
            <span className="text-sm font-semibold">{success}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
