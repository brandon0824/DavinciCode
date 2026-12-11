'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, ArrowRight, Lock, Key, Sun, Moon, ShieldCheck, Sparkles, UserCheck, LogOut, User, Trophy, LogIn, UserPlus, Crown, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { validateUsername, validateRoomName } from '@/lib/utils';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';
import { BrandMark } from '@/components/BrandMark';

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
      if (event.key === 'Escape') { event.preventDefault(); return; }
      if (event.key !== 'Tab') return;
      const dialog = document.getElementById('change-password-dialog');
      if (!dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('input,button')).filter((element) => !element.hasAttribute('disabled'));
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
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

  // 实时从后端数据库获取最新战绩与胜率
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

  // Read saved user session and immediately refresh from DB on mount & window focus
  useEffect(() => {
    try {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        const parsed: UserSession = JSON.parse(savedUserStr);
        if (parsed && parsed.username) {
          setCurrentUser(parsed);
          setName(parsed.username);
          // An administrator should never land on the player lobby, including
          // when returning to the root page with an existing session.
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

  // Password Prompt Modal State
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

  // Handle Login / Registration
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
        setSuccess(authTab === 'login' ? `欢迎回来，${userSession.username}！` : `注册成功！欢迎加入，${userSession.username}！`);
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
      const response = await fetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '修改密码失败');
      sessionStorage.removeItem('davinci_user');
      setCurrentUser(null); setName('');
      setAuthTab('login');
      setAuthUsername(''); setAuthPassword('');
      setChangePasswordOpen(false); setCurrentPassword(''); setNewPassword('');
      setSuccess('密码已更新，请使用新密码重新登录');
    } catch (err) { setError(err instanceof Error ? err.message : '修改密码失败'); }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    sessionStorage.removeItem('davinci_user');
    setCurrentUser(null);
    setName('');
    setSuccess('已成功退出登录');
  };

  // Fetch active rooms list & refresh user battle stats (supports silent background polling)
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

      // 循环同步刷新当前登录用户的最新战绩数据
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
    let source: EventSource | undefined; let reconnect: ReturnType<typeof setTimeout> | undefined;
    const connect = () => { if (document.hidden || source) return; source = new EventSource('/api/rooms/events'); source.addEventListener('rooms', event => { const data = JSON.parse((event as MessageEvent).data); setAvailableRooms(data.rooms || []); setIsLoadingRooms(false); }); source.onerror = () => { source?.close(); source = undefined; if (!document.hidden) reconnect = setTimeout(connect, 2000); }; };
    const disconnect = () => { if (source) { source.close(); source = undefined; } if (reconnect) { clearTimeout(reconnect); reconnect = undefined; } };
    const onVisibility = () => document.hidden ? disconnect() : connect();
    document.addEventListener('visibilitychange', onVisibility);
    connect();
    return () => { disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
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

  // Handle Room Creation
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
        }, 1000);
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

  // Handle Direct Join by Room ID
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
        }, 800);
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

  // Click Join on Available Rooms List Item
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

    // 如果该房间是当前用户创建的（房主），免密码直接重返房间！
    if (roomItem.isPasswordProtected && !isHost) {
      setSelectedRoomForPassword(roomItem);
      setModalPasswordInput('');
    } else {
      executeJoinRoom(roomItem.id);
    }
  };

  // Submit Password in Modal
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

  // Perform Join Request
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
        }, 800);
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

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap sm:flex-nowrap gap-3 justify-between items-center">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark className="w-9 h-9 shrink-0" />
            <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-foreground truncate">
              达芬奇密码 <span className="font-medium text-muted-foreground">Davinci Code</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2.5 w-full sm:w-auto">
            {currentUser && (
              <div className="flex items-center gap-2.5 bg-surface-subtle/80 border border-border px-3 py-1.5 rounded-xl max-w-full overflow-hidden">
                <div className="w-7 h-7 rounded-lg bg-jade-soft text-jade flex items-center justify-center font-bold text-xs shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-foreground truncate max-w-[84px] sm:max-w-[140px] leading-tight">
                    {currentUser.username}
                  </div>
                  <div className="text-[13px] text-muted-foreground flex items-center gap-1.5 whitespace-nowrap leading-tight tabular-nums">
                    <span>{currentUser.totalGames}场对局</span>
                    <span className="opacity-45">·</span>
                    <span className="text-brass font-semibold">
                      胜率 {currentUser.totalGames > 0 ? Math.round((currentUser.totalWins / currentUser.totalGames) * 100) : 0}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 border-l border-border pl-2 ml-0.5 shrink-0">
                  {currentUser.username === 'admin' && (
                    <Button
                      onClick={() => router.push('/admin')}
                      size="sm"
                      className="text-[13px] bg-brass hover:bg-brass/90 text-brass-foreground h-8 px-2.5 font-bold flex items-center shrink-0 rounded-lg"
                      title="进入管理员全服控制台"
                    >
                      <Crown className="w-3.5 h-3.5 mr-1 fill-current" />
                      <span>管理后台</span>
                    </Button>
                  )}

                  <Button
                    onClick={() => router.push('/stats')}
                    variant="ghost"
                    size="sm"
                    className="text-[13px] text-foreground/85 hover:text-foreground h-8 px-2 font-semibold flex items-center shrink-0 rounded-lg"
                    title="查看战绩明细与胜率排行榜"
                  >
                    <Trophy className="w-3.5 h-3.5 mr-1 text-brass" />
                    <span>战绩榜</span>
                  </Button>

                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="sm"
                    className="text-[13px] text-muted-foreground hover:text-destructive h-8 px-2 shrink-0 rounded-lg"
                    title="退出登录"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}

            <Button
              onClick={toggleTheme}
              variant="outline"
              size="sm"
              className="h-9 px-3 rounded-xl text-[13px] shrink-0"
            >
              {theme === 'light' ? (
                <span className="flex items-center"><Moon className="w-4 h-4 mr-1.5 text-muted-foreground" strokeWidth={2} /> 深色模式</span>
              ) : (
                <span className="flex items-center"><Sun className="w-4 h-4 mr-1.5 text-brass" strokeWidth={2} /> 浅色模式</span>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-7 sm:py-10 flex items-start lg:items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 w-full items-start">
          
          {/* Left Column (Auth or Create & Join Cards) */}
          <div className="lg:col-span-7 space-y-6">
            
            {!currentUser ? (
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-6 sm:p-8 pb-5 border-b border-border/60">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-jade-soft text-jade flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {authTab === 'login' ? '玩家账号登录' : '注册新玩家账号'}
                      </CardTitle>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {authTab === 'login' ? '输入您的用户名和密码登录游戏，永久保存您的个人战绩' : '创建新玩家账号，密码将加密安全保存'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Auth Mode Toggle Tabs */}
                  <div className="grid grid-cols-2 bg-surface-subtle p-1 rounded-xl mt-5 border border-border/70">
                    <button
                      type="button"
                      onClick={() => { setAuthTab('login'); setError(''); setSuccess(''); }}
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
                      onClick={() => { setAuthTab('register'); setError(''); setSuccess(''); }}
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
                <CardContent className="p-6 sm:p-8 pt-6">
                  <form onSubmit={handleAuthSubmit} className="space-y-5">
                    <div>
                      <label className="block text-[13px] font-semibold text-foreground/85 mb-2">
                        用户名
                      </label>
                      <Input
                        type="text"
                        placeholder="1-20个字符 (支持中文/英文/数字/_)"
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-foreground/85 mb-2">
                        密码 (加密保存)
                      </label>
                      <div className="relative">
                        <Input
                          type={showAuthPassword ? 'text' : 'password'}
                          placeholder="至少7个字符"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className="h-11 rounded-xl pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthPassword(!showAuthPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1.5 flex items-center justify-center rounded-lg"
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
                      className="w-full h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm shadow-sm"
                    >
                      {isAuthSubmitting ? (authTab === 'login' ? '登录中...' : '注册中...') : (authTab === 'login' ? '立即登录' : '创建并登录账号')}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Create Room Card */}
                <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                  <CardHeader className="p-6 sm:p-7 pb-4 border-b border-border/60">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-jade-soft text-jade flex items-center justify-center shrink-0 mt-0.5">
                        <Plus className="w-5 h-5" strokeWidth={2.5} />
                      </div>
                      <div className="space-y-1">
                        <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                          创建新房间
                        </CardTitle>
                        <p className="text-muted-foreground text-sm">
                          创建一个全新的游戏房间，可设置房间密码防打扰
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 sm:p-7 pt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          你的名字
                        </label>
                        <Input
                          type="text"
                          value={name}
                          disabled
                          className="h-11 bg-surface-subtle text-muted-foreground rounded-xl cursor-not-allowed font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          房间名称
                        </label>
                        <Input
                          type="text"
                          placeholder="输入房间名称"
                          value={roomName}
                          onChange={(e) => setRoomName(e.target.value)}
                          className="h-11 rounded-xl"
                        />
                      </div>
                    </div>
                    
                    {/* Room Password & Custom ID Options */}
                    <div className="space-y-3 pt-1 border-t border-border/60">
                      <div className="flex items-center gap-2.5 pt-2">
                        <input
                          type="checkbox"
                          id="useRoomPassword"
                          checked={useRoomPassword}
                          onChange={(e) => setUseRoomPassword(e.target.checked)}
                          className="w-4 h-4 accent-amber-600 dark:accent-amber-400 rounded cursor-pointer"
                        />
                        <label htmlFor="useRoomPassword" className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-brass" strokeWidth={2.2} />
                          加密房间 (需要密码才能进入)
                        </label>
                      </div>

                      <AnimatePresence initial={false}>
                        {useRoomPassword && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-1 pl-6">
                              <label className="block text-[13px] font-semibold text-muted-foreground mb-1.5">
                                设置房间密码
                              </label>
                              <Input
                                type="password"
                                placeholder="设置进入密码"
                                value={roomPassword}
                                onChange={(e) => setRoomPassword(e.target.value)}
                                className="rounded-xl"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Custom Room ID Toggle */}
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          id="useCustomRoomId"
                          checked={useCustomRoomId}
                          onChange={(e) => setUseCustomRoomId(e.target.checked)}
                          className="w-4 h-4 accent-teal-700 dark:accent-teal-400 rounded cursor-pointer"
                        />
                        <label htmlFor="useCustomRoomId" className="text-sm font-medium text-foreground cursor-pointer">
                          使用自定义房间号
                        </label>
                      </div>
                      
                      <AnimatePresence initial={false}>
                        {useCustomRoomId && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-1 pl-6">
                              <label className="block text-[13px] font-semibold text-muted-foreground mb-1.5">
                                自定义房间号
                              </label>
                              <Input
                                type="text"
                                placeholder="输入4-10位字母数字组合"
                                value={customRoomId}
                                onChange={(e) => setCustomRoomId(e.target.value)}
                                className="rounded-xl tabular-nums"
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
                      className="w-full h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl text-sm shadow-sm"
                    >
                      {isLoading ? '创建中...' : '创建房间'}
                    </Button>
                  </CardContent>
                </Card>

                {/* Join Room Card */}
                <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                  <CardHeader className="p-6 sm:p-7 pb-4 border-b border-border/60">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brass-soft text-brass flex items-center justify-center shrink-0 mt-0.5">
                        <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
                      </div>
                      <div className="space-y-1">
                        <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                          加入现有房间
                        </CardTitle>
                        <p className="text-muted-foreground text-sm">
                          直接输入朋友创建房间后获得的房间码加入对局
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 sm:p-7 pt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          房间号
                        </label>
                        <Input
                          type="text"
                          placeholder="输入房间号 (至少4位)"
                          value={roomId}
                          onChange={(e) => setRoomId(e.target.value)}
                          className="font-display text-center tracking-wider tabular-nums rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          密码 (如有)
                        </label>
                        <Input
                          type="password"
                          placeholder="无密码可留空"
                          value={joinPassword}
                          onChange={(e) => setJoinPassword(e.target.value)}
                          className="rounded-xl"
                        />
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => handleJoinRoom()}
                      disabled={isLoading || !name.trim() || !roomId.trim()}
                      className="w-full h-11 bg-foreground hover:bg-foreground/90 text-background font-bold rounded-xl text-sm shadow-sm"
                    >
                      {isLoading ? '加入中...' : '加入房间'}
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Right Column (Available Rooms List) */}
          <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden lg:col-span-5">
            <CardHeader className="p-6 sm:p-7 pb-4 border-b border-border/60">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-subtle border border-border/80 text-foreground flex items-center justify-center shrink-0 mt-0.5">
                    <Users className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="font-display text-xl font-bold tracking-tight text-foreground">
                      可用房间
                    </CardTitle>
                    <p className="text-muted-foreground text-sm">
                      当前等待中、可直接加入的游戏房间
                    </p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {!currentUser ? (
                <div className="text-center py-14 px-4">
                  <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border/70 flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <Lock className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <p className="text-foreground font-semibold mb-1.5 text-sm">请先登录账号</p>
                  <p className="text-[13px] text-muted-foreground">登录账号后方可查看与加入可用房间</p>
                </div>
              ) : isLoadingRooms ? (
                <div className="text-center py-14">
                  <div className="w-8 h-8 border-2 border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-muted-foreground text-[13px]">加载列表数据中...</p>
                </div>
              ) : availableRooms.length > 0 ? (
                <div className="divide-y divide-border/70 max-h-[460px] overflow-y-auto scrollbar-thin -mx-1 px-1">
                  {availableRooms.map((roomItem) => (
                    <div
                      key={roomItem.id}
                      className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-foreground text-sm truncate">{roomItem.name}</h4>
                          {roomItem.isPasswordProtected && (
                            <span className="text-brass shrink-0" title="加密房间">
                              <Lock className="w-3.5 h-3.5" strokeWidth={2.3} />
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-muted-foreground mt-0.5 font-display tabular-nums">
                          ID: #{roomItem.id}
                        </p>
                      </div>
                      
                      <Button
                        onClick={() => handleJoinAvailableRoomClick(roomItem)}
                        size="sm"
                        className="bg-jade hover:bg-jade/90 text-jade-foreground font-semibold rounded-xl px-3.5 shrink-0 flex items-center gap-1"
                      >
                        {roomItem.isPasswordProtected ? <Key className="w-3.5 h-3.5" strokeWidth={2} /> : null}
                        <span>加入</span>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-14 px-4">
                  <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border/70 flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <Users className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <p className="text-foreground font-semibold mb-1.5 text-sm">暂无活跃房间</p>
                  <p className="text-[13px] text-muted-foreground">创建一个新房间开始对局吧！</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Modal: Temporary Password Change */}
      <AnimatePresence>
        {changePasswordOpen && (
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="presentation">
            <motion.div
              id="change-password-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="change-password-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-2xl salon-panel p-6 space-y-4 shadow-2xl"
            >
              <h3 id="change-password-title" className="font-display text-lg font-bold text-foreground">请先修改临时密码</h3>
              <Input type="password" placeholder="当前临时密码" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} autoFocus />
              <Input type="password" placeholder="新密码（至少 7 个字符）" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
              <Button className="w-full bg-jade hover:bg-jade/90 text-jade-foreground" onClick={submitPasswordChange} disabled={!currentPassword || newPassword.length < 7}>保存新密码</Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Password Verification for Protected Rooms */}
      <AnimatePresence>
        {selectedRoomForPassword && (
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="presentation">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="room-password-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="salon-panel rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2.5 text-brass">
                <ShieldCheck className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <h3 id="room-password-title" className="font-display text-lg font-bold text-foreground">
                  该房间受到密码保护
                </h3>
              </div>
              
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                您正在尝试加入房间 <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span> (<span className="tabular-nums">#{selectedRoomForPassword.id}</span>)，请输入房主设置的进入密码：
              </p>

              <div>
                <Input
                  type="password"
                  placeholder="输入房间密码"
                  value={modalPasswordInput}
                  onChange={(e) => setModalPasswordInput(e.target.value)}
                  className="rounded-xl"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleModalPasswordSubmit();
                    }
                  }}
                />
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  onClick={() => setSelectedRoomForPassword(null)}
                  variant="outline"
                  className="flex-1 rounded-xl"
                >
                  取消
                </Button>
                <Button
                  onClick={handleModalPasswordSubmit}
                  className="flex-1 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                >
                  确认验证加入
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
            className="fixed top-4 right-4 bg-destructive text-destructive-foreground px-4 py-3 rounded-xl shadow-2xl z-50 max-w-sm flex items-center gap-2.5 border border-white/15"
          >
            <div className="w-2 h-2 rounded-full bg-white shrink-0"></div>
            <span className="text-[13px] sm:text-sm font-semibold">{error}</span>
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
            className="fixed top-4 right-4 bg-jade text-jade-foreground px-4 py-3 rounded-xl shadow-2xl z-50 max-w-sm flex items-center gap-2.5 border border-white/15"
          >
            <div className="w-2 h-2 rounded-full bg-white shrink-0"></div>
            <span className="text-[13px] sm:text-sm font-semibold">{success}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Footer with Real-time Online Counter */}
      <Footer />
    </div>
  );
}
