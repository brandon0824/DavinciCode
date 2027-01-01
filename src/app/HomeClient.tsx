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
  Bot,
  Sparkles,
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
import {
  CORE_FAQ_ITEMS,
  CORE_FAQ_ITEMS_EN,
  CORE_FAQ_ITEMS_JA,
  CORE_FAQ_ITEMS_KO,
} from '@/lib/seo';
import {
  getLocalizedGuidePath,
  pickLocale,
  translateServerError,
  useLanguage,
} from '@/lib/i18n';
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
  role?: 'player' | 'admin' | 'guest';
  isGuest?: boolean;
  totalGames: number;
  totalWins: number;
  totalLosses: number;
  mustChangePassword?: boolean;
}

export default function HomePage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { lang } = useLanguage();
  const t = <T,>(en: T, zh: T, ko: T, ja: T): T => pickLocale(lang, { en, zh, ko, ja });
  const soloHref = getLocalizedGuidePath('/solo', lang);
  const dailyHref = getLocalizedGuidePath('/daily', lang);
  const rulesHref = getLocalizedGuidePath('/rules', lang);
  const strategyHref = getLocalizedGuidePath('/strategy', lang);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', lang);
  const comparisonHref = getLocalizedGuidePath('/coda-vs-algo', lang);
  const faqItems = pickLocale(lang, {
    en: CORE_FAQ_ITEMS_EN,
    zh: CORE_FAQ_ITEMS,
    ko: CORE_FAQ_ITEMS_KO,
    ja: CORE_FAQ_ITEMS_JA,
  });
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
  const [guestNickname, setGuestNickname] = useState('');
  const [isGuestSubmitting, setIsGuestSubmitting] = useState(false);
  const [upgradeGuestOpen, setUpgradeGuestOpen] = useState(false);
  const [upgradeUsername, setUpgradeUsername] = useState('');
  const [upgradePassword, setUpgradePassword] = useState('');
  const [isUpgradeSubmitting, setIsUpgradeSubmitting] = useState(false);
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
            role: data.user.role || 'player',
            isGuest: Boolean(data.user.isGuest || data.user.role === 'guest'),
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
      setError(
        t(
          'Username and password are required.',
          '用户名和密码不能为空',
          '아이디와 비밀번호를 입력해 주세요.',
          'ユーザー名とパスワードを入力してください。'
        )
      );
      return;
    }
    if (authPassword.trim().length < 7) {
      setError(
        t(
          'Password must be at least 7 characters.',
          '密码长度至少需要7个字符',
          '비밀번호는 최소 7자 이상이어야 합니다.',
          'パスワードは7文字以上で入力してください。'
        )
      );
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
          authTab === 'login'
            ? t(
                `Welcome back, ${userSession.username}!`,
                `欢迎回来，${userSession.username}！`,
                `다시 오신 것을 환영합니다, ${userSession.username}님!`,
                `おかえりなさい、${userSession.username}さん！`
              )
            : t(
                `Account created! Welcome, ${userSession.username}!`,
                `注册成功！欢迎加入，${userSession.username}！`,
                `가입이 완료되었습니다! 환영합니다, ${userSession.username}님!`,
                `アカウント作成完了！ようこそ、${userSession.username}さん！`
              )
        );
        setAuthPassword('');
        if (data.user.mustChangePassword) setChangePasswordOpen(true);
      } else {
        setError(
          data.error
            ? translateServerError(data.error, lang)
            : t('Authentication failed.', '认证失败', '인증에 실패했습니다.', '認証に失敗しました。')
        );
      }
    } catch (err) {
      console.error('认证错误:', err);
      setError(
        t(
          'Network error. Please try again.',
          '网络通信错误，请稍后重试',
          '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
          '通信エラーが発生しました。しばらくしてから再試行してください。'
        )
      );
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsGuestSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: guestNickname.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (response.ok && data.user) {
        const guestSession: UserSession = {
          id: data.user.id,
          username: data.user.username,
          role: 'guest',
          isGuest: true,
          totalGames: data.user.totalGames || 0,
          totalWins: data.user.totalWins || 0,
          totalLosses: data.user.totalLosses || 0,
        };
        setCurrentUser(guestSession);
        setName(guestSession.username);
        sessionStorage.setItem('davinci_user', JSON.stringify(guestSession));
        trackEvent('guest_login', { source: 'lobby' });
        playTileTap();
        setGuestNickname('');
        setSuccess(
          t(
            `Entered as Guest (${guestSession.username})! Create or join a room right away.`,
            `已以游客身份进入（${guestSession.username}），可立即建房或加入牌桌！`,
            `게스트(${guestSession.username})로 입장했습니다! 바로 방을 만들거나 참여할 수 있습니다.`,
            `ゲスト（${guestSession.username}）で参加しました！すぐにルーム作成・参加できます。`
          )
        );
      } else {
        setError(translateServerError(data.error || '创建游客账号失败，请稍后重试', lang));
      }
    } catch (err) {
      console.error('游客登录错误:', err);
      setError(
        t(
          'Network error. Please try again.',
          '网络通信错误，请稍后重试',
          '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
          '通信エラーが発生しました。しばらくしてから再試行してください。'
        )
      );
    } finally {
      setIsGuestSubmitting(false);
    }
  };

  const handleUpgradeGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || upgradePassword.trim().length < 7) {
      setError(
        t(
          'New password must be at least 7 characters.',
          '新密码至少需要 7 个字符',
          '새 비밀번호는 최소 7자 이상이어야 합니다.',
          '新しいパスワードは7文字以上で入力してください。'
        )
      );
      return;
    }

    setIsUpgradeSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/auth/upgrade-guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newPassword: upgradePassword.trim(),
          newUsername: upgradeUsername.trim() || currentUser.username,
        }),
      });
      const data = await response.json();
      if (response.ok && data.user) {
        const upgradedSession: UserSession = {
          id: data.user.id,
          username: data.user.username,
          role: 'player',
          isGuest: false,
          totalGames: data.user.totalGames || 0,
          totalWins: data.user.totalWins || 0,
          totalLosses: data.user.totalLosses || 0,
        };
        setCurrentUser(upgradedSession);
        setName(upgradedSession.username);
        sessionStorage.setItem('davinci_user', JSON.stringify(upgradedSession));
        trackEvent('guest_upgrade');
        setUpgradeGuestOpen(false);
        setUpgradePassword('');
        setSuccess(
          t(
            `Account saved! ${upgradedSession.username} now qualifies for the global leaderboard.`,
            `已成功转为正式账号（${upgradedSession.username}），战绩已保留并开启全服榜资格！`,
            `정식 계정(${upgradedSession.username})으로 전환되었습니다! 전적이 유지되며 전체 랭킹에 집계됩니다.`,
            `正式アカウント（${upgradedSession.username}）へ移行しました！戦績が保持されランキング対象になります。`
          )
        );
      } else {
        setError(translateServerError(data.error || '升级为正式账号失败', lang));
      }
    } catch (err) {
      console.error('升级游客账号错误:', err);
      setError(
        t(
          'Network error. Please try again.',
          '网络通信错误，请稍后重试',
          '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
          '通信エラーが発生しました。しばらくしてから再試行してください。'
        )
      );
    } finally {
      setIsUpgradeSubmitting(false);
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
      setSuccess(
        t(
          'Password updated. Please sign in with your new password.',
          '密码已更新，请使用新密码重新登录',
          '비밀번호가 변경되었습니다. 새 비밀번호로 다시 로그인해 주세요.',
          'パスワードを更新しました。新しいパスワードで再ログインしてください。'
        )
      );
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
    setSuccess(
      t(
        'Signed out successfully.',
        '已成功退出登录',
        '로그아웃되었습니다.',
        'ログアウトしました。'
      )
    );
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
      setError(
        t(
          'Please sign in or register first to create a room.',
          '请先在上方注册或登录账号，登录后方可创建房间！',
          '방을 만들려면 먼저 로그인하거나 회원가입해 주세요.',
          'ルームを作成するには、先にログインまたは新規登録してください。'
        )
      );
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        t(
          'The admin account is reserved for server management and cannot create or join games.',
          '管理员账号 (admin) 专用于全服数据管理，无建房与切局对战权限！',
          '관리자(admin) 계정은 서버 관리 전용이며 방 생성 및 게임 참여가 불가합니다.',
          '管理者アカウント(admin)は管理専用のため、ルーム作成や対局には参加できません。'
        )
      );
      return;
    }

    if (!validateUsername(name)) {
      setError(
        t(
          'Invalid username (1–20 characters: letters, numbers, underscores, or Chinese).',
          '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）',
          '올바르지 않은 아이디입니다 (1~20자, 영문·숫자·밑줄·한중일 문자 지원).',
          'ユーザー名の形式が不正です（1〜20文字、英数字・アンダースコア等）。'
        )
      );
      return;
    }
    if (!validateRoomName(roomName)) {
      setError(
        t(
          'Room name must be 1–50 characters.',
          '房间名格式不正确（1-50个字符）',
          '방 이름은 1~50자 이내여야 합니다.',
          'ルーム名は1〜50文字で入力してください。'
        )
      );
      return;
    }

    if (useRoomPassword && !roomPassword.trim()) {
      setError(
        t(
          'Enter a room password or uncheck password protection.',
          '请输入房间密码或取消勾选密码设定',
          '방 비밀번호를 입력하거나 비밀번호 보호 체크를 해제해 주세요.',
          'ルームパスワードを入力するか、パスワード保護のチェックを外してください。'
        )
      );
      return;
    }

    if (useCustomRoomId && customRoomId.trim()) {
      if (customRoomId.length < 4 || customRoomId.length > 10) {
        setError(
          t(
            'Custom room code must be 4–10 characters.',
            '自定义房间号长度应为4-10个字符',
            '사용자 지정 방 코드는 4~10자여야 합니다.',
            'カスタムルーム番号は4〜10文字で入力してください。'
          )
        );
        return;
      }
      if (!/^[a-zA-Z0-9]+$/.test(customRoomId)) {
        setError(
          t(
            'Custom room code may contain only letters and numbers.',
            '自定义房间号只能包含字母和数字',
            '사용자 지정 방 코드는 영문자와 숫자만 사용할 수 있습니다.',
            'カスタムルーム番号は半角英数字のみ使用できます。'
          )
        );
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
        setSuccess(
          t(
            `Room created! Code: #${data.roomId}`,
            `房间创建成功！房间号: ${data.roomId}`,
            `방이 생성되었습니다! 코드: #${data.roomId}`,
            `ルームを作成しました！番号: #${data.roomId}`
          )
        );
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
      setError(
        t(
          'Network error. Please try again.',
          '网络错误，请重试',
          '네트워크 오류가 발생했습니다. 다시 시도해 주세요.',
          '通信エラーが発生しました。再試行してください。'
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async (directPassword?: string) => {
    if (!currentUser || !currentUser.username) {
      setError(
        t(
          'Please sign in or register first to join a room.',
          '请先在上方注册或登录账号，登录后方可加入房间！',
          '방에 입장하려면 먼저 로그인하거나 회원가입해 주세요.',
          'ルームに参加するには、先にログインまたは新規登録してください。'
        )
      );
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        t(
          'The admin account is reserved for server management and cannot join games.',
          '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！',
          '관리자(admin) 계정은 서버 관리 전용이며 게임 방에 참여할 수 없습니다.',
          '管理者アカウント(admin)は管理専用のため、対局に参加できません。'
        )
      );
      return;
    }

    if (!validateUsername(name)) {
      setError(
        t(
          'Invalid username (1–20 characters: letters, numbers, underscores, or Chinese).',
          '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）',
          '올바르지 않은 아이디입니다 (1~20자, 영문·숫자·밑줄·한중일 문자 지원).',
          'ユーザー名の形式が不正です（1〜20文字、英数字・アンダースコア等）。'
        )
      );
      return;
    }
    if (!roomId.trim() || roomId.trim().length < 4) {
      setError(
        t(
          'Room code must be at least 4 characters.',
          '房间号格式不正确（至少需要4个字符）',
          '방 코드는 최소 4자 이상이어야 합니다.',
          'ルーム番号は4文字以上で入力してください。'
        )
      );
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
        setSuccess(
          t('Joined the room!', '加入房间成功！', '방에 입장했습니다!', 'ルームに参加しました！')
        );
        setTimeout(() => {
          router.push(`/room/${roomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(
          data.error
            ? translateServerError(data.error, lang)
            : t(
                'Failed to join. Check the room code and password.',
                '加入房间失败，请检查房间号与密码',
                '방 입장에 실패했습니다. 방 코드와 비밀번호를 확인해 주세요.',
                '参加に失敗しました。ルーム番号とパスワードをご確認ください。'
              )
        );
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError(
        t(
          'Network error. Please try again.',
          '网络错误，请重试',
          '네트워크 오류가 발생했습니다. 다시 시도해 주세요.',
          '通信エラーが発生しました。再試行してください。'
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinAvailableRoomClick = (roomItem: Room) => {
    if (!currentUser || !currentUser.username) {
      setError(
        t(
          'Please sign in or register first to enter a room.',
          '请先在上方注册或登录账号，登录后方可进入房间！',
          '방에 들어가려면 먼저 로그인하거나 회원가입해 주세요.',
          'ルームに入るには、先にログインまたは新規登録してください。'
        )
      );
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        t(
          'The admin account is reserved for server management and cannot join games.',
          '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！',
          '관리자(admin) 계정은 서버 관리 전용이며 게임 방에 참여할 수 없습니다.',
          '管理者アカウント(admin)は管理専用のため、対局に参加できません。'
        )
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
      setError(
        t(
          'Please sign in or register first to enter a room.',
          '请先在上方注册或登录账号，登录后方可进入房间！',
          '방에 들어가려면 먼저 로그인하거나 회원가입해 주세요.',
          'ルームに入るには、先にログインまたは新規登録してください。'
        )
      );
      return;
    }

    if (!selectedRoomForPassword) return;
    if (!modalPasswordInput.trim()) {
      setError(
        t(
          'Please enter the room password.',
          '请输入房间密码',
          '방 비밀번호를 입력해 주세요.',
          'ルームのパスワードを入力してください。'
        )
      );
      return;
    }

    await executeJoinRoom(selectedRoomForPassword.id, modalPasswordInput.trim());
    setSelectedRoomForPassword(null);
  };

  const executeJoinRoom = async (targetRoomId: string, pass?: string) => {
    if (!currentUser || !currentUser.username) {
      setError(
        t(
          'Please sign in or register first to enter a room.',
          '请先在上方注册或登录账号，登录后方可进入房间！',
          '방에 들어가려면 먼저 로그인하거나 회원가입해 주세요.',
          'ルームに入るには、先にログインまたは新規登録してください。'
        )
      );
      return;
    }

    if (currentUser.username === 'admin') {
      setError(
        t(
          'The admin account is reserved for server management and cannot join games.',
          '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！',
          '관리자(admin) 계정은 서버 관리 전용이며 게임 방에 참여할 수 없습니다.',
          '管理者アカウント(admin)は管理専用のため、対局に参加できません。'
        )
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
        setSuccess(
          t('Joined the room!', '加入房间成功！', '방에 입장했습니다!', 'ルームに参加しました！')
        );
        setTimeout(() => {
          router.push(`/room/${targetRoomId}?name=${encodeURIComponent(currentUser.username)}`);
        }, 600);
      } else {
        setError(translateServerError(data.error || '加入房间失败', lang));
      }
    } catch (err) {
      console.error('加入房间错误:', err);
      setError(
        t(
          'Network error. Please try again.',
          '网络错误，请重试',
          '네트워크 오류가 발생했습니다. 다시 시도해 주세요.',
          '通信エラーが発生しました。再試行してください。'
        )
      );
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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 2xl:gap-5 min-w-0">
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 lg:shrink-0">
              <BrandMark className="w-8 h-8 xl:w-9 xl:h-9 shrink-0" />
              <span className="font-display text-base sm:text-lg 2xl:text-xl font-bold tracking-tight text-foreground truncate lg:overflow-visible whitespace-nowrap">
                {pickLocale(lang, {
                  en: <>Da Vinci Code</>,
                  zh: (
                    <>
                      达芬奇密码
                      {!currentUser && (
                        <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                          Da Vinci Code
                        </span>
                      )}
                    </>
                  ),
                  ko: (
                    <>
                      다빈치 코드
                      {!currentUser && (
                        <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                          Da Vinci Code
                        </span>
                      )}
                    </>
                  ),
                  ja: (
                    <>
                      アルゴ
                      {!currentUser && (
                        <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                          ダ・ヴィンチ・コード
                        </span>
                      )}
                    </>
                  ),
                })}
              </span>
            </Link>

            <nav
              aria-label={t('Primary navigation', '主导航', '주 메뉴', 'メインナビゲーション')}
              className="hidden lg:flex items-center gap-0.5 2xl:gap-1 shrink-0"
            >
              <Link
                href={soloHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-jade hover:bg-jade-soft/75 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>{t('vs AI', 'AI 陪练', 'AI 대전', 'AI対戦')}</span>
              </Link>
              <Link
                href={dailyHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-brass hover:bg-brass-soft/65 transition-colors whitespace-nowrap shrink-0"
              >
                {t('Daily', '每日一题', '데일리', 'デイリー')}
              </Link>
              <Link
                href={rulesHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                {t('Rules', '规则', '규칙', 'ルール')}
              </Link>
              <Link
                href={strategyHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                {t('Strategy', '攻略', '공략', '戦略')}
              </Link>
              <Link
                href={puzzlesHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                {t('Puzzles', '题库', '문제집', '問題集')}
              </Link>
              <Link
                href={comparisonHref}
                className="px-2 2xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                {t('Coda vs Algo', '版本对比', '버전 비교', 'バージョン比較')}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {currentUser && (
              <>
                {/* Desktop inline player stats */}
                <div
                  className="hidden md:flex items-center gap-1.5 xl:gap-2 bg-surface-subtle/85 border border-border px-2.5 py-1.5 rounded-xl shrink-0"
                  title={t(
                    `${currentUser.username} · ${currentUser.totalGames}G · WR ${winRate}%`,
                    `${currentUser.username} · ${currentUser.totalGames}场 · 胜率 ${winRate}%`,
                    `${currentUser.username} · ${currentUser.totalGames}판 · 승률 ${winRate}%`,
                    `${currentUser.username} · ${currentUser.totalGames}戦 · 勝率 ${winRate}%`
                  )}
                >
                  <span className="w-6 h-6 rounded-md bg-jade-soft text-jade flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" strokeWidth={2.3} />
                  </span>
                  <span className="text-[13px] font-bold text-foreground max-w-[68px] xl:max-w-[84px] 2xl:max-w-[112px] truncate">
                    {currentUser.username}
                  </span>
                  {(currentUser.isGuest || currentUser.role === 'guest') && (
                    <span className="hidden md:inline lg:hidden xl:inline px-1.5 py-0.5 rounded-md bg-brass-soft text-brass text-[10px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0">
                      {t('Guest', '游客', '게스트', 'ゲスト')}
                    </span>
                  )}
                  <span className="hidden md:inline lg:hidden xl:inline text-border">|</span>
                  <span className="hidden md:inline lg:hidden xl:inline text-[13px] text-muted-foreground tabular-nums whitespace-nowrap">
                    {pickLocale(lang, {
                      en: (
                        <>
                          {currentUser.totalGames}G ·{' '}
                          <strong className="text-brass font-semibold">WR {winRate}%</strong>
                        </>
                      ),
                      zh: (
                        <>
                          {currentUser.totalGames}场 ·{' '}
                          <strong className="text-brass font-semibold">胜率 {winRate}%</strong>
                        </>
                      ),
                      ko: (
                        <>
                          {currentUser.totalGames}판 ·{' '}
                          <strong className="text-brass font-semibold">승률 {winRate}%</strong>
                        </>
                      ),
                      ja: (
                        <>
                          {currentUser.totalGames}戦 ·{' '}
                          <strong className="text-brass font-semibold">勝率 {winRate}%</strong>
                        </>
                      ),
                    })}
                  </span>
                </div>

                {(currentUser.isGuest || currentUser.role === 'guest') && (
                  <Button
                    onClick={() => {
                      setUpgradeUsername(currentUser.username);
                      setUpgradePassword('');
                      setUpgradeGuestOpen(true);
                    }}
                    size="sm"
                    className="hidden md:inline-flex h-9 w-9 xl:w-auto px-0 xl:px-2.5 2xl:px-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[13px] font-bold rounded-xl whitespace-nowrap shrink-0"
                    title={t('Save Account', '转为正式账号', '정식 계정 전환', '正式登録へ')}
                    aria-label={t('Save Account', '转为正式账号', '정식 계정 전환', '正式登録へ')}
                  >
                    <Sparkles className="w-3.5 h-3.5 xl:mr-1.5 shrink-0" />
                    <span className="hidden xl:inline">
                      {t('Save Account', '转为正式账号', '정식 계정 전환', '正式登録へ')}
                    </span>
                  </Button>
                )}

                {currentUser.username === 'admin' && (
                  <Button
                    onClick={() => router.push('/admin')}
                    size="sm"
                    className="h-9 px-2.5 sm:px-3 bg-brass hover:bg-brass/90 text-brass-foreground text-[13px] font-bold rounded-xl whitespace-nowrap shrink-0"
                    title={t('Open Admin Dashboard', '进入管理员全服控制台', '관리자 콘솔 열기', '管理コンソールを開く')}
                    aria-label={t('Open Admin Dashboard', '进入管理员全服控制台', '관리자 콘솔 열기', '管理コンソールを開く')}
                  >
                    <Crown className="w-4 h-4 sm:mr-1.5 fill-current shrink-0" />
                    <span className="hidden sm:inline">{t('Admin', '管理后台', '관리자', '管理')}</span>
                  </Button>
                )}

                {!(currentUser.isGuest || currentUser.role === 'guest') && (
                  <Link
                    href="/stats"
                    className="hidden md:inline-flex items-center justify-center h-9 w-9 xl:w-auto px-0 xl:px-2.5 2xl:px-3 text-[13px] font-semibold rounded-xl border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors whitespace-nowrap shrink-0"
                    title={t('View Stats & Global Leaderboard', '查看战绩明细与胜率排行榜', '전적 및 전체 승률 랭킹 보기', '戦績と全体勝率ランキングを見る')}
                    aria-label={t('View Stats & Global Leaderboard', '查看战绩明细与胜率排行榜', '전적 및 전체 승률 랭킹 보기', '戦績と全体勝率ランキングを見る')}
                  >
                    <Trophy className="w-4 h-4 xl:mr-1.5 text-brass shrink-0" />
                    <span className="hidden xl:inline">{t('Leaderboard', '战绩榜', '전적', '戦績')}</span>
                  </Link>
                )}

                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-xl shrink-0"
                  title={t('Sign Out', '退出登录', '로그아웃', 'ログアウト')}
                  aria-label={t('Sign Out', '退出登录', '로그아웃', 'ログアウト')}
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
              title={
                soundMuted
                  ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                  : t('Mute Sound', '关闭音效', '효과음 끄기', '効果音オフ')
              }
              aria-label={
                soundMuted
                  ? t('Unmute Sound', '开启音效', '효과음 켜기', '効果音オン')
                  : t('Mute Sound', '关闭音效', '효과음 끄기', '効果音オフ')
              }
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
              title={
                theme === 'light'
                  ? t('Dark Mode', '切换深色模式', '다크 모드', 'ダークモード')
                  : t('Light Mode', '切换浅色模式', '라이트 모드', 'ライトモード')
              }
              aria-label={
                theme === 'light'
                  ? t('Dark Mode', '切换深色模式', '다크 모드', 'ダークモード')
                  : t('Light Mode', '切换浅色模式', '라이트 모드', 'ライトモード')
              }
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
              {t(
                'Da Vinci Code Online',
                '《达芬奇密码》在线对战',
                '다빈치 코드 온라인',
                'アルゴ（ダ・ヴィンチ・コード）オンライン'
              )}
            </h1>
            <p className="text-[13px] sm:text-base text-muted-foreground leading-snug sm:leading-relaxed max-w-xl">
              {t(
                'Free 2–4 player deduction board game (Coda / Algo). Tiles sort strictly ascending with Black left of White on ties — crack every opponent’s hidden code.',
                '免费 2–4 人实时在线黑白数字推理桌游（Coda / Algo）。手牌严格升序且同号黑左白右，含双百搭（-），推理揭开所有对手的暗牌。',
                '무료 2~4인 실시간 흑백 숫자 추리 보드게임(Coda / Algo). 오름차순과 동수 흑좌·백우 규칙, 쌍조커(-)로 상대의 비밀 코드를 모두 간파하세요.',
                '無料の2〜4人リアルタイム白黒数字推理ボードゲーム（Algo / Coda）。昇順・同数字黒左白右ルールと双ジョーカー(-)で相手の伏せカードをすべて暴こう。'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
              <Link
                href={soloHref}
                onClick={() => playTileTap()}
                className="inline-flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-[13px] sm:text-sm shadow-[0_1px_2px_rgba(12,24,22,0.2),0_10px_24px_-12px_hsl(var(--jade)/0.55)] transition-colors"
              >
                <Bot className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    'Play Solo vs AI (No Sign-In)',
                    '单人 AI 陪练（免登录秒开）',
                    '혼자하기 AI 대전 (로그인 불필요)',
                    '一人プレイ AI対戦（登録不要）'
                  )}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href={dailyHref}
                className="inline-flex items-center gap-1.5 h-10 sm:h-11 px-3.5 sm:px-4 rounded-xl border border-brass/50 bg-brass-soft/35 hover:bg-brass-soft/65 text-foreground font-semibold text-[13px] sm:text-sm transition-colors"
              >
                <span>{t('Daily Puzzle', '每日一题', '데일리 퍼즐', 'デイリーパズル')}</span>
              </Link>
              <Link
                href={rulesHref}
                className="inline-flex items-center gap-1.5 h-10 sm:h-11 px-3.5 sm:px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-[13px] sm:text-sm transition-colors"
              >
                <span>{t('3-Min Rules', '3 分钟规则', '3분 공식 규칙', '3分ルール')}</span>
              </Link>
            </div>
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
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm font-bold text-foreground truncate">
                    {currentUser.username}
                  </span>
                  {(currentUser.isGuest || currentUser.role === 'guest') && (
                    <span className="px-1.5 py-0.5 rounded bg-brass-soft text-brass text-[10px] font-bold shrink-0">
                      {t('Guest', '游客', '게스트', 'ゲスト')}
                    </span>
                  )}
                </div>
                <div className="text-[12.5px] text-muted-foreground tabular-nums truncate">
                  {pickLocale(lang, {
                    en: (
                      <>
                        {currentUser.totalGames} games ·{' '}
                        <span className="text-brass font-semibold">Win Rate {winRate}%</span>
                      </>
                    ),
                    zh: (
                      <>
                        {currentUser.totalGames} 场对局 ·{' '}
                        <span className="text-brass font-semibold">胜率 {winRate}%</span>
                      </>
                    ),
                    ko: (
                      <>
                        {currentUser.totalGames}판 ·{' '}
                        <span className="text-brass font-semibold">승률 {winRate}%</span>
                      </>
                    ),
                    ja: (
                      <>
                        {currentUser.totalGames}戦 ·{' '}
                        <span className="text-brass font-semibold">勝率 {winRate}%</span>
                      </>
                    ),
                  })}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(currentUser.isGuest || currentUser.role === 'guest') && (
                <Button
                  onClick={() => {
                    setUpgradeUsername(currentUser.username);
                    setUpgradePassword('');
                    setUpgradeGuestOpen(true);
                  }}
                  size="sm"
                  className="rounded-xl h-9 px-2.5 bg-brass hover:bg-brass/90 text-brass-foreground text-xs font-bold shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  {t('Save', '转正', '전환', '登録')}
                </Button>
              )}
              {!(currentUser.isGuest || currentUser.role === 'guest') && (
                <Button
                  onClick={() => router.push('/stats')}
                  variant="outline"
                  size="sm"
                  className="rounded-xl h-9 px-3 text-[13px] shrink-0"
                >
                  <Trophy className="w-3.5 h-3.5 mr-1 text-brass" />
                  {t('Stats', '战绩', '전적', '戦績')}
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Mobile / Tablet Portrait Section Switcher when logged in (< lg) */}
        {currentUser && (
          <div
            role="tablist"
            aria-label={t('Lobby view switcher', '大厅视图切换', '로비 보기 전환', 'ロビー表示切替')}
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
              <span className="truncate">{t('Create / Join', '创建 / 加入房间', '방 만들기 / 입장', '作成 / 参加')}</span>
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
                {t(
                  `Tables (${availableRooms.length})`,
                  `大厅牌桌 (${availableRooms.length})`,
                  `열린 방 (${availableRooms.length})`,
                  `公開ルーム (${availableRooms.length})`
                )}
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
                      {authTab === 'login'
                        ? t('Player Sign In', '玩家登录', '플레이어 로그인', 'プレイヤーログイン')
                        : t('Create Player Account', '创建玩家账号', '플레이어 계정 만들기', 'アカウント新規作成')}
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {authTab === 'login'
                        ? t(
                            'Sign in to sync match history and global leaderboard stats',
                            '登录后自动同步对局记录与全服胜率排行',
                            '로그인하면 대국 전적과 전체 승률 랭킹이 자동 동기화됩니다',
                            'ログインすると戦績履歴と全体勝率ランキングが自動同期されます'
                          )
                        : t(
                            'Pick your player handle — your password is encrypted with bcrypt',
                            '注册专属玩家昵称，密码将加密保存',
                            '플레이어 닉네임을 정하세요 — 비밀번호는 안전하게 암호화됩니다',
                            'プレイヤー名を設定してください — パスワードは安全に暗号化保存されます'
                          )}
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
                      <span>{t('Sign In', '登录账号', '로그인', 'ログイン')}</span>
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
                      <span>{t('Register', '注册账号', '회원가입', '新規登録')}</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="auth-username" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        {t('Username', '用户名', '아이디', 'ユーザー名')}
                      </label>
                      <Input
                        id="auth-username"
                        type="text"
                        placeholder={t(
                          '1–20 characters (letters, numbers, underscore)',
                          '1-20个字符（中文、英文、数字、下划线）',
                          '1~20자 (영문, 숫자, 밑줄, 한글·한자)',
                          '1〜20文字（英数字・アンダースコア・日本語等）'
                        )}
                        value={authUsername}
                        onChange={(e) => setAuthUsername(e.target.value)}
                        autoComplete="username"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-password" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                        {t('Password', '密码', '비밀번호', 'パスワード')}
                      </label>
                      <div className="relative">
                        <Input
                          id="auth-password"
                          type={showAuthPassword ? 'text' : 'password'}
                          placeholder={t('At least 7 characters', '至少7个字符', '최소 7자 이상', '7文字以上')}
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAuthPassword(!showAuthPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-2 flex items-center justify-center rounded-lg"
                          title={
                            showAuthPassword
                              ? t('Hide password', '隐藏密码', '비밀번호 숨기기', 'パスワードを隠す')
                              : t('Show password', '显示密码', '비밀번호 표시', 'パスワードを表示')
                          }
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
                      {isAuthSubmitting
                        ? authTab === 'login'
                          ? t('Signing in...', '登录中...', '로그인 중...', 'ログイン中...')
                          : t('Creating account...', '注册中...', '가입 중...', '登録中...')
                        : authTab === 'login'
                          ? t('Sign In', '立即登录', '로그인', 'ログイン')
                          : t('Create Account & Play', '创建并登录账号', '가입하고 플레이', '登録してプレイ')}
                    </Button>
                  </form>

                  {/* One-Click Guest Play Divider & Fast Entry */}
                  <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <span className="w-full border-t border-border/75" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase tracking-wider">
                      <span className="bg-surface px-3 text-muted-foreground font-semibold">
                        {t('or play instantly', '或免注册一键试玩', '또는 바로 시작하기', 'または登録なしで遊ぶ')}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Input
                      type="text"
                      placeholder={t(
                        'Optional guest nickname (auto-generated if blank)',
                        '可选游客昵称（留空将自动生成）',
                        '선택 닉네임 (비워 두면 자동 생성)',
                        '任意のゲスト名（空欄なら自動生成）'
                      )}
                      value={guestNickname}
                      onChange={(e) => setGuestNickname(e.target.value)}
                      maxLength={20}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleGuestLogin();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isGuestSubmitting}
                      onClick={handleGuestLogin}
                      className="w-full h-11 rounded-xl border-jade/45 hover:border-jade hover:bg-jade-soft/50 text-foreground font-bold text-sm"
                    >
                      <Users className="w-4 h-4 mr-2 text-jade" />
                      {isGuestSubmitting
                        ? t('Entering as Guest...', '正在创建游客会话...', '게스트 입장 중...', 'ゲスト参加中...')
                        : t(
                            'Continue as Guest (Create or Join Rooms)',
                            '一键游客试玩（可建房 / 加入房间）',
                            '게스트로 바로 시작 (방 만들기·입장 가능)',
                            'ゲストですぐ始める（ルーム作成・参加OK）'
                          )}
                    </Button>
                    <p className="text-[11.5px] text-muted-foreground text-center leading-relaxed">
                      {t(
                        'Guests can host & join live rooms immediately. Upgrade anytime with a password to join the leaderboard.',
                        '游客可直接创建或加入联机房间，随时补设密码转为永久账号并开启全服榜资格。',
                        '게스트도 즉시 방을 만들고 입장할 수 있으며, 원할 때 비밀번호만 추가해 정식 계정으로 전환할 수 있습니다.',
                        'ゲストでも即時ルーム作成・対戦可能。パスワード設定だけでいつでも正式アカウントへ移行できます。'
                      )}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Unified Action Console with Segmented Create / Join Toggle */
              <Card className="salon-panel rounded-2xl border-border/90 overflow-hidden">
                <CardHeader className="p-5 sm:p-7 pb-5 border-b border-border/60">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="font-display text-xl font-bold leading-none tracking-tight text-foreground">
                        {lobbyActionTab === 'create'
                          ? t('Create a Game Room', '创建对局房间', '게임 방 만들기', '対戦ルームを作成')
                          : t('Join by Room Code', '输入房间号加入', '방 코드로 입장', 'ルーム番号で参加')}
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        {lobbyActionTab === 'create'
                          ? t(
                              '2–4 players per table with optional password lock',
                              '支持 2 至 4 人同桌竞技，可设置密码保护',
                              '2~4인 실시간 대국, 비공개 비밀번호 설정 가능',
                              '2〜4人対戦対応・パスワード保護も設定可能'
                            )
                          : t(
                              'Enter a friend’s room code to take a seat',
                              '输入好友分享的房间号即可直接入座',
                              '친구가 공유한 방 코드를 입력해 바로 착석하세요',
                              '友達から共有されたルーム番号を入力して参加'
                            )}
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
                      <span>{t('Create Room', '创建房间', '방 만들기', 'ルーム作成')}</span>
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
                      <span>{t('Join Room', '加入房间', '방 입장', 'ルーム参加')}</span>
                    </button>
                  </div>
                </CardHeader>

                <CardContent className="p-5 sm:p-7 pt-5">
                  {lobbyActionTab === 'create' ? (
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="create-room-name" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                          {t('Room Name', '房间名称', '방 이름', 'ルーム名')}
                        </label>
                        <Input
                          id="create-room-name"
                          type="text"
                          placeholder={t(
                            'Name your table, e.g. Midnight Deduction',
                            '给牌桌起个名字，例如：午夜推理局',
                            '방 이름을 입력하세요 (예: 심야 추리방)',
                            'ルーム名を入力（例：深夜アルゴ卓）'
                          )}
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
                          <span>
                            {t(
                              'Protect room with a password',
                              '设置房间密码（防陌生人打扰）',
                              '방 비밀번호 설정 (비공개 방)',
                              'ルームにパスワードを設定（非公開）'
                            )}
                          </span>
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
                                  placeholder={t('Enter room password', '输入进入密码', '입장 비밀번호 입력', '入室パスワードを入力')}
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
                          <span>
                            {t(
                              'Custom room code (4–10 letters/numbers)',
                              '自定义房间号（4-10位字母数字）',
                              '사용자 지정 방 코드 (영문·숫자 4~10자)',
                              'カスタムルーム番号（半角英数字4〜10文字）'
                            )}
                          </span>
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
                                  placeholder={t('e.g. 8888 or CODE01', '例如：8888 或 CODE01', '예: 8888 또는 CODE01', '例：8888 または CODE01')}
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
                        {isLoading
                          ? t('Creating...', '创建中...', '생성 중...', '作成中...')
                          : t('Create & Enter Table', '创建并进入牌桌', '방 만들고 입장하기', '作成して入室する')}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="join-room-code" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            {t('Room Code', '房间号', '방 코드', 'ルーム番号')}
                          </label>
                          <Input
                            id="join-room-code"
                            type="text"
                            placeholder={t('At least 4 characters', '输入至少4位房间号', '4자 이상 방 코드 입력', '4文字以上の番号を入力')}
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            className="font-display tracking-wider tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="join-room-password" className="block text-[13px] font-semibold text-foreground/85 mb-1.5">
                            {t('Password (if private)', '密码（如有）', '비밀번호 (비공개 방)', 'パスワード（任意）')}
                          </label>
                          <Input
                            id="join-room-password"
                            type="password"
                            placeholder={t('Leave blank if public', '公开房间可留空', '공개 방이면 비워 두세요', '公開ルームなら空欄')}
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
                        {isLoading
                          ? t('Joining...', '加入中...', '입장 중...', '参加中...')
                          : t('Join Table Now', '立即加入牌桌', '지금 입장하기', '今すぐ参加する')}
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
                    {t('Core Deduction Rules', '核心推理规则', '핵심 추리 규칙', '基本推理ルール')}
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    {t(
                      'Learn classic Da Vinci Code in 3 minutes',
                      '三分钟上手经典桌游《达芬奇密码》',
                      '3분 만에 익히는 다빈치 코드 핵심 규칙',
                      '3分でわかるアルゴ（ダ・ヴィンチ・コード）'
                    )}
                  </p>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-5 text-sm">
                  {/* Rule 1: Strict ascending with mini tile example */}
                  <div className="space-y-2.5 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">
                      {t(
                        'Strict Ascending · Black Left of White',
                        '严格升序 · 同号黑在白左',
                        '오름차순 정렬 · 동수 흑좌 백우',
                        '昇順ルール・同数字は黒が左'
                      )}
                    </div>
                    <div
                      aria-label={t(
                        'Ordering example: Black 2 < White 2 < Black 5',
                        '排序示例：黑 2 小于 白 2 小于 黑 5',
                        '정렬 예시: 검은색 2 < 흰색 2 < 검은색 5',
                        '並び例：黒2 < 白2 < 黒5'
                      )}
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
                      {t(
                        'Tiles 0–11 sort from lowest to highest. On equal numbers, Black always sits to the left of White.',
                        '黑白各 0-11 按从小到大排成一排，数字相同时黑牌永远排在白牌左侧。',
                        '검은색·흰색 0~11 타일은 왼쪽부터 오름차순으로 정렬되며, 같은 숫자일 때는 항상 검은색 타일이 흰색 타일 왼쪽에 놓입니다.',
                        '黒・白の0〜11は左から小さい順に並び、同じ数字なら必ず黒カードが白カードの左に置かれます。'
                      )}
                    </p>
                  </div>

                  {/* Rule 2: Draw / Guess / Chain or Stop */}
                  <div className="space-y-2.5 pb-4 border-b border-border/60">
                    <div className="font-bold text-foreground">
                      {t(
                        'Draw · Deduce · Chain or Pass',
                        '摸牌推理 · 连猜或收手',
                        '가져오기 · 추리 · 연속 추리 / 차례 넘기기',
                        '引く・アタック・連続アタック／ステイ'
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-xl bg-surface-subtle/75 border border-border/65 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <Layers className="w-4 h-4 text-foreground/80" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-foreground leading-tight">
                          {t('Draw Tile', '任选摸牌', '타일 가져오기', 'カードを引く')}
                        </span>
                      </div>
                      <div className="rounded-xl bg-jade-soft/65 border border-jade/25 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <Crosshair className="w-4 h-4 text-jade" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-jade leading-tight">
                          {t('Call Value', '指认猜数', '숫자 추리', '数字を推理')}
                        </span>
                      </div>
                      <div className="rounded-xl bg-brass-soft/65 border border-brass/30 px-2 py-2.5 flex flex-col items-center text-center gap-1.5">
                        <RotateCcw className="w-4 h-4 text-brass" strokeWidth={2} />
                        <span className="text-[12px] font-semibold text-brass leading-tight">
                          {t('Chain / Pass', '连猜/收手', '연속 / 넘기기', '連続 / ステイ')}
                        </span>
                      </div>
                    </div>
                    <p className="text-muted-foreground leading-relaxed text-[13px]">
                      {t(
                        'Hit to keep guessing or pass safely; miss and you must reveal your newly drawn tile.',
                        '猜中可继续追击或结束回合；猜错须公开本轮刚摸的牌。',
                        '추리에 성공하면 연속 추리하거나 차례를 넘길 수 있으며, 틀리면 방금 가져온 타일을 공개합니다.',
                        '的中すれば連続アタックかステイを選択。外れると引いたカードを公開します。'
                      )}
                    </p>
                  </div>

                  {/* Rule 3: Golden wildcard tile */}
                  <div className="space-y-2.5">
                    <div className="font-bold text-foreground">
                      {t(
                        'Wildcards (-) · Break the Sequence',
                        '百搭暗牌 · 自由迷阵',
                        '조커(-) · 자유 배치 심리전',
                        'ジョーカー(-)・自由配置ブラフ'
                      )}
                    </div>
                    <div className="flex items-center gap-3.5 rounded-xl bg-surface-subtle/55 border border-border/65 p-3">
                      <div className="shrink-0 flex items-center gap-1.5" aria-hidden="true">
                        <GameTile color="black" value={-1} isOwn size="xs" showCornerSuit={false} />
                        <GameTile color="white" value={-1} isOwn size="xs" showCornerSuit={false} />
                      </div>
                      <p className="text-muted-foreground leading-relaxed text-[13px] min-w-0">
                        {t(
                          'Place the 2 golden wildcards (-) in any gap to throw off opponents. Last player with a hidden tile wins.',
                          '2 张镀金百搭牌（-）可自由插入手牌任意缝隙，扰乱对手判断；最后保留暗牌者获胜。',
                          '검은색·흰색 조커(-) 2장은 어느 틈에나 자유롭게 끼워 넣어 상대를 교란할 수 있습니다. 끝까지 비공개 타일을 지킨 최후의 1인이 승리합니다.',
                          '黒白2枚のジョーカー(-)は好きな隙間に差し込んで相手を欺けます。最後まで伏せカードを守り抜いた人が勝者です。'
                        )}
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
                        {t('Open Tables', '大厅牌桌', '대기 중인 방', '公開ルーム一覧')}
                      </h2>
                      <p className="text-muted-foreground text-sm">
                        {t(
                          'Waiting rooms you can join right now',
                          '当前等待中、可直接入座的房间',
                          '지금 바로 입장할 수 있는 대기실 목록',
                          '今すぐ参加できる待機中ルーム'
                        )}
                      </p>
                    </div>
                    <span className="font-display text-sm font-bold text-jade tabular-nums">
                      {t(
                        `${availableRooms.length} open`,
                        `${availableRooms.length} 桌`,
                        `${availableRooms.length}개`,
                        `${availableRooms.length}卓`
                      )}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6">
                  {isLoadingRooms ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-jade border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">
                        {t('Syncing active rooms...', '同步活跃房间中...', '열린 방 목록 동기화 중...', '公開ルームを同期中...')}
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
                                  title={t('Waiting', '等待中', '대기 중', '待機中')}
                                  aria-label={t('Waiting', '等待中', '대기 중', '待機中')}
                                >
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                <h3 className="font-bold text-foreground text-sm truncate">
                                  {roomItem.name}
                                </h3>
                                {roomItem.isPasswordProtected && (
                                  <span className="text-brass shrink-0" title={t('Password protected', '加密房间', '비밀번호 방', 'パスワード付き')}>
                                    <Lock className="w-3.5 h-3.5" strokeWidth={2.3} />
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-muted-foreground font-display tabular-nums">
                                <span className="font-semibold text-foreground/75">#{roomItem.id}</span>
                                {roomItem.hostUsername && (
                                  <span className="truncate max-w-[140px]">
                                    {t(
                                      `Host ${roomItem.hostUsername}`,
                                      `房主 ${roomItem.hostUsername}`,
                                      `방장 ${roomItem.hostUsername}`,
                                      `ホスト ${roomItem.hostUsername}`
                                    )}
                                  </span>
                                )}
                                <span
                                  className="inline-flex items-center gap-1"
                                  aria-label={t(
                                    `Max ${totalSeats} players`,
                                    `席位上限 ${totalSeats} 人`,
                                    `최대 ${totalSeats}인`,
                                    `定員 ${totalSeats}人`
                                  )}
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
                                    {t(`${totalSeats}P`, `${totalSeats}人局`, `${totalSeats}인`, `${totalSeats}人`)}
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
                              <span>{t('Join', '入座', '입장', '参加')}</span>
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
                        {t('No open tables yet', '暂无等待中的牌桌', '대기 중인 방이 없습니다', '待機中のルームはまだありません')}
                      </p>
                      <p className="text-[13px] text-muted-foreground">
                        {t(
                          'Create a new room and share the code with friends to start',
                          '在左侧创建一个新房间，邀请朋友开始对决吧',
                          '새 방을 만들고 방 코드를 친구에게 공유해 대국을 시작해 보세요',
                          '新しくルームを作成し、ルーム番号を友達に共有して始めましょう'
                        )}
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
                {t(
                  'How to Play Da Vinci Code (Coda / Algo) & FAQ',
                  '《达芬奇密码》玩法说明与常见问题',
                  '다빈치 코드(Coda / Algo) 플레이 방법 & FAQ',
                  'アルゴ（ダ・ヴィンチ・コード）遊び方＆よくある質問'
                )}
              </h2>
              <p className="text-[13px] text-muted-foreground mt-0.5">
                {t(
                  'Official 2–4 player online deduction rules, wildcard tactics, and quick answers',
                  '2–4 人实时在线《达芬奇密码》（Coda / Algo）核心规则速览与问答',
                  '2~4인 실시간 온라인 다빈치 코드 핵심 규칙, 조커 전술 및 자주 묻는 질문',
                  '2〜4人オンライン対戦の公式ルール・ジョーカー戦略・Q&Aまとめ'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 self-start sm:self-auto">
              <Link
                href={rulesHref}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{t('Full Illustrated Rules', '完整图解规则', '도해 전체 규칙', '図解ルール完全版')}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={strategyHref}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-brass hover:underline underline-offset-4"
              >
                <span>{t('Strategy & Tile Odds', '进阶策略与概率', '공략 & 확률 가이드', '戦略・確率ガイド')}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={puzzlesHref}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{t('Deduction Puzzles', '推理练习题', '추리 연습 문제', '推理詰み問題集')}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href={comparisonHref}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
              >
                <span>{t('Coda vs Algo', '版本对比', 'Coda vs Algo 비교', 'バージョン比較')}</span>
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
                {t('Update Your Temporary Password', '请先修改临时密码', '임시 비밀번호 변경', '仮パスワードの変更')}
              </h3>
              <Input
                type="password"
                placeholder={t('Current temporary password', '当前临时密码', '현재 임시 비밀번호', '現在の仮パスワード')}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoFocus
              />
              <Input
                type="password"
                placeholder={t('New password (at least 7 characters)', '新密码（至少 7 个字符）', '새 비밀번호 (7자 이상)', '新しいパスワード（7文字以上）')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button
                className="w-full h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                onClick={submitPasswordChange}
                disabled={!currentPassword || newPassword.length < 7}
              >
                {t('Save New Password', '保存新密码', '새 비밀번호 저장', '新しいパスワードを保存')}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Upgrade Guest Account to Permanent Player */}
      <AnimatePresence>
        {upgradeGuestOpen && currentUser && (
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4 overscroll-contain"
            role="presentation"
            onClick={() => setUpgradeGuestOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="upgrade-guest-title"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="salon-panel max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl p-6 pb-safe sm:max-w-sm w-full shadow-2xl space-y-4"
            >
              <div className="w-10 h-1 rounded-full bg-border mx-auto sm:hidden -mt-1 mb-1" />
              <div className="flex items-center gap-2.5 text-brass">
                <Sparkles className="w-5 h-5 shrink-0" strokeWidth={2.2} />
                <h3
                  id="upgrade-guest-title"
                  className="font-display text-lg font-bold text-foreground"
                >
                  {t('Save Permanent Account', '升级为永久正式账号', '정식 계정으로 전환', '正式アカウントへ移行')}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(
                  'Set a password to keep your match history permanently and appear on the global leaderboard.',
                  '补设密码后即可永久保留当前战绩，并自动获得全服胜率榜上榜资格。',
                  '비밀번호를 설정하면 현재 전적이 영구 보관되며 전체 승률 랭킹에 집계됩니다.',
                  'パスワードを設定すると戦績が永久保存され、全体ランキングの対象になります。'
                )}
              </p>
              <form onSubmit={handleUpgradeGuestSubmit} className="space-y-3">
                <div>
                  <label htmlFor="upgrade-username" className="block text-xs font-semibold text-foreground/80 mb-1">
                    {t('Username', '用户名（可沿用或修改）', '아이디 (유지 또는 변경)', 'ユーザー名（変更可）')}
                  </label>
                  <Input
                    id="upgrade-username"
                    type="text"
                    value={upgradeUsername}
                    onChange={(e) => setUpgradeUsername(e.target.value)}
                    maxLength={20}
                  />
                </div>
                <div>
                  <label htmlFor="upgrade-password" className="block text-xs font-semibold text-foreground/80 mb-1">
                    {t('New Password (at least 7 characters)', '设置密码（至少 7 个字符）', '새 비밀번호 (7자 이상)', '新しいパスワード（7文字以上）')}
                  </label>
                  <Input
                    id="upgrade-password"
                    type="password"
                    placeholder={t('At least 7 characters', '至少 7 个字符', '최소 7자 이상', '7文字以上')}
                    value={upgradePassword}
                    onChange={(e) => setUpgradePassword(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="flex gap-2.5 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setUpgradeGuestOpen(false)}
                    className="flex-1 h-11 rounded-xl"
                  >
                    {t('Cancel', '取消', '취소', 'キャンセル')}
                  </Button>
                  <Button
                    type="submit"
                    disabled={isUpgradeSubmitting || upgradePassword.trim().length < 7}
                    className="flex-1 h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                  >
                    {isUpgradeSubmitting
                      ? t('Saving...', '保存中...', '저장 중...', '保存中...')
                      : t('Save Account', '确认升级', '전환 완료', '移行する')}
                  </Button>
                </div>
              </form>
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
                  {t('Password Required', '该房间需要密码进入', '비밀번호 입력 필요', 'パスワードが必要です')}
                </h3>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {pickLocale(lang, {
                  en: (
                    <>
                      Enter the host’s password to join{' '}
                      <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span> (
                      <span className="tabular-nums">#{selectedRoomForPassword.id}</span>):
                    </>
                  ),
                  zh: (
                    <>
                      正在加入 <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span>（
                      <span className="tabular-nums">#{selectedRoomForPassword.id}</span>），请输入房主设置的密码：
                    </>
                  ),
                  ko: (
                    <>
                      <span className="font-bold text-foreground">“{selectedRoomForPassword.name}”</span>(
                      <span className="tabular-nums">#{selectedRoomForPassword.id}</span>) 방에 입장하려면 방장이 설정한 비밀번호를 입력해 주세요:
                    </>
                  ),
                  ja: (
                    <>
                      <span className="font-bold text-foreground">「{selectedRoomForPassword.name}」</span>（
                      <span className="tabular-nums">#{selectedRoomForPassword.id}</span>）に参加するには、ホストが設定したパスワードを入力してください：
                    </>
                  ),
                })}
              </p>

              <Input
                type="password"
                placeholder={t('Enter room password', '输入房间密码', '방 비밀번호 입력', 'ルームパスワードを入力')}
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
                  {t('Cancel', '取消', '취소', 'キャンセル')}
                </Button>
                <Button
                  onClick={handleModalPasswordSubmit}
                  className="flex-1 h-11 bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl"
                >
                  {t('Verify & Join', '验证入座', '확인 후 입장', '確認して参加')}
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
