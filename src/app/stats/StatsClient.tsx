'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Compass, Lock, Trophy, Sun, Moon, Clock, User, CheckCircle2, XCircle, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useTheme } from '@/lib/useTheme';
import {
  LOCALE_DATE_TAG,
  getLocalizedGuidePath,
  pickLocale,
  translateServerError,
  useLanguage,
} from '@/lib/i18n';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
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
  const { theme, toggleTheme } = useTheme();
  const { lang } = useLanguage();
  const t = <T,>(en: T, zh: T, ko: T, ja: T): T => pickLocale(lang, { en, zh, ko, ja });
  const rulesHref = getLocalizedGuidePath('/rules', lang);
  const strategyHref = getLocalizedGuidePath('/strategy', lang);

  const [currentUsername, setCurrentUsername] = useState<string>('');
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'history'>('leaderboard');
  const [isLoading, setIsLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [requiresPermanentAccount, setRequiresPermanentAccount] = useState(false);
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
    setRequiresAuth(false);
    setRequiresPermanentAccount(false);
    try {
      const response = await fetch(`/api/stats?username=${encodeURIComponent(uname)}`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data.history || []);
        setLeaderboard(data.leaderboard || []);
      } else if (response.status === 401) {
        setHistory([]);
        setLeaderboard([]);
        setRequiresAuth(true);
      } else if (response.status === 403) {
        setHistory([]);
        setLeaderboard([]);
        setRequiresPermanentAccount(true);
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
      return d.toLocaleString(LOCALE_DATE_TAG[lang], {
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
  // API returns match_history ordered by started_at DESC, so reverse the latest 8 to read oldest -> newest.
  const recentForm = history.slice(0, 8).reverse();
  const podiumEntries = leaderboard.length >= 2 ? leaderboard.slice(0, 3) : [];
  const winRateRingRadius = 28;
  const winRateRingCircumference = 2 * Math.PI * winRateRingRadius;
  const winRateClamped = Math.max(0, Math.min(100, myLeaderboardEntry?.winRate ?? 0));
  const winRateRingOffset =
    winRateRingCircumference - (winRateClamped / 100) * winRateRingCircumference;

  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200">
      {/* Compact Single-Row Header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-input bg-background hover:bg-accent hover:text-accent-foreground text-[13px] font-semibold h-10 w-10 sm:h-9 sm:w-auto px-0 sm:px-3 shrink-0 transition-colors"
              aria-label={t('Back to Lobby', '返回大厅', '로비로 돌아가기', 'ロビーに戻る')}
            >
              <ArrowLeft className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">{t('Lobby', '返回大厅', '로비', 'ロビー')}</span>
            </Link>

            <span className="font-display text-base sm:text-xl font-bold tracking-tight text-foreground truncate">
              {t('Stats & Leaderboard', '战绩与胜率排行', '전적 및 승률 랭킹', '戦績・勝率ランキング')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={rulesHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{t('Rules', '规则', '규칙', 'ルール')}</span>
            </Link>
            <Link
              href={strategyHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{t('Strategy', '攻略', '공략', '戦略')}</span>
            </Link>
            <LanguageToggleButton compact className="h-10 sm:h-9" />
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="h-10 w-10 sm:h-9 sm:w-9 rounded-xl shrink-0"
              title={
                theme === 'light'
                  ? t('Switch to dark mode', '切换深色模式', '다크 모드로 전환', 'ダークモードに切替')
                  : t('Switch to light mode', '切换浅色模式', '라이트 모드로 전환', 'ライトモードに切替')
              }
              aria-label={t('Toggle theme', '切换明暗主题', '테마 전환', 'テーマ切替')}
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

      <main id="main-content" className="flex-1 max-w-6xl mx-auto w-full px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-7">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t(
              'Global Win Rate Leaderboard & Match History',
              '全服胜率排行榜与个人历史战绩',
              '전체 승률 랭킹 & 개인 대국 전적',
              '全体勝率ランキング＆個人対戦履歴'
            )}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
            {t(
              'Live win-rate rankings, 2–1–3 championship podium, recent 8-match form, and personal match records across real 2–4 player Da Vinci Code (Coda) online matches.',
              '统计真实 2–4 人在线《达芬奇密码》（Coda）对局的全服胜率排行、三阶冠军领奖台、近 8 场走势与个人历史战绩。',
              '실제 2~4인 온라인 다빈치 코드(Coda) 대국의 실시간 전체 승률 랭킹, 2–1–3 챔피언 포디움, 최근 8경기 흐름과 개인 전적을 확인하세요.',
              '2〜4人オンラインのアルゴ（ダ・ヴィンチ・コード）実戦に基づく全体勝率ランキング、表彰台、直近8戦の調子、個人対戦履歴を確認できます。'
            )}
          </p>
        </div>
        {error && !isLoading && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <span>{translateServerError(error, lang)}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchStatsData(currentUsername)}
              className="shrink-0"
            >
              {t('Retry', '重试', '다시 시도', '再試行')}
            </Button>
          </div>
        )}

        {/* Personal Summary Banner when logged in */}
        {currentUsername && myLeaderboardEntry && !isLoading && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="baize-felt rounded-2xl p-3.5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5"
          >
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-jade text-jade-foreground font-display font-bold text-lg sm:text-xl flex items-center justify-center shrink-0 shadow-[0_6px_16px_-8px_hsl(var(--jade)/0.65)]">
                {currentUsername.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="font-display font-bold text-lg text-foreground truncate">
                  {currentUsername}
                </div>
                <div className="text-[13px] text-muted-foreground tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span>
                    {pickLocale(lang, {
                      en: (
                        <>
                          Global Rank{' '}
                          <strong className="text-brass font-bold">#{myLeaderboardEntry.rank}</strong>
                        </>
                      ),
                      zh: (
                        <>
                          全服排名第{' '}
                          <strong className="text-brass font-bold">{myLeaderboardEntry.rank}</strong> 位
                        </>
                      ),
                      ko: (
                        <>
                          전체 <strong className="text-brass font-bold">{myLeaderboardEntry.rank}위</strong>
                        </>
                      ),
                      ja: (
                        <>
                          全体 <strong className="text-brass font-bold">{myLeaderboardEntry.rank}位</strong>
                        </>
                      ),
                    })}
                  </span>
                  {recentForm.length > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-border">|</span>
                      <span>
                        {t(
                          `Last ${recentForm.length}`,
                          `近 ${recentForm.length} 场`,
                          `최근 ${recentForm.length}경기`,
                          `直近${recentForm.length}戦`
                        )}
                      </span>
                      <span
                        className="inline-flex items-center gap-1"
                        aria-label={t(
                          `Recent form: ${recentForm.map((m) => (m.isWinner ? 'Win' : 'Loss')).join(', ')}`,
                          `近期战绩：${recentForm.map((m) => (m.isWinner ? '胜' : '负')).join('、')}`,
                          `최근 전적: ${recentForm.map((m) => (m.isWinner ? '승' : '패')).join(', ')}`,
                          `直近成績：${recentForm.map((m) => (m.isWinner ? '勝' : '敗')).join('・')}`
                        )}
                      >
                        {recentForm.map((match) => (
                          <span
                            key={match.id}
                            title={t(
                              `Match #${match.matchNumber}: ${match.isWinner ? 'Win' : 'Loss'}`,
                              `第 ${match.matchNumber} 场：${match.isWinner ? '胜利' : '失败'}`,
                              `${match.matchNumber}번째 대국: ${match.isWinner ? '승리' : '패배'}`,
                              `第${match.matchNumber}戦：${match.isWinner ? '勝利' : '敗北'}`
                            )}
                            className={`w-2.5 h-2.5 rounded-full ring-1 ring-black/10 dark:ring-white/15 ${
                              match.isWinner ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                        ))}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-7 tabular-nums pt-3 lg:pt-0 border-t lg:border-t-0 border-border/55">
              {/* Win-rate radial progress ring */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 68 68" aria-hidden="true">
                    <circle
                      cx="34"
                      cy="34"
                      r={winRateRingRadius}
                      fill="none"
                      stroke="hsl(var(--border))"
                      strokeOpacity="0.65"
                      strokeWidth="5.5"
                    />
                    <circle
                      cx="34"
                      cy="34"
                      r={winRateRingRadius}
                      fill="none"
                      stroke="hsl(var(--brass))"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeDasharray={winRateRingCircumference}
                      strokeDashoffset={winRateRingOffset}
                      className="transition-[stroke-dashoffset] duration-500 ease-out"
                    />
                  </svg>
                  <span className="absolute font-display text-xs sm:text-sm font-bold text-brass leading-none">
                    {myLeaderboardEntry.winRate}%
                  </span>
                </div>
                <div className="hidden sm:block text-[12px] text-muted-foreground leading-tight">
                  <div className="font-semibold text-foreground/90">
                    {t('Win Rate', '综合胜率', '종합 승률', '総合勝率')}
                  </div>
                  <div className="mt-0.5">
                    {t(
                      `${myLeaderboardEntry.totalWins}W / ${myLeaderboardEntry.totalLosses}L`,
                      `${myLeaderboardEntry.totalWins}胜 / ${myLeaderboardEntry.totalLosses}负`,
                      `${myLeaderboardEntry.totalWins}승 / ${myLeaderboardEntry.totalLosses}패`,
                      `${myLeaderboardEntry.totalWins}勝 / ${myLeaderboardEntry.totalLosses}敗`
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 sm:flex-none grid grid-cols-3 gap-2 sm:gap-6 text-center min-w-0">
                <div>
                  <div className="text-[11.5px] sm:text-[12px] text-muted-foreground">
                    {t('Wins', '胜场', '승리', '勝利')}
                  </div>
                  <div className="font-display text-lg sm:text-xl font-bold text-jade mt-0.5">
                    {myLeaderboardEntry.totalWins}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] sm:text-[12px] text-muted-foreground">
                    {t('Losses', '负场', '패배', '敗北')}
                  </div>
                  <div className="font-display text-lg sm:text-xl font-bold text-destructive mt-0.5">
                    {myLeaderboardEntry.totalLosses}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] sm:text-[12px] text-muted-foreground">
                    {t('Games', '总对局', '총 대국', '総対局')}
                  </div>
                  <div className="font-display text-lg sm:text-xl font-bold text-foreground mt-0.5">
                    {myLeaderboardEntry.totalGames}
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* Mobile Segmented Tab Switcher (Desktop shows both cards stacked cleanly) */}
        {!requiresAuth && !requiresPermanentAccount && (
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
            <span>{t('Leaderboard', '全服排行', '전체 랭킹', 'ランキング')}</span>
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
            <span>{t('My History', '我的历史', '내 전적', '対戦履歴')}</span>
          </button>
        </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 salon-panel rounded-2xl">
            <div className="w-9 h-9 border-[3px] border-jade border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground text-sm">
              {t(
                'Loading stats and global leaderboard...',
                '正在载入战绩与全服排行榜...',
                '전적 및 전체 랭킹 불러오는 중...',
                '戦績と全体ランキングを読み込み中...'
              )}
            </p>
          </div>
        ) : requiresAuth || requiresPermanentAccount ? (
          <section className="salon-panel rounded-2xl p-6 sm:p-10 text-center space-y-5 max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-brass-soft border border-brass/30 text-brass flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                {requiresPermanentAccount
                  ? t(
                      'Upgrade Account to View Rankings',
                      '升级为正式账号后查看排行榜',
                      '정식 계정으로 전환 후 랭킹 확인',
                      '正式アカウント移行後にランキングを表示'
                    )
                  : t(
                      'Sign In to View Live Rankings',
                      '登录后查看全服实时胜率榜',
                      '로그인 후 실시간 랭킹 확인',
                      'ログインしてリアルタイムランキングを表示'
                    )}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg mx-auto">
                {requiresPermanentAccount
                  ? t(
                      'Guest accounts cannot view the global leaderboard or ranked stats. Set a password in the lobby to upgrade your account and unlock full rankings.',
                      '游客账号暂时无法查看全服排行榜。请返回大厅点击「转为正式账号」补设密码，即可保留战绩并解锁完整排行榜。',
                      '게스트 계정은 전체 랭킹을 열람할 수 없습니다. 로비에서 비밀번호를 설정해 정식 계정으로 전환하면 전적을 유지한 채 랭킹을 이용할 수 있습니다.',
                      'ゲストアカウントでは全体ランキングを閲覧できません。ロビーでパスワードを設定して正式アカウントへ移行すると、戦績を保持したままランキングを確認できます。'
                    )
                  : t(
                      'Live player win rates, the championship podium, and personal match history are available to signed-in players. Create a free account in seconds to start playing and climbing the ranks.',
                      '全服真实玩家胜率排名、冠军领奖台与个人历史战绩面向登录玩家开放。免费注册账号后即可开局对战并自动记录战绩。',
                      '실시간 승률 랭킹, 챔피언 포디움, 개인 대국 기록은 로그인한 플레이어에게 공개됩니다. 무료 계정을 만들고 바로 대국을 시작해 보세요.',
                      'プレイヤー勝率ランキング、表彰台、個人対戦履歴はログイン会員向け機能です。無料アカウントを作成して今すぐ対戦を始めましょう。'
                    )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
              >
                <span>
                  {requiresPermanentAccount
                    ? t(
                        'Go to Lobby to Upgrade',
                        '返回大厅升级正式账号',
                        '로비에서 정식 계정 전환',
                        'ロビーで正式登録へ移行'
                      )
                    : t(
                        'Sign In / Register in Lobby',
                        '前往大厅登录 / 注册',
                        '로비에서 로그인 / 회원가입',
                        'ロビーでログイン / 新規登録'
                      )}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={rulesHref}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-jade" />
                <span>{t('Read Rules & FAQ', '查看完整规则', '전체 규칙 보기', 'ルールを見る')}</span>
              </Link>
              <Link
                href={strategyHref}
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
              >
                <Compass className="w-4 h-4 text-brass" />
                <span>{t('Strategy Guide', '进阶策略攻略', '전략 공략 보기', '戦略ガイド')}</span>
              </Link>
            </div>
          </section>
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
                  <span>{t('Global Win Rate Leaderboard', '全服胜率排行榜', '전체 승률 랭킹', '全体勝率ランキング')}</span>
                </CardTitle>
                <p className="text-muted-foreground text-sm mt-1">
                  {t(
                    'Ranked from highest to lowest win rate',
                    '按历史对战胜率由高到低排列',
                    '역대 대국 승률 내림차순 정렬',
                    '通算勝率の高い順に表示'
                  )}
                </p>
              </CardHeader>
              <CardContent className="p-0">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    {t(
                      'No player records yet. Complete your first match to join the leaderboard.',
                      '暂无玩家数据，完成首场对局即可上榜。',
                      '아직 등록된 전적이 없습니다. 첫 대국을 완료하고 랭킹에 올라 보세요.',
                      'まだ記録がありません。最初の対局を終えるとランキングに掲載されます。'
                    )}
                  </div>
                ) : (
                  <>
                    {/* Championship Podium (2 - 1 - 3 layout) */}
                    {podiumEntries.length >= 2 && (
                      <div className="px-2.5 sm:px-6 pt-4 sm:pt-5 pb-5 sm:pb-6 border-b border-border/70 bg-gradient-to-b from-surface-subtle/50 to-transparent">
                        <div
                          className={`grid items-end gap-1.5 sm:gap-4 mx-auto ${
                            podiumEntries.length === 2
                              ? 'grid-cols-2 max-w-md'
                              : 'grid-cols-3 max-w-2xl'
                          }`}
                        >
                          {(podiumEntries.length === 2
                            ? [podiumEntries[1], podiumEntries[0]]
                            : [podiumEntries[1], podiumEntries[0], podiumEntries[2]]
                          ).map((entry, idx) => {
                            const isFirst = entry.rank === 1;
                            const isSecond = entry.rank === 2;
                            const isSelf = currentUsername && entry.username === currentUsername;

                            const pedestalHeight = isFirst
                              ? 'pt-5 pb-4 sm:pt-7 sm:pb-6'
                              : isSecond
                                ? 'pt-4 pb-3.5 sm:pt-5 sm:pb-4.5'
                                : 'pt-3.5 pb-3 sm:pt-4 sm:pb-3.5';

                            const frameStyle = isFirst
                              ? 'border-brass/60 bg-gradient-to-b from-brass-soft/85 via-surface to-surface shadow-[0_12px_30px_-14px_hsl(var(--brass)/0.55),inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[0_14px_34px_-16px_rgba(232,184,82,0.28)]'
                              : isSecond
                                ? 'border-slate-300/80 dark:border-slate-400/35 bg-gradient-to-b from-slate-200/65 via-surface to-surface dark:from-slate-400/12'
                                : 'border-amber-700/40 dark:border-amber-600/35 bg-gradient-to-b from-amber-700/14 via-surface to-surface dark:from-amber-600/12';

                            const badgeStyle = isFirst
                              ? 'bg-brass text-brass-foreground'
                              : isSecond
                                ? 'bg-slate-400 text-slate-950 dark:bg-slate-300'
                                : 'bg-amber-700 text-amber-50 dark:bg-amber-600';

                            const accentText = isFirst
                              ? 'text-brass'
                              : isSecond
                                ? 'text-slate-600 dark:text-slate-300'
                                : 'text-amber-700 dark:text-amber-400';

                            return (
                              <motion.div
                                key={entry.username}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.28,
                                  delay: isFirst ? 0.05 : idx * 0.08 + 0.1,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className={`relative rounded-2xl border px-1.5 sm:px-4 text-center flex flex-col items-center min-w-0 ${pedestalHeight} ${frameStyle}`}
                              >
                                {isFirst && (
                                  <Crown
                                    className="w-4 h-4 sm:w-6 sm:h-6 text-brass fill-current mb-1 drop-shadow-[0_2px_6px_rgba(196,144,44,0.45)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="relative mb-2">
                                  <div
                                    className={`${
                                      isFirst
                                        ? 'w-10 h-10 sm:w-14 sm:h-14 text-base sm:text-xl ring-2 ring-brass/60'
                                        : 'w-8 h-8 sm:w-11 sm:h-11 text-xs sm:text-base ring-1 ring-border'
                                    } rounded-xl flex items-center justify-center font-display font-bold ${
                                      isFirst
                                        ? 'bg-brass/18 text-brass'
                                        : 'bg-surface-subtle text-foreground'
                                    }`}
                                  >
                                    {entry.username.charAt(0).toUpperCase()}
                                  </div>
                                  <span
                                    className={`absolute -bottom-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full text-[10px] sm:text-[11px] font-display font-bold flex items-center justify-center shadow-sm tabular-nums ${badgeStyle}`}
                                  >
                                    {entry.rank}
                                  </span>
                                </div>

                                <div className="w-full min-w-0 flex items-center justify-center gap-0.5 sm:gap-1 mt-0.5">
                                  <span
                                    className={`font-bold truncate ${
                                      isFirst ? 'text-[13px] sm:text-base' : 'text-[11.5px] sm:text-sm'
                                    } ${isSelf ? 'text-jade' : 'text-foreground'}`}
                                  >
                                    {entry.username}
                                  </span>
                                  {isSelf && (
                                    <span className="shrink-0 bg-jade text-jade-foreground text-[9px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded-full leading-none">
                                      {t('You', '我', '나', '自分')}
                                    </span>
                                  )}
                                </div>

                                <div
                                  className={`font-display font-bold tabular-nums mt-1.5 leading-none ${
                                    isFirst ? 'text-lg sm:text-3xl' : 'text-[15px] sm:text-xl'
                                  } ${accentText}`}
                                >
                                  {entry.winRate}%
                                </div>
                                <div className="text-[10.5px] sm:text-xs text-muted-foreground mt-1.5 tabular-nums leading-tight">
                                  <span className="sm:hidden">
                                    {t(
                                      `${entry.totalWins}W/${entry.totalGames}G`,
                                      `${entry.totalWins}胜/${entry.totalGames}局`,
                                      `${entry.totalWins}승/${entry.totalGames}판`,
                                      `${entry.totalWins}勝/${entry.totalGames}戦`
                                    )}
                                  </span>
                                  <span className="hidden sm:inline">
                                    {t(
                                      `${entry.totalWins}W · ${entry.totalGames}G`,
                                      `${entry.totalWins} 胜 · ${entry.totalGames} 场`,
                                      `${entry.totalWins}승 · ${entry.totalGames}판`,
                                      `${entry.totalWins}勝 · ${entry.totalGames}戦`
                                    )}
                                  </span>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                          <tr>
                            <th className="py-3.5 px-6 font-semibold w-24">{t('Rank', '排名', '순위', '順位')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Player', '玩家', '플레이어', 'プレイヤー')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Wins', '胜场', '승리', '勝利')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Games', '总场次', '총 대국', '対局数')}</th>
                            <th className="py-3.5 px-6 font-semibold w-52">{t('Win Rate', '胜率', '승률', '勝率')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60 tabular-nums">
                          {leaderboard.map((item) => {
                            const isRank1 = item.rank === 1;
                            const isSelf = currentUsername && item.username === currentUsername;
                            const barWidth = Math.max(0, Math.min(100, item.winRate));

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
                                      isRank1
                                        ? 'text-brass'
                                        : item.rank === 2
                                          ? 'text-slate-600 dark:text-slate-300'
                                          : item.rank === 3
                                            ? 'text-amber-700 dark:text-amber-400'
                                            : 'text-muted-foreground'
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
                                      <span className="text-[12px] text-jade font-semibold">
                                        {t('(You)', '（我）', '(나)', '（自分）')}
                                      </span>
                                    )}
                                  </span>
                                </td>
                                <td className="py-3.5 px-6 font-display font-bold text-jade">
                                  {t(`${item.totalWins} W`, `${item.totalWins} 胜`, `${item.totalWins}승`, `${item.totalWins}勝`)}
                                </td>
                                <td className="py-3.5 px-6 font-display font-semibold text-muted-foreground">
                                  {t(`${item.totalGames} G`, `${item.totalGames} 场`, `${item.totalGames}판`, `${item.totalGames}戦`)}
                                </td>
                                <td className="py-3.5 px-6">
                                  <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 bg-surface-subtle rounded-full overflow-hidden border border-border/50">
                                      <div
                                        className={`h-full rounded-full transition-[width] duration-500 ease-out ${
                                          isRank1
                                            ? 'bg-gradient-to-r from-brass/80 to-brass'
                                            : isSelf
                                              ? 'bg-gradient-to-r from-jade/80 to-jade'
                                              : 'bg-gradient-to-r from-jade/75 to-brass/85'
                                        }`}
                                        style={{ width: `${barWidth}%` }}
                                      />
                                    </div>
                                    <span className="font-display font-bold text-brass text-base w-14 text-right shrink-0">
                                      {item.winRate}%
                                    </span>
                                  </div>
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
                        const barWidth = Math.max(0, Math.min(100, item.winRate));

                        return (
                          <div
                            key={item.username}
                            className={`px-4 py-3.5 space-y-2 ${
                              isRank1
                                ? 'bg-brass-soft/55'
                                : isSelf
                                  ? 'bg-jade-soft/45'
                                  : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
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
                                    {isRank1 && (
                                      <Crown className="w-3.5 h-3.5 text-brass fill-current shrink-0" />
                                    )}
                                    {isSelf && (
                                      <span className="shrink-0 text-[11px] font-semibold text-jade">
                                        {t('(You)', '（我）', '(나)', '（自分）')}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[12.5px] text-muted-foreground">
                                    {t(
                                      `${item.totalWins}W / ${item.totalGames}G`,
                                      `${item.totalWins} 胜 / ${item.totalGames} 场`,
                                      `${item.totalWins}승 / ${item.totalGames}판`,
                                      `${item.totalWins}勝 / ${item.totalGames}戦`
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-display text-lg font-bold text-brass leading-tight">
                                  {item.winRate}%
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                  {t('Win Rate', '胜率', '승률', '勝率')}
                                </div>
                              </div>
                            </div>

                            <div className="h-1.5 w-full bg-surface-subtle rounded-full overflow-hidden border border-border/45">
                              <div
                                className={`h-full rounded-full ${
                                  isRank1
                                    ? 'bg-gradient-to-r from-brass/80 to-brass'
                                    : isSelf
                                      ? 'bg-gradient-to-r from-jade/80 to-jade'
                                      : 'bg-gradient-to-r from-jade/75 to-brass/85'
                                }`}
                                style={{ width: `${barWidth}%` }}
                              />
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
                    <span>{t('Personal Match History', '个人对战历史', '개인 대국 기록', '個人対戦履歴')}</span>
                  </div>
                  {currentUsername && (
                    <span className="text-[13px] font-medium text-muted-foreground">
                      {t('Player: ', '玩家：', '플레이어: ', 'プレイヤー：')}
                      <strong className="text-foreground font-bold">{currentUsername}</strong>
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {!currentUsername ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    {t(
                      'Sign in to automatically track and view your personal match history.',
                      '登录后即可自动记录并查看个人历史对局。',
                      '로그인하면 개인 대국 기록이 자동으로 저장·표시됩니다.',
                      'ログインすると個人対戦履歴が自動記録され閲覧できます。'
                    )}
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-12 px-4 text-muted-foreground text-sm">
                    {t(
                      'No completed matches yet. Head to the lobby to play your first game.',
                      '暂无已完成的对局记录，快去大厅开启第一局吧。',
                      '완료된 대국 기록이 아직 없습니다. 로비에서 첫 게임을 시작해 보세요.',
                      '完了した対局記録はまだありません。ロビーから最初の対局を始めましょう。'
                    )}
                  </div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-surface-subtle/75 text-muted-foreground text-[13px] border-b border-border/70">
                          <tr>
                            <th className="py-3.5 px-6 font-semibold">{t('Match', '场次', '회차', '試合')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Result', '胜负', '결과', '勝敗')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Win Rate Then', '当时胜率', '당시 승률', '当時勝率')}</th>
                            <th className="py-3.5 px-6 font-semibold">{t('Started At', '开赛时间', '시작 시각', '開始時刻')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60 text-foreground/90 tabular-nums">
                          {history.map((item) => (
                            <tr
                              key={item.id}
                              className={`transition-colors hover:bg-surface-subtle/50 border-l-[3px] ${
                                item.isWinner
                                  ? 'border-l-emerald-500 bg-emerald-500/[0.02]'
                                  : 'border-l-rose-500 bg-rose-500/[0.02]'
                              }`}
                            >
                              <td className="py-3.5 px-6 font-display font-bold text-foreground">
                                {t(
                                  `Match #${item.matchNumber}`,
                                  `第 ${item.matchNumber} 场`,
                                  `${item.matchNumber}회차`,
                                  `第${item.matchNumber}戦`
                                )}
                              </td>
                              <td className="py-3.5 px-6">
                                {item.isWinner ? (
                                  <span className="inline-flex items-center gap-1 text-jade font-bold">
                                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                                    {t('Win', '胜利', '승리', '勝利')}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-destructive font-semibold">
                                    <XCircle className="w-4 h-4 shrink-0" />
                                    {t('Loss', '失败', '패배', '敗北')}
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
                        <div
                          key={item.id}
                          className={`px-4 py-3.5 flex items-center justify-between gap-3 border-l-[3px] ${
                            item.isWinner
                              ? 'border-l-emerald-500 bg-emerald-500/[0.03]'
                              : 'border-l-rose-500 bg-rose-500/[0.03]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-sm text-foreground">
                                {t(
                                  `Match #${item.matchNumber}`,
                                  `第 ${item.matchNumber} 场`,
                                  `${item.matchNumber}회차`,
                                  `第${item.matchNumber}戦`
                                )}
                              </span>
                              {item.isWinner ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-jade">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {t('Win', '胜利', '승리', '勝利')}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                                  <XCircle className="w-3.5 h-3.5" />
                                  {t('Loss', '失败', '패배', '敗北')}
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
                            <div className="text-[11px] text-muted-foreground">
                              {t('Win Rate Then', '当时胜率', '당시 승률', '当時勝率')}
                            </div>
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
