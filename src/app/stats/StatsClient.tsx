'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trophy, Sun, Moon, Clock, User, CheckCircle2, XCircle, Crown } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'history'>('leaderboard');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch (e) {
      return dateStr;
    }
  };

  const myLeaderboardEntry = leaderboard.find((item) => item.username === currentUsername);

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Compact Single-Row Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              size="sm"
              className="rounded-xl text-[13px] h-9 px-2.5 sm:px-3 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">返回大厅</span>
            </Button>

            <h1 className="font-display text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
              战绩与胜率排行
            </h1>
          </div>

          <Button
            onClick={toggleTheme}
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-xl shrink-0"
            title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
            aria-label="切换明暗主题"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
            ) : (
              <Sun className="w-4 h-4 text-brass" strokeWidth={2} />
            )}
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-7">
        {error && !isLoading && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <span>{error}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchStatsData(currentUsername)}
              className="shrink-0"
            >
              重试
            </Button>
          </div>
        )}

        {/* Personal Summary Strip when logged in */}
        {currentUsername && myLeaderboardEntry && !isLoading && (
          <section className="baize-felt rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-jade text-jade-foreground font-display font-bold text-lg flex items-center justify-center shrink-0">
                {currentUsername.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-display font-bold text-base text-foreground">
                  {currentUsername}
                </div>
                <div className="text-[13px] text-muted-foreground tabular-nums">
                  全服排名第 <strong className="text-brass font-bold">{myLeaderboardEntry.rank}</strong> 位
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5 sm:gap-7 tabular-nums">
              <div>
                <div className="text-[12px] text-muted-foreground">胜率</div>
                <div className="font-display text-xl font-bold text-brass">
                  {myLeaderboardEntry.winRate}%
                </div>
              </div>
              <div>
                <div className="text-[12px] text-muted-foreground">胜场</div>
                <div className="font-display text-xl font-bold text-jade">
                  {myLeaderboardEntry.totalWins}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-muted-foreground">总对局</div>
                <div className="font-display text-xl font-bold text-foreground">
                  {myLeaderboardEntry.totalGames}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Mobile Segmented Tab Switcher (Desktop shows both cards stacked cleanly) */}
        <div className="md:hidden grid grid-cols-2 bg-surface-subtle p-1 rounded-xl border border-border/70">
          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
              activeTab === 'leaderboard'
                ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Trophy className="w-4 h-4 text-brass" />
            <span>全服排行</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-2.5 text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 flex items-center justify-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-surface text-foreground shadow-sm ring-1 ring-border/70'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Clock className="w-4 h-4 text-jade" />
            <span>我的历史</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-20 salon-panel rounded-2xl">
            <div className="w-9 h-9 border-[3px] border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">正在载入战绩与全服排行榜...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Global Leaderboard */}
            <Card
              className={`salon-panel rounded-2xl overflow-hidden ${
                activeTab !== 'leaderboard' ? 'hidden md:block' : ''
              }`}
            >
              <CardHeader className="border-b border-border/70 p-5 sm:p-6">
                <CardTitle className="font-display text-lg sm:text-xl font-bold text-foreground flex items-center gap-2.5 tracking-tight">
                  <Trophy className="w-5 h-5 text-brass shrink-0" strokeWidth={2.2} />
                  <span>全服胜率排行榜</span>
                </CardTitle>
                <p className="text-muted-foreground text-sm mt-1">
                  按历史对战胜率由高到低排列
                </p>
              </CardHeader>
              <CardContent className="p-0">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    暂无玩家数据，完成首场对局即可上榜。
                  </div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                          <tr>
                            <th className="py-3.5 px-6 font-semibold w-24">排名</th>
                            <th className="py-3.5 px-6 font-semibold">玩家</th>
                            <th className="py-3.5 px-6 font-semibold">胜场</th>
                            <th className="py-3.5 px-6 font-semibold">总场次</th>
                            <th className="py-3.5 px-6 font-semibold">胜率</th>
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
                                    ? 'bg-brass-soft/65 text-foreground font-bold'
                                    : isSelf
                                      ? 'bg-jade-soft/50 text-foreground font-bold'
                                      : 'hover:bg-surface-subtle/50 text-foreground/90'
                                }`}
                              >
                                <td className="py-3.5 px-6 font-display font-bold">
                                  <span
                                    className={`inline-flex items-center gap-1 ${
                                      isRank1 ? 'text-brass' : 'text-muted-foreground'
                                    }`}
                                  >
                                    {isRank1 && <Crown className="w-4 h-4 fill-current" />}
                                    <span>#{item.rank}</span>
                                  </span>
                                </td>
                                <td className="py-3.5 px-6">
                                  <span
                                    className={`inline-flex items-center gap-2 ${
                                      isSelf ? 'font-bold text-jade' : ''
                                    }`}
                                  >
                                    <User className="w-4 h-4 text-muted-foreground shrink-0" />
                                    <span className="font-bold">{item.username}</span>
                                    {isSelf && (
                                      <span className="text-[12px] text-jade font-semibold">（我）</span>
                                    )}
                                  </span>
                                </td>
                                <td className="py-3.5 px-6 font-display font-bold text-jade">
                                  {item.totalWins} 胜
                                </td>
                                <td className="py-3.5 px-6 font-display font-semibold text-muted-foreground">
                                  {item.totalGames} 场
                                </td>
                                <td className="py-3.5 px-6 font-display font-bold text-brass text-base">
                                  {item.winRate}%
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Native Card List (zero horizontal scroll) */}
                    <div className="md:hidden divide-y divide-border/60 tabular-nums">
                      {leaderboard.map((item) => {
                        const isRank1 = item.rank === 1;
                        const isSelf = currentUsername && item.username === currentUsername;

                        return (
                          <div
                            key={item.username}
                            className={`px-4 py-3.5 flex items-center justify-between gap-3 ${
                              isRank1
                                ? 'bg-brass-soft/55'
                                : isSelf
                                  ? 'bg-jade-soft/45'
                                  : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                                  isRank1
                                    ? 'bg-brass text-brass-foreground'
                                    : item.rank <= 3
                                      ? 'bg-surface-subtle border border-border text-foreground'
                                      : 'text-muted-foreground'
                                }`}
                              >
                                {item.rank}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-sm text-foreground truncate flex items-center gap-1.5">
                                  <span className={isSelf ? 'text-jade' : ''}>{item.username}</span>
                                  {isRank1 && <Crown className="w-3.5 h-3.5 text-brass fill-current shrink-0" />}
                                </div>
                                <div className="text-[12.5px] text-muted-foreground">
                                  {item.totalWins} 胜 / {item.totalGames} 场
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-display text-lg font-bold text-brass">
                                {item.winRate}%
                              </div>
                              <div className="text-[11px] text-muted-foreground">胜率</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Personal Match History */}
            <Card
              className={`salon-panel rounded-2xl overflow-hidden ${
                activeTab !== 'history' ? 'hidden md:block' : ''
              }`}
            >
              <CardHeader className="border-b border-border/70 p-5 sm:p-6">
                <CardTitle className="font-display text-lg sm:text-xl font-bold text-foreground flex flex-wrap items-center justify-between gap-3 tracking-tight">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-jade shrink-0" strokeWidth={2.2} />
                    <span>个人对战历史</span>
                  </div>
                  {currentUsername && (
                    <span className="text-[13px] font-medium text-muted-foreground">
                      玩家：<strong className="text-foreground font-bold">{currentUsername}</strong>
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {!currentUsername ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    登录后即可自动记录并查看个人历史对局。
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    暂无已完成的对局记录，快去大厅开启第一局吧。
                  </div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                          <tr>
                            <th className="py-3.5 px-6 font-semibold">场次</th>
                            <th className="py-3.5 px-6 font-semibold">胜负</th>
                            <th className="py-3.5 px-6 font-semibold">当时胜率</th>
                            <th className="py-3.5 px-6 font-semibold">开赛时间</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60 text-foreground/90 tabular-nums">
                          {history.map((item) => (
                            <tr key={item.id} className="hover:bg-surface-subtle/50 transition-colors">
                              <td className="py-3.5 px-6 font-display font-bold text-foreground">
                                第 {item.matchNumber} 场
                              </td>
                              <td className="py-3.5 px-6">
                                {item.isWinner ? (
                                  <span className="inline-flex items-center gap-1 text-jade font-bold">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    胜利
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-destructive font-semibold">
                                    <XCircle className="w-4 h-4 shrink-0" />
                                    失败
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-6 font-display font-bold text-brass">
                                {item.winRateAtTime}%
                              </td>
                              <td className="py-3.5 px-6 text-muted-foreground text-[13px]">
                                {formatDate(item.startedAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Native Card List */}
                    <div className="md:hidden divide-y divide-border/60 tabular-nums">
                      {history.map((item) => (
                        <div key={item.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-sm text-foreground">
                                第 {item.matchNumber} 场
                              </span>
                              {item.isWinner ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-jade">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  胜利
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                                  <XCircle className="w-3.5 h-3.5" />
                                  失败
                                </span>
                              )}
                            </div>
                            <div className="text-[12px] text-muted-foreground mt-1">
                              {formatDate(item.startedAt)}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-display font-bold text-base text-brass">
                              {item.winRateAtTime}%
                            </div>
                            <div className="text-[11px] text-muted-foreground">当时胜率</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <Footer compact />
    </div>
  );
}
