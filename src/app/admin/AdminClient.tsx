'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Users, 
  Activity, 
  RefreshCw, 
  ArrowLeft, 
  LogOut,
  Calendar,
  Clock,
  BarChart2,
  Database,
  KeyRound,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';

interface AdminUserItem {
  id: number;
  username: string;
  totalGames: number;
  totalWins: number;
  totalLosses: number;
  winRate: number;
  isOnline: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

interface MonitoringSnapshot {
  generatedAt: string;
  onlineUsers: number;
  activeRooms: number;
  activeGames: number;
  activeSessions: number;
  sseConnections: number;
  actionCount24h: number;
  messages24h: number;
  pool: { total: number; idle: number; waiting: number; max: number };
  requests: { totalTracked: number; requestsLastMinute: number; requestsPerSecond: number; averageLatencyMs: number };
  database: { queriesLastMinute: number; failuresLastMinute: number; averageLatencyMs: number };
  alerts: Array<{ level: 'info' | 'warning'; message: string }>;
  recentErrors: Array<{ at: string; scope: string; message: string }>;
  recentAdminActions: Array<{ adminUsername: string; action: string; targetUsername?: string; success: boolean; createdAt: string }>;
}

export default function AdminPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState<{ username: string } | null>(null);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [monitoring, setMonitoring] = useState<MonitoringSnapshot | null>(null);
  const [monitoringError, setMonitoringError] = useState<string | null>(null);
  const [resettingUser, setResettingUser] = useState<string | null>(null);
  const [confirmResetUser, setConfirmResetUser] = useState<string | null>(null);
  const [resetResult, setResetResult] = useState<{ username: string; password: string } | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // 1. Session check & Admin guard
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        try {
          const parsed = JSON.parse(savedUserStr);
          if (parsed?.username) {
            setCurrentUser(parsed);
            if (parsed.username !== 'admin') {
              setError('权限不足：当前账号不是管理员 (admin)，无法浏览管理台。');
              setIsLoading(false);
              return;
            }
          } else {
            router.push('/');
            return;
          }
        } catch (e) {
          router.push('/');
          return;
        }
      } else {
        router.push('/');
        return;
      }
    }
    fetchAdminData();
  }, []);

  // 2. Fetch admin user data
  const fetchAdminData = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
        setError(null);
      } else {
        const errData = await res.json();
        setError(errData.error || '获取全服用户数据失败');
      }
    } catch (e) {
      console.error(e);
      setError('网络连接故障，获取管理台数据失败');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const fetchMonitoring = async () => {
    try {
      const res = await fetch('/api/admin/monitoring', { cache: 'no-store' });
      if (!res.ok) throw new Error('监控数据暂时不可用');
      setMonitoring(await res.json());
      setMonitoringError(null);
    } catch (e) {
      setMonitoringError('监控数据暂时不可用，请稍后重试');
    }
  };

  const handleResetPassword = async (username: string) => {
    if (confirmResetUser !== username) { setConfirmResetUser(username); setResetError(null); return; }
    setResettingUser(username);
    setResetError(null); setResetResult(null); setCopiedPassword(false);
    try {
      const res = await fetch('/api/admin/users/reset-password', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '重置密码失败');
      setResetResult({ username, password: data.temporaryPassword });
      setConfirmResetUser(null);
    } catch (e) {
      setResetError(e instanceof Error ? e.message : '重置密码失败');
    } finally { setResettingUser(null); }
  };

  const copyTemporaryPassword = async () => {
    if (!resetResult) return;
    try { await navigator.clipboard.writeText(resetResult.password); setCopiedPassword(true); setTimeout(() => setCopiedPassword(false), 1800); }
    catch { setResetError('复制失败，请手动选中临时密码复制'); }
  };

  useEffect(() => {
    if (currentUser?.username !== 'admin') return;
    fetchMonitoring();
    const timer = window.setInterval(fetchMonitoring, 15000);
    return () => window.clearInterval(timer);
  }, [currentUser?.username]);

  // Logout handler
  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('davinci_user');
    }
    router.push('/');
  };

  // Format date helper
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '暂无记录';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '暂无记录';
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  // Summary Metrics
  const totalUsers = usersList.length;
  const onlineUsers = usersList.filter(u => u.isOnline).length;
  const totalGamesPlayed = usersList.reduce((sum, u) => sum + u.totalGames, 0);

  if (isLoading) {
    return (
      <div className="min-h-screen salon-canvas text-foreground flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3 salon-panel px-7 py-5 rounded-2xl">
          <RefreshCw className="w-5 h-5 text-jade animate-spin" />
          <span className="font-semibold text-sm">加载管理员全服数据中...</span>
        </div>
      </div>
    );
  }

  if (error && currentUser?.username !== 'admin') {
    return (
      <div className="min-h-screen salon-canvas text-foreground flex flex-col items-center justify-center p-4">
        <div className="salon-panel border-destructive/30 p-8 rounded-2xl max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 bg-destructive/12 rounded-xl flex items-center justify-center mx-auto text-destructive">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-foreground">访问未授权</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">{error}</p>
          <Button onClick={() => router.push('/')} className="w-full bg-jade hover:bg-jade/90 text-jade-foreground font-bold rounded-xl">
            返回游戏大厅
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Top Header */}
      <header className="bg-surface/85 backdrop-blur-md border-b border-border/80 sticky top-0 z-40 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              size="sm"
              className="rounded-xl h-9 px-3 text-[13px] shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">返回大厅</span>
            </Button>
            <div className="w-px h-5 bg-border hidden sm:block shrink-0" />
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-brass-soft text-brass flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" strokeWidth={2.2} />
              </div>
              <h1 className="font-display text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
                全服管理员控制台
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-brass" />}
            </Button>
            <Button
              onClick={() => { fetchAdminData(); fetchMonitoring(); }}
              disabled={isRefreshing}
              variant="outline"
              size="sm"
              className="rounded-xl h-9 px-3 text-[13px] gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">刷新数据</span>
            </Button>
            <Button
              onClick={handleLogout}
              variant="destructive"
              size="sm"
              className="rounded-xl h-9 px-3 text-[13px] font-semibold gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">退出系统</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Banner Alert */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="bg-brass-soft/50 border border-brass/35 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brass/20 text-brass flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-foreground flex flex-wrap items-center gap-2">
                <span>当前管理员：<strong className="text-brass font-display font-bold">admin</strong></span>
                <span className="text-brass text-[12px] font-semibold">
                  · 超级权限
                </span>
              </div>
              <p className="text-[13px] text-muted-foreground mt-0.5 leading-relaxed">
                此页面为系统管理员专享控制台，实时监控全服所有用户的对战统计、在线状态、注册与最后活跃时间。
              </p>
            </div>
          </div>
        </motion.div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <Card className="salon-panel rounded-2xl">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border text-foreground flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] text-muted-foreground font-medium">全服注册用户</p>
                <h3 className="font-display text-2xl font-bold text-foreground mt-0.5 tabular-nums">
                  {totalUsers} <span className="text-[13px] font-normal text-muted-foreground">人</span>
                </h3>
              </div>
            </CardContent>
          </Card>

          <Card className="salon-panel rounded-2xl">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-jade-soft text-jade flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] text-muted-foreground font-medium">实时在线用户 (15s心跳)</p>
                <h3 className="font-display text-2xl font-bold text-jade mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                  <span>{onlineUsers}</span>
                  <span className="text-[13px] font-normal text-muted-foreground">人在线</span>
                </h3>
              </div>
            </CardContent>
          </Card>

          <Card className="salon-panel rounded-2xl">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-brass-soft text-brass flex items-center justify-center shrink-0">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] text-muted-foreground font-medium">全服累计对局场次</p>
                <h3 className="font-display text-2xl font-bold text-foreground mt-0.5 tabular-nums">
                  {totalGamesPlayed} <span className="text-[13px] font-normal text-muted-foreground">人次</span>
                </h3>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Monitoring */}
        <Card className="salon-panel rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-border/70 p-5 sm:p-6">
            <CardTitle className="font-display text-lg font-bold flex items-center justify-between gap-3 tracking-tight">
              <span className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-jade-soft text-jade flex items-center justify-center shrink-0">
                  <Activity className="w-4 h-4" />
                </span>
                <span>系统监控</span>
              </span>
              <span className="text-[13px] font-medium text-muted-foreground">每 15 秒更新</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-5">
            {monitoringError ? (
              <p role="alert" className="text-sm text-destructive">{monitoringError}</p>
            ) : monitoring ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
                  {[
                    ['活跃房间', monitoring.activeRooms, '间'],
                    ['进行中对局', monitoring.activeGames, '场'],
                    ['有效会话', monitoring.activeSessions, '个'],
                    ['SSE 连接', monitoring.sseConnections, '个'],
                  ].map(([label, value, unit]) => (
                    <div key={label} className="rounded-xl bg-surface-subtle/80 border border-border/70 p-4">
                      <p className="text-[13px] text-muted-foreground">{label}</p>
                      <p className="mt-1.5 font-display text-2xl font-bold text-foreground">
                        {value}
                        <span className="ml-1 text-[13px] font-normal text-muted-foreground">{unit}</span>
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-[13px] tabular-nums">
                  <div className="rounded-xl bg-surface-subtle/50 border border-border/70 p-4 space-y-1.5">
                    <p className="font-bold text-foreground flex items-center gap-2"><Database className="w-4 h-4 text-jade" />数据库连接池</p>
                    <p className="text-muted-foreground">使用 {monitoring.pool.total}/{monitoring.pool.max} · 空闲 {monitoring.pool.idle} · 等待 {monitoring.pool.waiting}</p>
                  </div>
                  <div className="rounded-xl bg-surface-subtle/50 border border-border/70 p-4 space-y-1.5">
                    <p className="font-bold text-foreground">近 24 小时活动</p>
                    <p className="text-muted-foreground">游戏动作 {monitoring.actionCount24h} 次 · 聊天消息 {monitoring.messages24h} 条</p>
                  </div>
                  <div className="rounded-xl bg-surface-subtle/50 border border-border/70 p-4 space-y-1.5">
                    <p className="font-bold text-foreground">API 请求速率</p>
                    <p className="text-muted-foreground">近 1 分钟 {monitoring.requests.requestsLastMinute} 次 · {monitoring.requests.requestsPerSecond} req/s · 平均 {monitoring.requests.averageLatencyMs} ms</p>
                  </div>
                  <div className="rounded-xl bg-surface-subtle/50 border border-border/70 p-4 space-y-1.5">
                    <p className="font-bold text-foreground">数据库查询</p>
                    <p className="text-muted-foreground">近 1 分钟 {monitoring.database.queriesLastMinute} 次 · 失败 {monitoring.database.failuresLastMinute} 次 · 平均 {monitoring.database.averageLatencyMs} ms</p>
                  </div>
                </div>

                <div aria-live="polite" className="space-y-2">
                  {monitoring.alerts.map((alert, index) => (
                    <div
                      key={`${alert.message}-${index}`}
                      className={`flex items-center gap-2 text-[13px] rounded-xl px-3.5 py-2.5 border ${
                        alert.level === 'warning'
                          ? 'bg-brass-soft/65 border-brass/35 text-brass'
                          : 'bg-jade-soft/65 border-jade/30 text-jade'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{alert.message}</span>
                    </div>
                  ))}
                </div>

                {monitoring.recentErrors.length > 0 && (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/8 p-4 text-[13px] space-y-1">
                    <p className="font-bold text-destructive mb-1.5">最近错误</p>
                    {monitoring.recentErrors.map((item) => (
                      <p key={`${item.at}-${item.scope}`} className="text-destructive/85 truncate">{item.scope}: {item.message}</p>
                    ))}
                  </div>
                )}

                {monitoring.recentAdminActions.length > 0 && (
                  <div className="rounded-xl border border-border/70 bg-surface-subtle/50 p-4 text-[13px] space-y-1">
                    <p className="font-bold text-foreground mb-1.5">管理员操作审计</p>
                    {monitoring.recentAdminActions.slice(0, 5).map((item) => (
                      <p key={`${item.createdAt}-${item.action}`} className="text-muted-foreground truncate">
                        {item.adminUsername} · {item.action} · {item.targetUsername || '-'} · {item.success ? '成功' : '失败'}
                      </p>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">正在加载监控数据…</p>
            )}
          </CardContent>
        </Card>

        {/* User Table & Mobile Card View */}
        <Card className="salon-panel rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-border/70 p-5 sm:p-6 flex flex-row items-center justify-between">
            <CardTitle className="font-display text-lg font-bold text-foreground flex items-center gap-2.5 tracking-tight">
              <span className="w-8 h-8 rounded-lg bg-surface-subtle border border-border text-foreground flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <span className="tabular-nums">全服所有用户明细表 ({usersList.length} 人)</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            {resetError && (
              <div role="alert" className="m-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {resetError}
              </div>
            )}

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-subtle/75 border-b border-border/70 text-[13px] font-semibold text-muted-foreground">
                    <th className="py-3.5 px-5">序号</th>
                    <th className="py-3.5 px-5">用户名</th>
                    <th className="py-3.5 px-5">在线状态 (15s心跳)</th>
                    <th className="py-3.5 px-5">战绩 (胜/负/总)</th>
                    <th className="py-3.5 px-5">胜率</th>
                    <th className="py-3.5 px-5">注册时间</th>
                    <th className="py-3.5 px-5">最后在线时间</th>
                    <th className="py-3.5 px-5">账号操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-sm tabular-nums">
                  {usersList.map((user, idx) => {
                    const isAdmin = user.username === 'admin';
                    return (
                      <tr key={user.id} className="hover:bg-surface-subtle/50 transition-colors">
                        <td className="py-3.5 px-5 font-display text-muted-foreground">{idx + 1}</td>
                        <td className="py-3.5 px-5 font-bold text-foreground">
                          <div className="flex items-center gap-2">
                            <span>{user.username}</span>
                            {isAdmin && (
                              <span className="bg-brass-soft text-brass text-[11px] px-2 py-0.5 rounded-full border border-brass/30 font-bold">
                                管理员
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          {user.isOnline ? (
                            <span className="inline-flex items-center gap-1.5 bg-jade-soft text-jade text-[12px] px-2.5 py-0.5 rounded-full font-semibold border border-jade/30">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              <span>在线</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 bg-surface-subtle text-muted-foreground text-[12px] px-2.5 py-0.5 rounded-full font-medium border border-border">
                              <span className="h-2 w-2 rounded-full bg-muted-foreground/50"></span>
                              <span>离线</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 font-display">
                          <span className="text-jade font-bold">{user.totalWins}胜</span>
                          <span className="text-muted-foreground/50 mx-1">/</span>
                          <span className="text-destructive font-semibold">{user.totalLosses}负</span>
                          <span className="text-muted-foreground/50 mx-1">/</span>
                          <span className="text-muted-foreground font-medium">{user.totalGames}局</span>
                        </td>
                        <td className="py-3.5 px-5 font-display font-bold">
                          <div className="flex items-center gap-2.5">
                            <span className={user.winRate >= 50 ? 'text-brass font-bold' : 'text-foreground/80'}>
                              {user.winRate}%
                            </span>
                            <div className="w-16 h-1.5 bg-surface-subtle rounded-full overflow-hidden border border-border/50">
                              <div
                                className="h-full bg-gradient-to-r from-jade to-brass rounded-full"
                                style={{ width: `${Math.min(user.winRate, 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-[13px] text-muted-foreground whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="py-3.5 px-5 text-[13px] text-muted-foreground whitespace-nowrap">
                          {formatDate(user.lastLoginAt)}
                        </td>
                        <td className="py-3.5 px-5">
                          {!isAdmin && (
                            <div className="space-y-2">
                              {confirmResetUser === user.username && !resetResult && (
                                <div className="w-64 rounded-lg border border-brass/35 bg-brass-soft/60 p-2 text-[12px] text-brass">
                                  将生成 30 分钟有效的临时密码，用户下次登录后必须修改。
                                </div>
                              )}
                              {resetResult?.username === user.username && (
                                <div className="flex items-center gap-1.5">
                                  <code className="rounded-lg bg-surface-subtle border border-border px-2 py-1 text-[13px] font-display tabular-nums">
                                    {resetResult.password}
                                  </code>
                                  <Button size="sm" variant="outline" onClick={copyTemporaryPassword} className="rounded-lg text-xs h-8">
                                    {copiedPassword ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                                    {copiedPassword ? '已复制' : '复制密码'}
                                  </Button>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5">
                                {!resetResult && (
                                  <Button size="sm" variant="outline" onClick={() => handleResetPassword(user.username)} disabled={resettingUser === user.username} className="rounded-lg text-xs h-8">
                                    {confirmResetUser === user.username ? '确认重置' : <><KeyRound className="mr-1.5 h-3.5 w-3.5" />重置密码</>}
                                    {resettingUser === user.username && '处理中…'}
                                  </Button>
                                )}
                                {confirmResetUser === user.username && !resetResult && (
                                  <Button size="sm" variant="ghost" onClick={() => setConfirmResetUser(null)} className="rounded-lg text-xs h-8">
                                    取消
                                  </Button>
                                )}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Grid View (Responsive) */}
            <div className="block md:hidden divide-y divide-border/70">
              {usersList.map((user, idx) => {
                const isAdmin = user.username === 'admin';
                return (
                  <div
                    key={user.id}
                    className="p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[13px] text-muted-foreground font-semibold tabular-nums">#{idx + 1}</span>
                        <span className="font-bold text-base text-foreground">{user.username}</span>
                        {isAdmin && (
                          <span className="bg-brass-soft text-brass text-[11px] px-2 py-0.5 rounded-full border border-brass/30 font-bold">
                            管理员
                          </span>
                        )}
                      </div>
                      {user.isOnline ? (
                        <span className="inline-flex items-center gap-1.5 bg-jade-soft text-jade text-[12px] px-2.5 py-0.5 rounded-full font-semibold border border-jade/30">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <span>在线</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 bg-surface-subtle text-muted-foreground text-[12px] px-2.5 py-0.5 rounded-full font-medium border border-border">
                          <span className="h-2 w-2 rounded-full bg-muted-foreground/50"></span>
                          <span>离线</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-[13px] tabular-nums">
                      <div className="bg-surface-subtle/75 p-2.5 rounded-xl border border-border/70">
                        <span className="text-muted-foreground text-[12px] block mb-0.5">对战统计</span>
                        <span className="font-display font-bold text-foreground">
                          {user.totalWins}胜 / {user.totalLosses}负 / {user.totalGames}局
                        </span>
                      </div>
                      <div className="bg-surface-subtle/75 p-2.5 rounded-xl border border-border/70">
                        <span className="text-muted-foreground text-[12px] block mb-0.5">综合胜率</span>
                        <span className="font-display font-bold text-brass text-sm">
                          {user.winRate}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-[12px] text-muted-foreground pt-0.5 tabular-nums">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>注册时间:</span>
                        </span>
                        <span>{formatDate(user.createdAt)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>最后活跃:</span>
                        </span>
                        <span>{formatDate(user.lastLoginAt)}</span>
                      </div>
                    </div>
                    {!isAdmin && (
                      <div className="space-y-2 pt-1">
                        {confirmResetUser === user.username && !resetResult && (
                          <div className="rounded-lg border border-brass/35 bg-brass-soft/60 p-2 text-[12px] text-brass">
                            将生成 30 分钟有效的临时密码，用户下次登录后必须修改。
                          </div>
                        )}
                        {resetResult?.username === user.username && (
                          <div className="flex items-center gap-1.5">
                            <code className="min-w-0 flex-1 rounded-lg bg-surface-subtle border border-border px-2.5 py-1 text-[13px] font-display tabular-nums">
                              {resetResult.password}
                            </code>
                            <Button size="sm" variant="outline" onClick={copyTemporaryPassword} className="rounded-lg text-xs h-8">
                              {copiedPassword ? '已复制' : '复制密码'}
                            </Button>
                          </div>
                        )}
                        {!resetResult && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleResetPassword(user.username)} disabled={resettingUser === user.username} className="flex-1 rounded-lg text-xs h-8">
                              {confirmResetUser === user.username ? '确认重置' : '重置密码'}
                            </Button>
                            {confirmResetUser === user.username && (
                              <Button size="sm" variant="ghost" onClick={() => setConfirmResetUser(null)} className="rounded-lg text-xs h-8">
                                取消
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
