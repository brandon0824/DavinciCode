'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Sun, Moon, Clock, User, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTheme } from '@/lib/useTheme';
import Footer from '@/components/Footer';

interface MatchHistoryItem {
  id: number;
  matchNumber: number;
  roomId: string;
  isWinner: boolean;
  winRateAtTime: number;
  startedAt: string;
  endedAt: string;
}

interface LeaderboardItem {
  username: string;
  totalGames: number;
  totalWins: number;
  totalLosses: number;
  winRate: number;
  rank: number;
}

export default function StatsPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [currentUsername, setCurrentUsername] = useState<string>('');
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Read saved user session on mount
  useEffect(() => {
    let uname = '';
    try {
      const savedUserStr = sessionStorage.getItem('davinci_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        if (parsed?.username) {
          uname = parsed.username;
          setCurrentUsername(parsed.username);
        }
      }
    } catch (e) {
      console.error('读取用户 session 失败:', e);
    }

    fetchStatsData(uname);
  }, []);

  const fetchStatsData = async (uname: string) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/stats?username=${encodeURIComponent(uname)}`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
        setLeaderboard(data.leaderboard || []);
      } else {
        setError('获取战绩与排行榜失败');
      }
    } catch (err) {
      console.error('获取战绩出错:', err);
      setError('网络通信失败');
    } finally {
      setIsLoading(false);
    }
  };

  // Format date helper
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Sticky Header Toolbar */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              size="sm"
              className="rounded-xl text-[13px] h-9 px-3 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 mr-1 sm:mr-1.5" />
              <span>返回大厅</span>
            </Button>

            <div className="w-px h-5 bg-border hidden sm:block shrink-0" />

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-brass-soft text-brass items-center justify-center shrink-0 hidden sm:flex">
                <Trophy className="w-4 h-4" strokeWidth={2.3} />
              </div>
              <h1 className="font-display text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
                战绩数据与胜率排行榜
              </h1>
            </div>
          </div>

          <Button
            onClick={toggleTheme}
            variant="outline"
            size="sm"
            className="h-9 px-3 rounded-xl text-[13px] shrink-0"
          >
            {theme === 'light' ? (
              <span className="flex items-center"><Moon className="w-4 h-4 sm:mr-1.5 text-muted-foreground" strokeWidth={2} /><span className="hidden sm:inline">深色模式</span></span>
            ) : (
              <span className="flex items-center"><Sun className="w-4 h-4 sm:mr-1.5 text-brass" strokeWidth={2} /><span className="hidden sm:inline">浅色模式</span></span>
            )}
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-7 sm:py-9 space-y-6 sm:space-y-8">
        {/* Content Section */}
        {error && !isLoading && (
          <div role="alert" aria-live="assertive" className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => fetchStatsData(currentUsername)} className="shrink-0">重试</Button>
          </div>
        )}
        {isLoading ? (
          <div className="text-center py-20 salon-panel rounded-2xl">
            <div className="w-9 h-9 border-[3px] border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground text-sm">正在载入实时战绩与全服排行榜数据...</p>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            
            {/* Top Table: Personal Match History */}
            <Card className="salon-panel rounded-2xl overflow-hidden">
              <CardHeader className="border-b border-border/70 p-5 sm:p-6">
                <CardTitle className="font-display text-lg sm:text-xl font-bold text-foreground flex flex-wrap items-center justify-between gap-3 tracking-tight">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-jade-soft text-jade flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" strokeWidth={2.3} />
                    </div>
                    <span>个人对战历史明细</span>
                  </div>
                  {currentUsername && (
                    <span className="text-[13px] font-medium text-muted-foreground whitespace-nowrap">
                      当前玩家: <strong className="text-foreground font-bold">{currentUsername}</strong>
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {!currentUsername ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    未检测到登录账号，登录后即可记录并展示个人每局历史对战数据。
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm leading-relaxed">
                    暂无已完成的对局记录，快去创建一个房间发起第一局比赛吧！
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[550px]">
                      <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                        <tr>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">对战场次</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">对战胜负</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">对战胜率</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">对战时间 (开赛时间)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60 text-foreground/90 tabular-nums">
                        {history.map((item) => (
                          <motion.tr
                            key={item.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.16 }}
                            className="hover:bg-surface-subtle/50 transition-colors"
                          >
                            <td className="py-3.5 px-5 sm:px-6 font-display font-bold text-foreground whitespace-nowrap">
                              第 {item.matchNumber} 场
                            </td>
                            <td className="py-3.5 px-5 sm:px-6 whitespace-nowrap">
                              {item.isWinner ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-jade-soft text-jade border border-jade/30 whitespace-nowrap">
                                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 shrink-0" />
                                  胜利
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold bg-destructive/10 text-destructive border border-destructive/25 whitespace-nowrap">
                                  <XCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                  失败
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 sm:px-6 font-display font-bold text-brass whitespace-nowrap">
                              {item.winRateAtTime}%
                            </td>
                            <td className="py-3.5 px-5 sm:px-6 text-muted-foreground text-[13px] whitespace-nowrap">
                              {formatDate(item.startedAt)}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bottom Table: Global Leaderboard */}
            <Card className="salon-panel rounded-2xl overflow-hidden">
              <CardHeader className="border-b border-border/70 p-5 sm:p-6">
                <CardTitle className="font-display text-lg sm:text-xl font-bold text-foreground flex items-center gap-2.5 tracking-tight">
                  <div className="w-8 h-8 rounded-lg bg-brass-soft text-brass flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4" strokeWidth={2.3} />
                  </div>
                  <span>全服胜率排行榜</span>
                </CardTitle>
                <p className="text-muted-foreground text-[13px] mt-1">
                  全服玩家按对战胜率从高到低进行排列，第一名独享金色尊贵外观
                </p>
              </CardHeader>
              <CardContent className="p-0">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    暂无玩家数据，成为全服第一个完成对局的大神吧！
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[600px]">
                      <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                        <tr>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold w-20 whitespace-nowrap">排名</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">用户名</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">用户对战胜场次</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">用户对战场次</th>
                          <th className="py-3.5 px-5 sm:px-6 font-semibold whitespace-nowrap">用户对战胜率</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60 tabular-nums">
                        {leaderboard.map((item) => {
                          const isRank1 = item.rank === 1;
                          const isSelf = currentUsername && item.username === currentUsername;

                          return (
                            <tr
                              key={item.username}
                              className={`transition-colors ${
                                isRank1
                                  ? 'bg-brass-soft/75 text-foreground font-bold border-y border-brass/40'
                                  : isSelf
                                  ? 'bg-jade-soft/55 text-foreground font-bold'
                                  : 'hover:bg-surface-subtle/50 text-foreground/90'
                              }`}
                            >
                              <td className="py-3.5 px-5 sm:px-6 font-display font-bold whitespace-nowrap">
                                {isRank1 ? (
                                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-brass text-brass-foreground font-bold text-xs shadow-sm whitespace-nowrap">
                                    🥇 1
                                  </span>
                                ) : item.rank === 2 ? (
                                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-white font-bold text-xs whitespace-nowrap">
                                    🥈 2
                                  </span>
                                ) : item.rank === 3 ? (
                                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-amber-800/85 text-amber-50 font-bold text-xs whitespace-nowrap">
                                    🥉 3
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground ml-2">
                                    {item.rank}
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-5 sm:px-6 whitespace-nowrap">
                                <span className={`inline-flex items-center gap-2 ${isSelf ? 'font-bold text-jade' : ''}`}>
                                  <User className="w-4 h-4 text-muted-foreground shrink-0" />
                                  <span className="font-bold">{item.username}</span>
                                  {isSelf && (
                                    <span className="text-[11px] bg-jade text-jade-foreground px-2 py-0.5 rounded-full font-semibold whitespace-nowrap shrink-0">
                                      你自己
                                    </span>
                                  )}
                                  {isRank1 && (
                                    <span className="text-[11px] bg-brass text-brass-foreground px-2 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0">
                                      榜首 👑
                                    </span>
                                  )}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 sm:px-6 font-display font-bold text-jade whitespace-nowrap">
                                {item.totalWins} 胜
                              </td>
                              <td className="py-3.5 px-5 sm:px-6 font-display font-semibold text-muted-foreground whitespace-nowrap">
                                {item.totalGames} 场
                              </td>
                              <td className="py-3.5 px-5 sm:px-6 font-display font-bold text-brass text-base whitespace-nowrap">
                                {item.winRate}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        )}
      </main>

      {/* Global Footer with Real-time Online Counter */}
      <Footer />
    </div>
  );
}
