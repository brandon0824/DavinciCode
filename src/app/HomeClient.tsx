'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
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
  Volume2,
  VolumeX,
  ChevronRight,
  Layers,
  Crosshair,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { validateUsername, validateRoomName } from '@/lib/utils';
import { useTheme } from '@/lib/useTheme';
import { isSoundMuted, toggleSoundMuted, playTileTap } from '@/lib/soundEffects';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { InteractiveTileShowcase } from '@/components/InteractiveTileShowcase';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { CORE_FAQ_ITEMS } from '@/lib/seo';
import { CORE_FAQ_ITEMS_EN, translateServerError, useLanguage } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';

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
  const { lang, isEn } = useLanguage();
  const guidePrefix = isEn ? '' : '/zh';
  const faqItems = isEn ? CORE_FAQ_ITEMS_EN : CORE_FAQ_ITEMS;
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    setSoundMuted(isSoundMuted());
  }, []);

  const handleToggleSound = () => {
    const nextMuted = toggleSoundMuted();
    setSoundMuted(nextMuted);
    if (!nextMuted) {
      playTileTap();
    }
  };

  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [lobbyActionTab, setLobbyActionTab] = useState<'create' | 'join'>('create');
  const [mobileLobbySection, setMobileLobbySection] = useState<'action' | 'rooms'>('action');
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
      setError(isEn ? 'Username and password are required.' : '用户名和密码不能为空');
      return;
    }
    if (authPassword.trim().length < 7) {
      setError(isEn ? 'Password must be at least 7 characters.' : '密码长度至少需要7个字符');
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
        if (authTab === 'register') {
          trackEvent('auth_register');
        } else {
          trackEvent('auth_login', { role: userSession.role || 'player' });
        }
        if (userSession.role === 'admin') {
          router.replace('/admin');
          return;
        }
        setSuccess(
          isEn
            ? authTab === 'login'
              ? `Welcome back, ${userSession.username}!`
              : `Account created! Welcome, ${userSession.username}!`
            : authTab === 'login'
              ? `欢迎回来，${userSession.username}！`
              : `注册成功！欢迎加入，${userSession.username}！`
        );
        setAuthPassword('');
        if (data.user.mustChangePassword) setChangePasswordOpen(true);
      } else {
        setError(translateServerError(data.error || (isEn ? 'Authentication failed.' : '认证失败'), lang));
      }
    } catch (err) {
      console.error('认证错误:', err);
      setError(isEn ? 'Network error. Please try again.' : '网络通信错误，请稍后重试');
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
      setSuccess(isEn ? 'Password updated. Please sign in with your new password.' : '密码已更新，请使用新密码重新登录');
    } catch (err) {
      setError(
        translateServerError(
          err instanceof Error ? err.message : '修改密码失败',
          lang
        )
      );
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    sessionStorage.removeItem('davinci_user');
    setCurrentUser(null);
    setName('');
    setSuccess(isEn ? 'Signed out successfully.' : '已成功退出登录');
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
      setError(isEn ? 'Please sign in or register first to create a room.' : '请先在上方注册或登录账号，登录后方可创建房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        isEn
          ? 'The admin account is reserved for server management and cannot create or join games.'
          : '管理员账号 (admin) 专用于全服数据管理，无建房与切局对战权限！'
      );
      return;
    }

    if (!validateUsername(name)) {
      setError(
        isEn
          ? 'Invalid username (1–20 characters: letters, numbers, underscores, or Chinese).'
          : '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）'
      );
      return;
    }
    if (!validateRoomName(roomName)) {
      setError(isEn ? 'Room name must be 1–50 characters.' : '房间名格式不正确（1-50个字符）');
      return;
    }

    if (useRoomPassword && !roomPassword.trim()) {
      setError(isEn ? 'Enter a room password or uncheck password protection.' : '请输入房间密码或取消勾选密码设定');
      return;
    }

    if (useCustomRoomId && customRoomId.trim()) {
      if (customRoomId.length < 4 || customRoomId.length > 10) {
        setError(isEn ? 'Custom room code must be 4–10 characters.' : '自定义房间号长度应为4-10个字符');
        return;
      }
      if (!/^[a-zA-Z0-9]+$/.test(customRoomId)) {
        setError(isEn ? 'Custom room code may contain only letters and numbers.' : '自定义房间号只能包含字母和数字');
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
        trackEvent('room_create', {
          isPrivate: Boolean(useRoomPassword && roomPassword.trim()),
          hasCustomCode: Boolean(useCustomRoomId && customRoomId.trim()),
        });
        setSuccess(isEn ? `Room created! Code: #${data.roomId}` : `房间创建成功！房间号: ${data.roomId}`);
        setRoomId(data.roomId);
        fetchAvailableRooms();
        setTimeout(() => {
          router.push(`/room/${data.roomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 700);
      } else {
        setError(translateServerError(data.error || '创建房间失败', lang));
      }
    } catch (err) {
      console.error('创建房间错误:', err);
      setError(isEn ? 'Network error. Please try again.' : '网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async (directPassword?: string) => {
    if (!currentUser || !currentUser.username) {
      setError(isEn ? 'Please sign in or register first to join a room.' : '请先在上方注册或登录账号，登录后方可加入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        isEn
          ? 'The admin account is reserved for server management and cannot join games.'
          : '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！'
      );
      return;
    }

    if (!validateUsername(name)) {
      setError(
        isEn
          ? 'Invalid username (1–20 characters: letters, numbers, underscores, or Chinese).'
          : '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）'
      );
      return;
    }
    if (!roomId.trim() || roomId.trim().length < 4) {
      setError(isEn ? 'Room code must be at least 4 characters.' : '房间号格式不正确（至少需要4个字符）');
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
        trackEvent('room_join', {
          source: 'code',
          isPrivate: Boolean(directPassword || joinPassword),
        });
        setSuccess(isEn ? 'Joined the room!' : '加入房间成功！');
        setTimeout(() => {
          router.push(`/room/${roomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(
          translateServerError(
            data.error || (isEn ? 'Failed to join. Check the room code and password.' : '加入房间失败，请检查房间号与密码'),
            lang
          )
        );
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError(isEn ? 'Network error. Please try again.' : '网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinAvailableRoomClick = (roomItem: Room) => {
    if (!currentUser || !currentUser.username) {
      setError(isEn ? 'Please sign in or register first to enter a room.' : '请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        isEn
          ? 'The admin account is reserved for server management and cannot join games.'
          : '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！'
      );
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
      setError(isEn ? 'Please sign in or register first to enter a room.' : '请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (!selectedRoomForPassword) return;
    if (!modalPasswordInput.trim()) {
      setError(isEn ? 'Please enter the room password.' : '请输入房间密码');
      return;
    }

    await executeJoinRoom(selectedRoomForPassword.id, modalPasswordInput.trim());
    setSelectedRoomForPassword(null);
  };

  const executeJoinRoom = async (targetRoomId: string, pass?: string) => {
    if (!currentUser || !currentUser.username) {
      setError(isEn ? 'Please sign in or register first to enter a room.' : '请先在上方注册或登录账号，登录后方可进入房间！');
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        isEn
          ? 'The admin account is reserved for server management and cannot join games.'
          : '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！'
      );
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
        trackEvent('room_join', {
          source: 'lobby',
          isPrivate: Boolean(pass),
        });
        setSuccess(isEn ? 'Joined the room!' : '加入房间成功！');
        setTimeout(() => {
          router.push(`/room/${targetRoomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(translateServerError(data.error || '加入房间失败', lang));
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError(isEn ? 'Network error. Please try again.' : '网络错误，请重试');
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
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <BrandMark className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
              <span className="font-display text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
                {isEn ? (
                  'Da Vinci Code'
                ) : (
                  <>
                    达芬奇密码{' '}
                    <span className="hidden sm:inline font-medium text-muted-foreground text-base">
                      Da Vinci Code
                    </span>
                  </>
                )}
              </span>
            </Link>

            <nav
              aria-label={isEn ? 'Primary navigation' : '主导航'}
              className="hidden lg:flex items-center gap-1"
            >
              <Link
                href={`${guidePrefix}/rules`}
                className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors"
              >
                {isEn ? 'Rules' : '规则'}
              </Link>
              <Link
                href={`${guidePrefix}/strategy`}
                className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors"
              >
                {isEn ? 'Strategy' : '攻略'}
              </Link>
              <Link
                href={`${guidePrefix}/puzzles`}
                className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors"
              >
                {isEn ? 'Puzzles' : '题库'}
              </Link>
              <Link
                href={`${guidePrefix}/coda-vs-algo`}
                className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors"
              >
                {isEn ? 'Coda vs Algo' : '版本对比'}
              </Link>
            </nav>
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
                    {isEn ? (
                      <>
                        {currentUser.totalGames}G ·{' '}
                        <strong className="text-brass font-semibold">WR {winRate}%</strong>
                      </>
                    ) : (
                      <>
                        {currentUser.totalGames}场 ·{' '}
                        <strong className="text-brass font-semibold">胜率 {winRate}%</strong>
                      </>
                    )}
                  </span>
                </div>

                {currentUser.username === 'admin' && (
                  <Button
                    onClick={() => router.push('/admin')}
                    size="sm"
                    className="h-9 px-2.5 sm:px-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[13px] font-bold rounded-xl"
                    title={isEn ? 'Open Admin Dashboard' : '进入管理员全服控制台'}
                    aria-label={isEn ? 'Open Admin Dashboard' : '进入管理员全服控制台'}
                  >
                    <Crown className="w-4 h-4 sm:mr-1.5 fill-current" />
                    <span className="hidden sm:inline">{isEn ? 'Admin' : '管理后台'}</span>
                  </Button>
                )}

                <Link
                  href="/stats"
                  className="hidden md:inline-flex items-center justify-center h-9 px-3 text-[13px] font-semibold rounded-xl border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
                  title={isEn ? 'View Stats & Global Leaderboard' : '查看战绩明细与胜率排行榜'}
                >
                  <Trophy className="w-4 h-4 mr-1.5 text-brass" />
                  <span>{isEn ? 'Leaderboard' : '战绩榜'}</span>
                </Link>

                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-xl"
                  title={isEn ? 'Sign Out' : '退出登录'}
                  aria-label={isEn ? 'Sign Out' : '退出登录'}
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </>
            )}

            <LanguageToggleButton compact />

            <Button
              onClick={handleToggleSound}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl shrink-0"
              title={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '关闭音效'}
              aria-label={isEn ? (soundMuted ? 'Unmute Sound' : 'Mute Sound') : soundMuted ? '开启音效' : '关闭音效'}
              aria-pressed={!soundMuted}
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
              className="h-9 w-9 rounded-xl shrink-0"
              title={isEn ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              aria-label={isEn ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : theme === 'light' ? '切换深色模式' : '切换浅色模式'}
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
      <main id="main-content" className="flex-1 max-w-6xl mx-auto w-full px-3.5 sm:px-6 py-4 sm:py-9 space-y-4 sm:space-y-7">
        {/* Theatrical Salon Masthead with Interactive 3D Tile Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-10 pb-4 sm:pb-8 border-b border-border/70">
          <div className="lg:col-span-7 space-y-1.5 sm:space-y-3.5 max-w-2xl">
            <h1 className="font-display text-2xl sm:text-[2.75rem] lg:text-[3.1rem] font-bold tracking-tight text-foreground leading-[1.12] sm:leading-[1.08]">
              {isEn ? 'Da Vinci Code Online' : '《达芬奇密码》在线对战'}
            </h1>
            <p className="text-[13px] sm:text-base text-muted-foreground leading-snug sm:leading-relaxed max-w-xl">
              {isEn
                ? 'Free 2–4 player deduction board game (Coda / Algo). Tiles sort strictly ascending with Black left of White on ties — crack every opponent’s hidden code.'
                : '免费 2–4 人实时在线黑白数字推理桌游（Coda / Algo）。手牌严格升序且同号黑左白右，含双百搭（-），推理揭开所有对手的暗牌。'}
            </p>
          </div>

          <div className="lg:col-span-5 w-full">
            <InteractiveTileShowcase />
          </div>
        </section>

        {/* Mobile-only Compact Player Identity Bar when logged in */}
        {currentUser && (
          <div className="md:hidden flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl salon-panel">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-jade-soft text-jade flex items-center justify-center font-display font-bold text-sm shrink-0">
                {currentUser.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground truncate">
                  {currentUser.username}
                </div>
                <div className="text-[12.5px] text-muted-foreground tabular-nums truncate">
                  {isEn ? (
                    <>
                      {currentUser.totalGames} games ·{' '}
                      <span className="text-brass font-semibold">Win Rate {winRate}%</span>
                    </>
                  ) : (
                    <>
                      {currentUser.totalGames} 场对局 ·{' '}
                      <span className="text-brass font-semibold">胜率 {winRate}%</span>
                    </>
                  )}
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
              {isEn ? 'Stats' : '战绩'}
            </Button>
          </div>
        )}

        {/* Mobile / Tablet Portrait Section Switcher when logged in (< lg) */}
        {currentUser && (
          <div
            role="tablist"
            aria-label={isEn ? 'Lobby view switcher' : '大厅视图切换'}
            className="lg:hidden relative grid grid-cols-2 bg-surface-subtle p-1 rounded-xl border border-border/75 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileLobbySection === 'action'}
              onClick={() => {
                if (mobileLobbySection !== 'action') playTileTap();
                setMobileLobbySection('action');
              }}
              className={`relative z-10 py-2.5 px-2 text-[13px] font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 min-w-0 ${
                mobileLobbySection === 'action'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mobileLobbySection === 'action' && (
                <motion.span
                  layoutId="mobile-lobby-section-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                />
              )}
              <Plus className="w-3.5 h-3.5 text-jade shrink-0" strokeWidth={2.4} />
              <span className="truncate">{isEn ? 'Create / Join' : '创建 / 加入房间'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileLobbySection === 'rooms'}
              onClick={() => {
                if (mobileLobbySection !== 'rooms') playTileTap();
                setMobileLobbySection('rooms');
              }}
              className={`relative z-10 py-2.5 px-2 text-[13px] font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 min-w-0 ${
                mobileLobbySection === 'rooms'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {mobileLobbySection === 'rooms' && (
                <motion.span
                  layoutId="mobile-lobby-section-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                />
              )}
              <Users className="w-3.5 h-3.5 text-brass shrink-0" strokeWidth={2.2} />
              <span className="truncate tabular-nums">
                {isEn ? `Tables (${availableRooms.length})` : `大厅牌桌 (${availableRooms.length})`}
              </span>
            </button>
          </div>
        )}

        {/* Primary Two-Column Salon Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-7 items-start">
          {/* Left Column: Auth OR Unified Create/Join Room Console */}
          <div
            className={`lg:col-span-7 ${
              currentUser && mobileLobbySection !== 'action' ? 'hidden lg:block' : ''
            }`}
          >
            {!currentUser ? (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-7 pb-5 border-b border-border/60">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight text-foreground">
                      {isEn
                        ? authTab === 'login'
                          ? 'Player Sign In'
                          : 'Create Player Account'
                        : authTab === 'login'
                          ? '玩家登录'
                          : '创建玩家账号'}
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {isEn
                        ? authTab === 'login'
                          ? 'Sign in to sync match history and global leaderboard stats'
                          : 'Pick your player handle — your password is encrypted with bcrypt'
                        : authTab === 'login'
                          ? '登录后自动同步对局记录与全服胜率排行'
                          : '注册专属玩家昵称，密码将加密保存'}
                    </p>
                  </div>

                  {/* Segmented Auth Control */}
                  <div className="relative grid grid-cols-2 bg-surface-subtle p-1 rounded-xl mt-4 border border-border/75 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]">
                    <button
                      type="button"
                      onClick={() => {
                        if (authTab !== 'login') playTileTap();
                        setAuthTab('login');
                        setError('');
                        setSuccess('');
                      }}
                      className={`relative z-10 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 ${
                        authTab === 'login'
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {authTab === 'login' && (
                        <motion.span
                          layoutId="auth-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      <LogIn className="w-4 h-4" />
                      <span>{isEn ? 'Sign In' : '登录账号'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (authTab !== 'register') playTileTap();
                        setAuthTab('register');
                        setError('');
                        setSuccess('');
                      }}
                      className={`relative z-10 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 ${
                        authTab === 'register'
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {authTab === 'register' && (
                        <motion.span
                          layoutId="auth-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      <UserPlus className="w-4 h-4" />
                      <span>{isEn ? 'Register' : '注册账号'}</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="auth-username" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        {isEn ? 'Username' : '用户名'}
                      </label>
                      <Input
                        id="auth-username"
                        type="text"
                        placeholder={isEn ? '1–20 characters (letters, numbers, underscore)' : '1-20个字符（中文、英文、数字、下划线）'}
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        autoComplete="username"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-password" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        {isEn ? 'Password' : '密码'}
                      </label>
                      <div className="relative">
                        <Input
                          id="auth-password"
                          type={showAuthPassword ? 'text' : 'password'}
                          placeholder={isEn ? 'At least 7 characters' : '至少7个字符'}
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthPassword(!showAuthPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-2 flex items-center justify-center rounded-lg"
                          title={isEn ? (showAuthPassword ? 'Hide password' : 'Show password') : showAuthPassword ? '隐藏密码' : '显示密码'}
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
                      className="w-full h-12 bg-jade hover:bg-jade/92 text-jade-foreground font-bold rounded-xl text-sm mt-2 shadow-[0_1px_2px_rgba(12,24,22,0.2),0_10px_24px_-12px_hsl(var(--jade)/0.55),inset_0_1px_0_rgba(255,255,255,0.2)]"
                    >
                      {isEn
                        ? isAuthSubmitting
                          ? authTab === 'login'
                            ? 'Signing in...'
                            : 'Creating account...'
                          : authTab === 'login'
                            ? 'Sign In'
                            : 'Create Account & Play'
                        : isAuthSubmitting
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
                      <h2 className="font-display text-xl font-bold leading-none tracking-tight text-foreground">
                        {isEn
                          ? lobbyActionTab === 'create'
                            ? 'Create a Game Room'
                            : 'Join by Room Code'
                          : lobbyActionTab === 'create'
                            ? '创建对局房间'
                            : '输入房间号加入'}
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        {isEn
                          ? lobbyActionTab === 'create'
                            ? '2–4 players per table with optional password lock'
                            : 'Enter a friend’s room code to take a seat'
                          : lobbyActionTab === 'create'
                            ? '支持 2 至 4 人同桌竞技，可设置密码保护'
                            : '输入好友分享的房间号即可直接入座'}
                      </p>
                    </div>
                  </div>

                  {/* Segmented Mode Selector */}
                  <div className="relative grid grid-cols-2 bg-surface-subtle p-1 rounded-xl mt-4 border border-border/75 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]">
                    <button
                      type="button"
                      onClick={() => {
                        if (lobbyActionTab !== 'create') playTileTap();
                        setLobbyActionTab('create');
                      }}
                      className={`relative z-10 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 ${
                        lobbyActionTab === 'create'
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {lobbyActionTab === 'create' && (
                        <motion.span
                          layoutId="lobby-action-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      <Plus className="w-4 h-4 text-jade" strokeWidth={2.4} />
                      <span>{isEn ? 'Create Room' : '创建房间'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (lobbyActionTab !== 'join') playTileTap();
                        setLobbyActionTab('join');
                      }}
                      className={`relative z-10 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 ${
                        lobbyActionTab === 'join'
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {lobbyActionTab === 'join' && (
                        <motion.span
                          layoutId="lobby-action-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-surface shadow-[0_1px_3px_rgba(15,23,30,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-border/75 dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      <ArrowRight className="w-4 h-4 text-brass" strokeWidth={2.4} />
                      <span>{isEn ? 'Join Room' : '加入房间'}</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  {lobbyActionTab === 'create' ? (
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="create-room-name" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          {isEn ? 'Room Name' : '房间名称'}
                        </label>
                        <Input
                          id="create-room-name"
                          type="text"
                          placeholder={isEn ? 'Name your table, e.g. Midnight Deduction' : '给牌桌起个名字，例如：午夜推理局'}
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
                          <span>{isEn ? 'Protect room with a password' : '设置房间密码（防陌生人打扰）'}</span>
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
                                  placeholder={isEn ? 'Enter room password' : '输入进入密码'}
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
                          <span>{isEn ? 'Custom room code (4–10 letters/numbers)' : '自定义房间号（4-10位字母数字）'}</span>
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
                                  placeholder={isEn ? 'e.g. 8888 or CODE01' : '例如：8888 或 CODE01'}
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
                        className="w-full h-12 bg-jade hover:bg-jade/92 text-jade-foreground font-bold rounded-xl text-sm shadow-[0_1px_2px_rgba(12,24,22,0.2),0_10px_24px_-12px_hsl(var(--jade)/0.55),inset_0_1px_0_rgba(255,255,255,0.2)]"
                      >
                        {isEn
                          ? isLoading
                            ? 'Creating...'
                            : 'Create & Enter Table'
                          : isLoading
                            ? '创建中...'
                            : '创建并进入牌桌'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="join-room-code" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            {isEn ? 'Room Code' : '房间号'}
                          </label>
                          <Input
                            id="join-room-code"
                            type="text"
                            placeholder={isEn ? 'At least 4 characters' : '输入至少4位房间号'}
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            className="font-display tracking-wider tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="join-room-password" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            {isEn ? 'Password (if private)' : '密码（如有）'}
                          </label>
                          <Input
                            id="join-room-password"
                            type="password"
                            placeholder={isEn ? 'Leave blank if public' : '公开房间可留空'}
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
                        className="w-full h-12 bg-foreground hover:bg-foreground/90 text-background font-bold rounded-xl text-sm shadow-[0_1px_2px_rgba(12,24,22,0.22),0_10px_22px_-12px_rgba(12,24,22,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]"
                      >
                        {isEn
                          ? isLoading
                            ? 'Joining...'
                            : 'Join Table Now'
                          : isLoading
                            ? '加入中...'
                            : '立即加入牌桌'}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Live Room Directory OR Visual Rule Guide when logged out */}
          <div
            className={`lg:col-span-5 ${
              currentUser && mobileLobbySection !== 'rooms' ? 'hidden lg:block' : ''
            }`}
          >
            {!currentUser ? (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-6 pb-4 border-b border-border/60">
                  <h2 className="font-display text-lg font-bold leading-none tracking-tight text-foreground">
                    {isEn ? 'Core Deduction Rules' : '核心推理规则'}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {isEn ? 'Learn classic Da Vinci Code in 3 minutes' : '三分钟上手经典桌游《达芬奇密码》'}
                  </p>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-5 text-sm">
                  {/* Rule 1: Strict ascending with mini tile example */}
                  <div className="space-y-2.5 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">
                      {isEn ? 'Strict Ascending · Black Left of White' : '严格升序 · 同号黑在白左'}
                    </div>
                    <div
                      aria-label={isEn ? 'Ordering example: Black 2 < White 2 < Black 5' : '排序示例：黑 2 小于 白 2 小于 黑 5'}
                      className="baize-felt rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 sm:gap-2.5"
                    >
                      <GameTile color="black" value={2} isOwn size="xs" showCornerSuit={false} />
                      <span className="font-display font-bold text-muted-foreground text-sm" aria-hidden="true">
                        &lt;
                      </span>
                      <GameTile color="white" value={2} isOwn size="xs" showCornerSuit={false} />
                      <span className="font-display font-bold text-muted-foreground text-sm" aria-hidden="true">
                        &lt;
                      </span>
                      <GameTile color="black" value={5} isOwn size="xs" showCornerSuit={false} />
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[13px]">
                      {isEn
                        ? 'Tiles 0–11 sort from lowest to highest. On equal numbers, Black always sits to the left of White.'
                        : '黑白各 0-11 按从小到大排成一排，数字相同时黑牌永远排在白牌左侧。'}
                    </p>
                  </div>

                  {/* Rule 2: Draw / Guess / Chain or Stop */}
                  <div className="space-y-2.5 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">
                      {isEn ? 'Draw · Deduce · Chain or Pass' : '摸牌推理 · 连猜或收手'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-surface-subtle/75 border border-border/65 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <Layers className="w-4 h-4 text-foreground/80" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-foreground leading-tight">
                          {isEn ? 'Draw Tile' : '任选摸牌'}
                        </span>
                      </div>
                      <div className="rounded-xl bg-jade-soft/65 border border-jade/25 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <Crosshair className="w-4 h-4 text-jade" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-jade leading-tight">
                          {isEn ? 'Call Value' : '指认猜数'}
                        </span>
                      </div>
                      <div className="rounded-xl bg-brass-soft/65 border border-brass/30 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <RotateCcw className="w-4 h-4 text-brass" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-brass leading-tight">
                          {isEn ? 'Chain / Pass' : '连猜/收手'}
                        </span>
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[13px]">
                      {isEn
                        ? 'Hit to keep guessing or pass safely; miss and you must reveal your newly drawn tile.'
                        : '猜中可继续追击或结束回合；猜错须公开本轮刚摸的牌。'}
                    </p>
                  </div>

                  {/* Rule 3: Golden wildcard tile */}
                  <div className="space-y-2.5">
                    <div className="font-bold text-foreground">
                      {isEn ? 'Wildcards (-) · Break the Sequence' : '百搭暗牌 · 自由迷阵'}
                    </div>
                    <div className="flex items-center gap-3.5 rounded-xl bg-surface-subtle/55 border border-border/65 p-3">
                      <div className="shrink-0 flex items-center gap-1.5" aria-hidden="true">
                        <GameTile color="black" value={-1} isOwn size="xs" showCornerSuit={false} />
                        <GameTile color="white" value={-1} isOwn size="xs" showCornerSuit={false} />
                      </div>
                      <p className="text-muted-foreground leading-relaxed text-[13px] min-w-0">
                        {isEn
                          ? 'Place the 2 golden wildcards (-) in any gap to throw off opponents. Last player with a hidden tile wins.'
                          : '2 张镀金百搭牌（-）可自由插入手牌任意缝隙，扰乱对手判断；最后保留暗牌者获胜。'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-6 pb-4 border-b border-border/60">
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="font-display text-xl font-bold leading-none tracking-tight text-foreground">
                        {isEn ? 'Open Tables' : '大厅牌桌'}
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        {isEn ? 'Waiting rooms you can join right now' : '当前等待中、可直接入座的房间'}
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-jade tabular-nums">
                      {isEn ? `${availableRooms.length} open` : `${availableRooms.length} 桌`}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6">
                  {isLoadingRooms ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-jade border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">
                        {isEn ? 'Syncing active rooms...' : '同步活跃房间中...'}
                      </p>
                    </div>
                  ) : availableRooms.length > 0 ? (
                    <div className="space-y-2.5 max-h-[420px] overflow-y-auto scrollbar-thin -mx-1 px-1 py-0.5">
                      {availableRooms.map((roomItem, index) => {
                        const totalSeats = Math.max(2, Math.min(4, roomItem.maxPlayers || 4));
                        const seatedCount = roomItem.hostUsername ? 1 : 0;
                        return (
                          <motion.div
                            key={roomItem.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: Math.min(index * 0.045, 0.28),
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border/70 bg-surface-subtle/35 hover:bg-surface-subtle/80 hover:border-jade/45 transition-[background-color,border-color,box-shadow] duration-150 hover:shadow-[0_6px_18px_-12px_hsl(var(--jade)/0.4)]"
                          >
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="relative flex h-2 w-2 shrink-0"
                                  title={isEn ? 'Waiting' : '等待中'}
                                  aria-label={isEn ? 'Waiting' : '等待中'}
                                >
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                <h3 className="font-bold text-foreground text-sm truncate">
                                  {roomItem.name}
                                </h3>
                                {roomItem.isPasswordProtected && (
                                  <span className="text-brass shrink-0" title={isEn ? 'Password protected' : '加密房间'}>
                                    <Lock className="w-3.5 h-3.5" strokeWidth={2.3} />
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-muted-foreground font-display tabular-nums">
                                <span className="font-semibold text-foreground/75">#{roomItem.id}</span>
                                {roomItem.hostUsername && (
                                  <span className="truncate max-w-[140px]">
                                    {isEn ? `Host ${roomItem.hostUsername}` : `房主 ${roomItem.hostUsername}`}
                                  </span>
                                )}
                                <span
                                  className="inline-flex items-center gap-1"
                                  aria-label={isEn ? `Max ${totalSeats} players` : `席位上限 ${totalSeats} 人`}
                                >
                                  {Array.from({ length: totalSeats }).map((_, seatIdx) => (
                                    <span
                                      key={seatIdx}
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        seatIdx < seatedCount
                                          ? 'bg-emerald-500'
                                          : 'border border-muted-foreground/50 bg-transparent'
                                      }`}
                                    />
                                  ))}
                                  <span className="text-[11.5px] ml-0.5 text-muted-foreground/90">
                                    {isEn ? `${totalSeats}P` : `${totalSeats}人局`}
                                  </span>
                                </span>
                              </div>
                            </div>

                            <Button
                              onClick={() => {
                                playTileTap();
                                handleJoinAvailableRoomClick(roomItem);
                              }}
                              size="sm"
                              className="bg-jade hover:bg-jade/92 text-jade-foreground font-semibold rounded-xl px-3.5 h-9 shrink-0 flex items-center gap-1 shadow-[0_1px_2px_rgba(12,24,22,0.16)]"
                            >
                              {roomItem.isPasswordProtected ? (
                                <Key className="w-3.5 h-3.5" strokeWidth={2} />
                              ) : null}
                              <span>{isEn ? 'Join' : '入座'}</span>
                              <ChevronRight
                                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                                strokeWidth={2.4}
                              />
                            </Button>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 px-4">
                      <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border/70 flex items-center justify-center mx-auto mb-3.5 text-muted-foreground">
                        <Users className="w-5 h-5" strokeWidth={1.8} />
                      </div>
                      <p className="text-foreground font-semibold mb-1 text-sm">
                        {isEn ? 'No open tables yet' : '暂无等待中的牌桌'}
                      </p>
                      <p className="text-[13px] text-muted-foreground">
                        {isEn
                          ? 'Create a new room and share the code with friends to start'
                          : '在左侧创建一个新房间，邀请朋友开始对决吧'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Concise Rules & FAQ Section (visible SSR content aligned with FAQPage JSON-LD) */}
        <section
          aria-labelledby="home-faq-heading"
          className="pt-4 sm:pt-6 border-t border-border/70 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2
                id="home-faq-heading"
                className="font-display text-lg sm:text-xl font-bold tracking-tight text-foreground"
              >
                {isEn ? 'How to Play Da Vinci Code (Coda / Algo) & FAQ' : '《达芬奇密码》玩法说明与常见问题'}
              </h2>
              <p className="text-[13px] text-muted-foreground mt-0.5">
                {isEn
                  ? 'Official 2–4 player online deduction rules, wildcard tactics, and quick answers'
                  : '2–4 人实时在线《达芬奇密码》（Coda / Algo）核心规则速览与问答'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 self-start sm:self-auto">
              <Link
                href={`${guidePrefix}/rules`}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{isEn ? 'Full Illustrated Rules' : '完整图解规则'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={`${guidePrefix}/strategy`}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-brass hover:underline underline-offset-4"
              >
                <span>{isEn ? 'Strategy & Tile Odds' : '进阶策略与概率'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={`${guidePrefix}/puzzles`}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{isEn ? 'Deduction Puzzles' : '推理练习题'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={`${guidePrefix}/coda-vs-algo`}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
              >
                <span>{isEn ? 'Coda vs Algo' : '版本对比'}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {faqItems.map((item, idx) => (
              <details key={item.question} open={idx < 2} className="group px-4 py-3.5 sm:px-5 sm:py-4">
                <summary className="cursor-pointer list-none font-semibold text-sm text-foreground flex items-center justify-between gap-3 select-none">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground font-display text-base leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* Modal: Temporary Password Change */}
      <AnimatePresence>
        {changePasswordOpen && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4 overscroll-contain"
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
              className="w-full sm:max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl salon-panel p-6 pb-safe space-y-4 shadow-2xl"
            >
              <h3
                id="change-password-title"
                className="font-display text-lg font-bold text-foreground"
              >
                {isEn ? 'Update Your Temporary Password' : '请先修改临时密码'}
              </h3>
              <Input
                type="password"
                placeholder={isEn ? 'Current temporary password' : '当前临时密码'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoFocus
              />
              <Input
                type="password"
                placeholder={isEn ? 'New password (at least 7 characters)' : '新密码（至少 7 个字符）'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button
                className="w-full h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                onClick={submitPasswordChange}
                disabled={!currentPassword || newPassword.length < 7}
              >
                {isEn ? 'Save New Password' : '保存新密码'}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Password Verification for Protected Rooms */}
      <AnimatePresence>
        {selectedRoomForPassword && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4 overscroll-contain"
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
              className="salon-panel max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl p-6 pb-safe sm:max-w-sm w-full shadow-2xl space-y-4"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-1" />
              <div className="flex items-center gap-2.5 text-brass">
                <ShieldCheck className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <h3
                  id="room-password-title"
                  className="font-display text-lg font-bold text-foreground"
                >
                  {isEn ? 'Password Required' : '该房间需要密码进入'}
                </h3>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn ? (
                  <>
                    Enter the host’s password to join{' '}
                    <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span> (
                    <span className="tabular-nums">#{selectedRoomForPassword.id}</span>):
                  </>
                ) : (
                  <>
                    正在加入 <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span>（
                    <span className="tabular-nums">#{selectedRoomForPassword.id}</span>），请输入房主设置的密码：
                  </>
                )}
              </p>

              <Input
                type="password"
                placeholder={isEn ? 'Enter room password' : '输入房间密码'}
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
                  {isEn ? 'Cancel' : '取消'}
                </Button>
                <Button
                  onClick={handleModalPasswordSubmit}
                  className="flex-1 h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                >
                  {isEn ? 'Verify & Join' : '验证入座'}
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
