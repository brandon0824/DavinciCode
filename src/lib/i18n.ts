'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from './analytics';
export { CORE_FAQ_ITEMS_EN } from './seo';

export type Locale = 'en' | 'zh' | 'ko' | 'ja';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'zh', 'ko', 'ja'] as const;

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-CN',
  ko: 'ko',
  ja: 'ja',
};

export const LOCALE_HREFLANG: Record<Locale, string> = {
  en: 'en',
  zh: 'zh-Hans',
  ko: 'ko',
  ja: 'ja',
};

export const LOCALE_PREFIX: Record<Locale, string> = {
  en: '',
  zh: '/zh',
  ko: '/ko',
  ja: '/ja',
};

export const LOCALE_DATE_TAG: Record<Locale, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  ko: 'ko-KR',
  ja: 'ja-JP',
};

export const LOCALE_LABELS: Record<Locale, { native: string; short: string }> = {
  en: { native: 'English', short: 'EN' },
  zh: { native: '简体中文', short: '中文' },
  ko: { native: '한국어', short: '한국어' },
  ja: { native: '日本語', short: '日本語' },
};

export type GuideRoutePath = '' | '/rules' | '/strategy' | '/coda-vs-algo' | '/puzzles' | '/solo' | '/daily';

export function getLocalizedGuidePath(route: GuideRoutePath, locale: Locale): string {
  const prefix = LOCALE_PREFIX[locale];
  if (!route) return prefix || '/';
  return `${prefix}${route}`;
}

export function buildLocaleRouteMap(route: GuideRoutePath): Record<Locale, string> {
  return {
    en: getLocalizedGuidePath(route, 'en'),
    zh: getLocalizedGuidePath(route, 'zh'),
    ko: getLocalizedGuidePath(route, 'ko'),
    ja: getLocalizedGuidePath(route, 'ja'),
  };
}

export function pickLocale<T>(lang: Locale, map: Record<Locale, T>): T {
  return map[lang] ?? map.en;
}

export function normalizeLocaleInput(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh';
  if (lower === 'ko' || lower.startsWith('ko-')) return 'ko';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  return null;
}

const LANG_STORAGE_KEY = 'davinci_lang';

interface LanguageContextValue {
  lang: Locale;
  isEn: boolean;
  setLang: (next: Locale) => void;
  toggleLang: () => void;
}

const LanguageContext = React.createContext<LanguageContextValue>({
  lang: DEFAULT_LOCALE,
  isEn: true,
  setLang: () => {},
  toggleLang: () => {},
});

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = normalizeLocaleInput(params.get('lang'));
    if (queryLang) {
      window.localStorage.setItem(LANG_STORAGE_KEY, queryLang);
      return queryLang;
    }
    const saved = normalizeLocaleInput(window.localStorage.getItem(LANG_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LOCALE;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lang, setLangState] = React.useState<Locale>(DEFAULT_LOCALE);

  React.useEffect(() => {
    const initial = readStoredLocale();
    setLangState(initial);
  }, []);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const isZhPath = pathname === '/zh' || Boolean(pathname?.startsWith('/zh/'));
    const isKoPath = pathname === '/ko' || Boolean(pathname?.startsWith('/ko/'));
    const isJaPath = pathname === '/ja' || Boolean(pathname?.startsWith('/ja/'));
    const isEnStaticGuidePath =
      pathname === '/rules' ||
      pathname === '/strategy' ||
      pathname === '/coda-vs-algo' ||
      pathname === '/puzzles' ||
      pathname === '/solo';

    const effectiveLang: Locale = isZhPath
      ? 'zh'
      : isKoPath
        ? 'ko'
        : isJaPath
          ? 'ja'
          : isEnStaticGuidePath
            ? 'en'
            : lang;

    document.documentElement.lang = LOCALE_HTML_LANG[effectiveLang];
  }, [pathname, lang]);

  const setLang = React.useCallback((next: Locale) => {
    setLangState((prev) => {
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch {
          // ignore storage errors
        }
        document.documentElement.lang = LOCALE_HTML_LANG[next];
        if (prev !== next) {
          trackEvent('language_switch', { to: next });
        }
      }
      return next;
    });
  }, []);

  const toggleLang = React.useCallback(() => {
    setLangState((prev) => {
      const idx = SUPPORTED_LOCALES.indexOf(prev);
      const next: Locale = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch {
          // ignore
        }
        document.documentElement.lang = LOCALE_HTML_LANG[next];
        trackEvent('language_switch', { to: next });
      }
      return next;
    });
  }, []);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang,
      toggleLang,
    }),
    [lang, setLang, toggleLang]
  );

  return React.createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage(): LanguageContextValue {
  return React.useContext(LanguageContext);
}

/**
 * Translates backend-generated Chinese room/game logs into natural English, Korean, or Japanese
 * without changing any backend game logic or database payloads.
 */
export function translateServerLog(log: string, lang: Locale): string {
  if (lang === 'zh' || !log) return log;

  if (log === '游戏开始！包含了黑白两张【-】任意百搭牌。') {
    return pickLocale(lang, {
      en: 'Game started! Includes both Black and White Wildcard [-] tiles.',
      zh: log,
      ko: '게임 시작! 검은색·흰색 조커 [-] 타일이 포함되어 있습니다.',
      ja: 'ゲーム開始！黒・白2枚のジョーカー【-】が含まれています。',
    });
  }
  if (log === '所有玩家已完成私密手牌整理，游戏开始！') {
    return pickLocale(lang, {
      en: 'All players finished private setup. Let the match begin!',
      zh: log,
      ko: '모든 플레이어가 비공개 초기 배치를 마쳤습니다. 대결을 시작합니다!',
      ja: '全員の非公開セットアップが完了しました。対局開始！',
    });
  }

  let m: RegExpMatchArray | null;

  if ((m = log.match(/^📢 玩家【(.+)】加入了房间$/))) {
    return pickLocale(lang, {
      en: `📢 ${m[1]} joined the room.`,
      zh: log,
      ko: `📢 ${m[1]}님이 방에 입장했습니다.`,
      ja: `📢 ${m[1]}さんがルームに参加しました。`,
    });
  }
  if ((m = log.match(/^🚪 玩家【(.+)】已主动离开房间$/))) {
    return pickLocale(lang, {
      en: `🚪 ${m[1]} left the room.`,
      zh: log,
      ko: `🚪 ${m[1]}님이 방을 나갔습니다.`,
      ja: `🚪 ${m[1]}さんがルームを退出しました。`,
    });
  }
  if ((m = log.match(/^⚠️ 玩家【(.+)】因断开连接\/关闭页面已离线，已自动移出房间$/))) {
    return pickLocale(lang, {
      en: `⚠️ ${m[1]} disconnected and was automatically removed from the room.`,
      zh: log,
      ko: `⚠️ ${m[1]}님의 연결이 끊어져 방에서 자동 퇴장되었습니다.`,
      ja: `⚠️ ${m[1]}さんの接続が切れたため、ルームから自動退出されました。`,
    });
  }
  if ((m = log.match(/^(.+) 摸了一张(黑色|白色)牌。$/))) {
    const isBlack = m[2] === '黑色';
    return pickLocale(lang, {
      en: `${m[1]} drew a ${isBlack ? 'Black' : 'White'} tile.`,
      zh: log,
      ko: `${m[1]}님이 ${isBlack ? '검은색 타일' : '흰색 타일'}을 1장 뽑았습니다.`,
      ja: `${m[1]}さんが${isBlack ? '黒カード' : '白カード'}を1枚引きました。`,
    });
  }
  if (
    (m = log.match(
      /^(.+) 猜对了 (.+) 的第 (\d+) 张牌，数值确实是 (任意百搭牌 \[-\]|\[\d+\])！$/
    ))
  ) {
    const isWild = m[4].includes('-');
    return pickLocale(lang, {
      en: `${m[1]} guessed ${m[2]}'s tile #${m[3]} correctly — it is ${isWild ? 'Wildcard [-]' : m[4]}!`,
      zh: log,
      ko: `${m[1]}님이 ${m[2]}님의 ${m[3]}번째 타일을 ${isWild ? '조커 [-]' : m[4]}로 정확히 맞혔습니다!`,
      ja: `${m[1]}さんが${m[2]}さんの${m[3]}枚目を${isWild ? 'ジョーカー[-]' : m[4]}と見事に的中！`,
    });
  }
  if (
    (m = log.match(
      /^(.+) 猜测 (.+) 的第 (\d+) 张牌是 (任意百搭牌 \[-\]|\[\d+\])，但是猜错了！$/
    ))
  ) {
    const isWild = m[4].includes('-');
    return pickLocale(lang, {
      en: `${m[1]} guessed ${m[2]}'s tile #${m[3]} as ${isWild ? 'Wildcard [-]' : m[4]}, and missed!`,
      zh: log,
      ko: `${m[1]}님이 ${m[2]}님의 ${m[3]}번째 타일을 ${isWild ? '조커 [-]' : m[4]}로 추리했지만 틀렸습니다!`,
      ja: `${m[1]}さんが${m[2]}さんの${m[3]}枚目を${isWild ? 'ジョーカー[-]' : m[4]}とアタックしましたが外れました！`,
    });
  }
  if ((m = log.match(/^(.+) 必须公开自己的一张牌。$/))) {
    return pickLocale(lang, {
      en: `${m[1]} must reveal one of their own tiles.`,
      zh: log,
      ko: `${m[1]}님은 자신의 타일 1장을 공개해야 합니다.`,
      ja: `${m[1]}さんは自分のカードを1枚公開します。`,
    });
  }
  if ((m = log.match(/^回合结束。现在是 (.+) 的回合。$/))) {
    return pickLocale(lang, {
      en: `Turn ended. It is now ${m[1]}'s turn.`,
      zh: log,
      ko: `차례가 종료되었습니다. 이제 ${m[1]}님의 차례입니다.`,
      ja: `ターン終了。次は${m[1]}さんのターンです。`,
    });
  }
  if ((m = log.match(/^(.+) 选择结束猜测，跳过回合。现在是 (.+) 的回合。$/))) {
    return pickLocale(lang, {
      en: `${m[1]} stopped guessing and passed. Now it's ${m[2]}'s turn.`,
      zh: log,
      ko: `${m[1]}님이 추리를 멈추고 차례를 넘겼습니다. 이제 ${m[2]}님의 차례입니다.`,
      ja: `${m[1]}さんがステイしてターン終了。次は${m[2]}さんのターンです。`,
    });
  }
  if ((m = log.match(/^🏳️ 玩家 (.+) 选择主动认输，手牌已全部公开！$/))) {
    return pickLocale(lang, {
      en: `🏳️ ${m[1]} surrendered — all of their tiles are now revealed!`,
      zh: log,
      ko: `🏳️ ${m[1]}님이 기권하여 모든 타일이 공개되었습니다!`,
      ja: `🏳️ ${m[1]}さんが降参し、すべてのカードが公開されました！`,
    });
  }
  if ((m = log.match(/^🎉 恭喜 (.+) 击败了所有对手，获得了最后的胜利！$/))) {
    return pickLocale(lang, {
      en: `🎉 Congratulations to ${m[1]} for defeating all opponents and winning the match!`,
      zh: log,
      ko: `🎉 축하합니다! ${m[1]}님이 모든 상대를 꺾고 최종 승리했습니다!`,
      ja: `🎉 おめでとう！${m[1]}さんが全プレイヤーを破り勝利しました！`,
    });
  }
  if ((m = log.match(/^🎉 由于其他玩家已全部退出或出局，恭喜 (.+) 获得了最后的胜利！$/))) {
    return pickLocale(lang, {
      en: `🎉 All other players left or were eliminated — ${m[1]} wins the match!`,
      zh: log,
      ko: `🎉 다른 플레이어가 모두 탈락하거나 퇴장하여 ${m[1]}님이 승리했습니다!`,
      ja: `🎉 他のプレイヤーが全員脱落・退出したため、${m[1]}さんの勝利です！`,
    });
  }
  if ((m = log.match(/^🎉 恭喜 (.+) 获得了最后的胜利！$/))) {
    return pickLocale(lang, {
      en: `🎉 Congratulations to ${m[1]} for winning the match!`,
      zh: log,
      ko: `🎉 축하합니다! ${m[1]}님이 승리했습니다!`,
      ja: `🎉 おめでとう！${m[1]}さんが勝利しました！`,
    });
  }
  if ((m = log.match(/^🎉 猜测失败后胜利者为 (.+)$/))) {
    return pickLocale(lang, {
      en: `🎉 Following the missed guess, ${m[1]} wins the match!`,
      zh: log,
      ko: `🎉 추리 실패로 인해 ${m[1]}님이 승리했습니다!`,
      ja: `🎉 アタック失敗により${m[1]}さんの勝利となりました！`,
    });
  }
  if ((m = log.match(/^由于 (.+) 退出，回合自动切换至 (.+)。$/))) {
    return pickLocale(lang, {
      en: `${m[1]} left — turn automatically passed to ${m[2]}.`,
      zh: log,
      ko: `${m[1]}님이 퇴장하여 차례가 ${m[2]}님에게 자동으로 넘어갔습니다.`,
      ja: `${m[1]}さんが退出したため、ターンが${m[2]}さんに移りました。`,
    });
  }

  return log;
}

type ErrorTranslations = { en: string; ko: string; ja: string };

const EXACT_ERROR_MAP: Record<string, ErrorTranslations> = {
  '请先登录': {
    en: 'Please sign in first.',
    ko: '먼저 로그인해 주세요.',
    ja: '先にログインしてください。',
  },
  '无权访问其他用户信息': {
    en: 'You do not have permission to view another player’s profile.',
    ko: '다른 플레이어의 프로필에 접근할 권한이 없습니다.',
    ja: '他のプレイヤーの情報にはアクセスできません。',
  },
  '未找到该用户': {
    en: 'User not found.',
    ko: '사용자를 찾을 수 없습니다.',
    ja: 'ユーザーが見つかりません。',
  },
  '获取用户战绩数据失败': {
    en: 'Failed to load player statistics.',
    ko: '플레이어 전적 데이터를 불러오지 못했습니다.',
    ja: 'プレイヤー戦績の取得に失敗しました。',
  },
  '用户名和密码不能为空': {
    en: 'Username and password are required.',
    ko: '아이디와 비밀번호를 입력해 주세요.',
    ja: 'ユーザー名とパスワードを入力してください。',
  },
  '注册失败，请稍后重试': {
    en: 'Registration failed. Please try again.',
    ko: '회원가입에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    ja: '新規登録に失敗しました。しばらくして再試行してください。',
  },
  '修改密码失败': {
    en: 'Failed to change password.',
    ko: '비밀번호 변경에 실패했습니다.',
    ja: 'パスワードの変更に失敗しました。',
  },
  '登录尝试过于频繁，请稍后再试': {
    en: 'Too many sign-in attempts. Please try again shortly.',
    ko: '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
    ja: 'ログイン試行が多すぎます。しばらくしてから再試行してください。',
  },
  '用户名或密码错误': {
    en: 'Invalid username or password.',
    ko: '아이디 또는 비밀번호가 올바르지 않습니다.',
    ja: 'ユーザー名またはパスワードが間違っています。',
  },
  '权限不足，仅管理员可访问': {
    en: 'Admin privileges required.',
    ko: '관리자만 접근할 수 있습니다.',
    ja: '管理者権限が必要です。',
  },
  '权限不足': {
    en: 'Insufficient permissions.',
    ko: '권한이 부족합니다.',
    ja: '権限が不足しています。',
  },
  '用户名不能为空': {
    en: 'Username cannot be empty.',
    ko: '아이디를 입력해 주세요.',
    ja: 'ユーザー名を入力してください。',
  },
  '获取用户数据失败': {
    en: 'Failed to load user records.',
    ko: '사용자 목록을 불러오지 못했습니다.',
    ja: 'ユーザーデータの取得に失敗しました。',
  },
  '重置密码失败': {
    en: 'Failed to reset password.',
    ko: '비밀번호 초기화에 실패했습니다.',
    ja: 'パスワードのリセットに失敗しました。',
  },
  '监控数据暂时不可用': {
    en: 'Monitoring data is temporarily unavailable.',
    ko: '모니터링 데이터를 일시적으로 불러올 수 없습니다.',
    ja: '監視データを一時的に取得できません。',
  },
  '房间不存在': {
    en: 'Room not found.',
    ko: '방을 찾을 수 없습니다.',
    ja: 'ルームが見つかりません。',
  },
  '同步房间状态失败': {
    en: 'Failed to sync room state.',
    ko: '방 상태 동기화에 실패했습니다.',
    ja: 'ルーム状態の同期に失敗しました。',
  },
  '加入房间失败': {
    en: 'Failed to join the room.',
    ko: '방 입장에 실패했습니다.',
    ja: 'ルームへの参加に失敗しました。',
  },
  '只有房主可以开始游戏': {
    en: 'Only the room host can start the game.',
    ko: '방장만 게임을 시작할 수 있습니다.',
    ja: 'ホストのみがゲームを開始できます。',
  },
  '开始游戏失败': {
    en: 'Failed to start the game.',
    ko: '게임 시작에 실패했습니다.',
    ja: 'ゲームの開始に失敗しました。',
  },
  '获取游戏状态失败': {
    en: 'Failed to load game state.',
    ko: '게임 상태를 불러오지 못했습니다.',
    ja: 'ゲーム状態の取得に失敗しました。',
  },
  '身份校验失败': {
    en: 'Authentication check failed.',
    ko: '인증 확인에 실패했습니다.',
    ja: '認証に失敗しました。',
  },
  '调整百搭牌位置参数不完整': {
    en: 'Missing wildcard placement parameters.',
    ko: '조커 배치 정보가 누락되었습니다.',
    ja: 'ジョーカー配置のパラメータが不足しています。',
  },
  '调整百搭牌位置失败': {
    en: 'Failed to reposition the wildcard tile.',
    ko: '조커 위치 이동에 실패했습니다.',
    ja: 'ジョーカーの位置変更に失敗しました。',
  },
  '非法游戏动作': {
    en: 'Invalid game action.',
    ko: '유효하지 않은 게임 동작입니다.',
    ja: '無効なゲーム操作です。',
  },
  '不允许提交完整对局状态，请使用动作接口': {
    en: 'Direct state submission is not allowed.',
    ko: '직접 상태 전송은 허용되지 않습니다.',
    ja: '直接の状態送信は許可されていません。',
  },
  '更新游戏状态失败': {
    en: 'Failed to update game state.',
    ko: '게임 상태 업데이트에 실패했습니다.',
    ja: 'ゲーム状態の更新に失敗しました。',
  },
  '获取房间信息失败': {
    en: 'Failed to load room details.',
    ko: '방 정보를 불러오지 못했습니다.',
    ja: 'ルーム情報の取得に失敗しました。',
  },
  '只有等待中或已结束房间的房主可以关闭房间': {
    en: 'Only the host can close a waiting or finished room.',
    ko: '대기 중이거나 종료된 방의 방장만 방을 닫을 수 있습니다.',
    ja: '待機中または終了したルームのホストのみがルームを閉じられます。',
  },
  '同步失败': {
    en: 'Live sync failed.',
    ko: '실시간 동기화에 실패했습니다.',
    ja: 'リアルタイム同期に失敗しました。',
  },
  '离开房间失败': {
    en: 'Failed to leave the room.',
    ko: '방 퇴장에 실패했습니다.',
    ja: 'ルーム退出に失敗しました。',
  },
  '获取房间列表失败': {
    en: 'Failed to load available rooms.',
    ko: '방 목록을 불러오지 못했습니다.',
    ja: 'ルーム一覧の取得に失敗しました。',
  },
  '房间名称和用户名不能为空': {
    en: 'Room name and username are required.',
    ko: '방 이름과 아이디를 입력해 주세요.',
    ja: 'ルーム名とユーザー名を入力してください。',
  },
  '自定义房间号长度应为4-10个字符': {
    en: 'Custom room code must be 4–10 characters.',
    ko: '사용자 지정 방 코드는 4~10자여야 합니다.',
    ja: 'カスタムルーム番号は4〜10文字で入力してください。',
  },
  '自定义房间号只能包含字母和数字': {
    en: 'Custom room code may contain only letters and numbers.',
    ko: '사용자 지정 방 코드는 영문자와 숫자만 사용할 수 있습니다.',
    ja: 'カスタムルーム番号は半角英数字のみ使用できます。',
  },
  '创建房间失败': {
    en: 'Failed to create the room.',
    ko: '방 생성에 실패했습니다.',
    ja: 'ルームの作成に失敗しました。',
  },
  '无权访问其他用户战绩': {
    en: 'You do not have permission to view another player’s stats.',
    ko: '다른 플레이어의 전적을 볼 권한이 없습니다.',
    ja: '他のプレイヤーの戦績は閲覧できません。',
  },
  '获取战绩与排行榜数据失败': {
    en: 'Failed to load stats and leaderboard.',
    ko: '전적과 랭킹을 불러오지 못했습니다.',
    ja: '戦績とランキングの取得に失敗しました。',
  },
  '未检测到账号，请先注册或登录账号！': {
    en: 'Please sign in or register an account first.',
    ko: '먼저 회원가입하거나 로그인해 주세요.',
    ja: '先にアカウント登録またはログインを行ってください。',
  },
  '管理员账号 (admin) 专用于全服数据管理，无建房与切局对战权限！': {
    en: 'The admin account is reserved for server management and cannot create or join games.',
    ko: '관리자(admin) 계정은 서버 관리 전용이며 방 생성 및 게임 참여가 불가합니다.',
    ja: '管理者アカウント(admin)は管理専用のため、ルーム作成や対局には参加できません。',
  },
  '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！': {
    en: 'The admin account is reserved for server management and cannot join games.',
    ko: '관리자(admin) 계정은 서버 관리 전용이며 게임 방에 참여할 수 없습니다.',
    ja: '管理者アカウント(admin)は管理専用のため、対局に参加できません。',
  },
  '未注册的用户账号，请先注册或登录账号后再创建房间！': {
    en: 'Account not registered. Please sign in or register before creating a room.',
    ko: '등록되지 않은 계정입니다. 로그인 또는 회원가입 후 방을 만들어 주세요.',
    ja: '未登録のアカウントです。ログインまたは登録後にルームを作成してください。',
  },
  '未注册的用户账号，请先在主页注册或登录账号后再进入房间！': {
    en: 'Account not registered. Please sign in or register on the home page first.',
    ko: '등록되지 않은 계정입니다. 로비에서 먼저 로그인하거나 가입해 주세요.',
    ja: '未登録のアカウントです。ロビーでログインまたは登録してください。',
  },
  '该房间号已被使用，请选择其他房间号': {
    en: 'That room code is already taken. Please choose another.',
    ko: '이미 사용 중인 방 코드입니다. 다른 코드를 입력해 주세요.',
    ja: 'このルーム番号は既に使用されています。別の番号を指定してください。',
  },
  '无法生成唯一房间号，请重试': {
    en: 'Could not generate a unique room code. Please try again.',
    ko: '고유 방 코드를 생성하지 못했습니다. 다시 시도해 주세요.',
    ja: 'ルーム番号の生成に失敗しました。再試行してください。',
  },
  '房间密码错误，无法加入': {
    en: 'Incorrect room password.',
    ko: '방 비밀번호가 올바르지 않습니다.',
    ja: 'ルームのパスワードが間違っています。',
  },
  '游戏已经开始，新玩家无法加入': {
    en: 'This match has already started.',
    ko: '이미 시작된 게임에는 입장할 수 없습니다.',
    ja: 'すでに開始された対局には参加できません。',
  },
  '房间已满': {
    en: 'This room is full.',
    ko: '방 정원이 가득 찼습니다.',
    ja: 'このルームは満員です。',
  },
  '房间状态不允许开始游戏': {
    en: 'The room is not ready to start.',
    ko: '현재 방 상태에서는 게임을 시작할 수 없습니다.',
    ja: '現在のルーム状態ではゲームを開始できません。',
  },
  '至少需要2名玩家才能开始游戏': {
    en: 'At least 2 players are required to start.',
    ko: '게임을 시작하려면 최소 2명의 플레이어가 필요합니다.',
    ja: 'ゲームを開始するには2人以上のプレイヤーが必要です。',
  },
  '房间状态已发生变化，请刷新后重试': {
    en: 'Room state changed. Please refresh and try again.',
    ko: '방 상태가 변경되었습니다. 새로고침 후 다시 시도해 주세요.',
    ja: 'ルーム状態が変更されました。再読み込みしてやり直してください。',
  },
  '对局状态字段不合法': {
    en: 'Invalid game state payload.',
    ko: '유효하지 않은 게임 상태입니다.',
    ja: 'ゲーム状態の形式が不正です。',
  },
  '对局状态超过大小限制': {
    en: 'Game state size limit exceeded.',
    ko: '게임 상태 데이터 크기 제한을 초과했습니다.',
    ja: 'ゲーム状態のサイズ上限を超えています。',
  },
  '你不是该房间玩家': {
    en: 'You are not a player in this room.',
    ko: '이 방의 참가자가 아닙니다.',
    ja: 'このルームの参加者ではありません。',
  },
  '游戏状态不存在': {
    en: 'Game state does not exist.',
    ko: '게임 상태가 존재하지 않습니다.',
    ja: 'ゲーム状態が見つかりません。',
  },
  '当前不是你的回合': {
    en: 'It is not your turn.',
    ko: '지금은 당신의 차례가 아닙니다.',
    ja: '現在はあなたのターンではありません。',
  },
  '正在私密整理手牌，请等待所有玩家完成': {
    en: 'Waiting for all players to finish private setup.',
    ko: '모든 플레이어가 비공개 초기 배치를 마칠 때까지 기다려 주세요.',
    ja: '全員の非公開セットアップ完了を待っています。',
  },
  '当前不能摸牌': {
    en: 'You cannot draw a tile right now.',
    ko: '지금은 타일을 뽑을 수 없습니다.',
    ja: '現在はカードを引けません。',
  },
  '对局状态已更新，请重新同步': {
    en: 'Game state updated. Please resync.',
    ko: '게임 상태가 업데이트되었습니다. 다시 동기화해 주세요.',
    ja: 'ゲーム状態が更新されました。再同期してください。',
  },
  '牌色参数错误': {
    en: 'Invalid tile color.',
    ko: '잘못된 타일 색상입니다.',
    ja: 'カードの色指定が不正です。',
  },
  '该颜色牌已摸完': {
    en: 'No tiles of that color remain in the deck.',
    ko: '해당 색상의 타일이 더 이상 남아있지 않습니다.',
    ja: 'その色の山札はもう残っていません。',
  },
  '当前不能猜牌': {
    en: 'You cannot guess right now.',
    ko: '지금은 추리할 수 없습니다.',
    ja: '現在はアタック（推理）できません。',
  },
  '猜牌参数不合法': {
    en: 'Invalid guess parameters.',
    ko: '잘못된 추리 입력입니다.',
    ja: '推理の指定が不正です。',
  },
  '当前不能跳过回合': {
    en: 'You cannot pass right now.',
    ko: '지금은 차례를 넘길 수 없습니다.',
    ja: '現在はステイ（パス）できません。',
  },
  '聊天内容不能为空且不能超过 500 个字符': {
    en: 'Chat message must be 1–500 characters.',
    ko: '채팅 메시지는 1~500자 사이여야 합니다.',
    ja: 'チャットメッセージは1〜500文字で入力してください。',
  },
  '当前无需确认手牌': {
    en: 'No setup confirmation needed right now.',
    ko: '현재 초기 배치 확인이 필요하지 않습니다.',
    ja: '現在はセットアップ確認の必要はありません。',
  },
  '请先选择所有任意牌的位置': {
    en: 'Please place all of your wildcard tiles first.',
    ko: '먼저 모든 조커(-) 타일의 위치를 배치해 주세요.',
    ja: '先にすべてのジョーカー(-)の位置を配置してください。',
  },
  '不支持的游戏动作': {
    en: 'Unsupported game action.',
    ko: '지원하지 않는 게임 동작입니다.',
    ja: 'サポートされていない操作です。',
  },
  '玩家不在该游戏对局中': {
    en: 'Player is not in this match.',
    ko: '해당 대국에 참가 중인 플레이어가 아닙니다.',
    ja: 'この対局に参加していないプレイヤーです。',
  },
  '选中的卡牌不是百搭牌 (-)，无法自定义调整位置': {
    en: 'Only wildcard (-) tiles can be repositioned.',
    ko: '조커(-) 타일만 위치를 자유롭게 변경할 수 있습니다.',
    ja: 'ジョーカー(-)カードのみ位置を変更できます。',
  },
  '你无需整理初始手牌': {
    en: 'No opening arrangement needed.',
    ko: '초기 배치가 필요하지 않습니다.',
    ja: '初期配置の必要はありません。',
  },
  '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）': {
    en: 'Invalid username (1–20 characters: letters, numbers, underscores, or CJK).',
    ko: '올바르지 않은 아이디입니다 (1~20자, 영문/숫자/밑줄/한중일 문자 지원).',
    ja: 'ユーザー名の形式が不正です（1〜20文字、英数字・アンダースコア等）。',
  },
  '密码长度至少需要7个字符': {
    en: 'Password must be at least 7 characters.',
    ko: '비밀번호는 최소 7자 이상이어야 합니다.',
    ja: 'パスワードは7文字以上で入力してください。',
  },
  '该用户名已被注册，请直接登录或换一个用户名': {
    en: 'That username is already registered. Sign in or pick another.',
    ko: '이미 등록된 아이디입니다. 로그인하거나 다른 아이디를 사용해 주세요.',
    ja: 'このユーザー名は既に登録されています。ログインするか別の名前をお試しください。',
  },
  '临时密码已过期，请联系管理员重新重置': {
    en: 'Your temporary password has expired. Please ask an admin to reset it.',
    ko: '임시 비밀번호가 만료되었습니다. 관리자에게 재초기화를 요청해 주세요.',
    ja: '仮パスワードの有効期限が切れました。管理者に再リセットを依頼してください。',
  },
  '用户不存在或不允许重置该账号': {
    en: 'User not found or password reset is not permitted.',
    ko: '사용자가 없거나 초기화할 수 없는 계정입니다.',
    ja: 'ユーザーが存在しないか、リセットできないアカウントです。',
  },
  '新密码至少需要 7 个字符': {
    en: 'New password must be at least 7 characters.',
    ko: '새 비밀번호는 최소 7자 이상이어야 합니다.',
    ja: '新しいパスワードは7文字以上で入力してください。',
  },
  '当前密码错误': {
    en: 'Current password is incorrect.',
    ko: '현재 비밀번호가 올바르지 않습니다.',
    ja: '現在のパスワードが間違っています。',
  },
  '获取房间或玩家信息失败': {
    en: 'Failed to load room or player details.',
    ko: '방 또는 플레이어 정보를 불러오지 못했습니다.',
    ja: 'ルームまたはプレイヤー情報の取得に失敗しました。',
  },
  '连接服务器失败，请重试': {
    en: 'Failed to connect to the server. Please try again.',
    ko: '서버 연결에 실패했습니다. 다시 시도해 주세요.',
    ja: 'サーバーへの接続に失敗しました。再試行してください。',
  },
  '启动游戏失败': {
    en: 'Failed to start the game.',
    ko: '게임 시작에 실패했습니다.',
    ja: 'ゲームの開始に失敗しました。',
  },
  '网络故障，启动游戏失败': {
    en: 'Network error. Failed to start the game.',
    ko: '네트워크 오류로 게임을 시작하지 못했습니다.',
    ja: '通信エラーによりゲームを開始できませんでした。',
  },
  '游戏动作失败': {
    en: 'Game action failed.',
    ko: '게임 동작 처리에 실패했습니다.',
    ja: 'ゲーム操作に失敗しました。',
  },
  '发送消息失败': {
    en: 'Failed to send message.',
    ko: '메시지 전송에 실패했습니다.',
    ja: 'メッセージの送信に失敗しました。',
  },
  '确认手牌失败': {
    en: 'Failed to confirm setup.',
    ko: '초기 배치 확인에 실패했습니다.',
    ja: '初期配置の確定に失敗しました。',
  },
  '摸牌失败': {
    en: 'Failed to draw a tile.',
    ko: '타일 뽑기에 실패했습니다.',
    ja: 'カードを引けませんでした。',
  },
  '猜牌失败': {
    en: 'Failed to submit guess.',
    ko: '추리 제출에 실패했습니다.',
    ja: 'アタック（推理）の送信に失敗しました。',
  },
  '跳过回合失败': {
    en: 'Failed to pass turn.',
    ko: '차례 넘기기에 실패했습니다.',
    ja: 'ステイ（ターン終了）に失敗しました。',
  },
  '认输失败': {
    en: 'Failed to surrender.',
    ko: '기권 처리에 실패했습니다.',
    ja: '降参処理に失敗しました。',
  },
  '获取战绩与排行榜失败': {
    en: 'Failed to load stats and leaderboard.',
    ko: '전적과 랭킹을 불러오지 못했습니다.',
    ja: '戦績とランキングの取得に失敗しました。',
  },
  '网络通信失败': {
    en: 'Network error. Please try again.',
    ko: '네트워크 오류가 발생했습니다. 다시 시도해 주세요.',
    ja: '通信エラーが発生しました。再試行してください。',
  },
  '获取全服用户数据失败': {
    en: 'Failed to load server user records.',
    ko: '전체 사용자 데이터를 불러오지 못했습니다.',
    ja: '全ユーザーデータの取得に失敗しました。',
  },
  '网络连接故障，获取管理台数据失败': {
    en: 'Network error. Failed to load admin data.',
    ko: '네트워크 오류로 관리자 데이터를 불러오지 못했습니다.',
    ja: '通信エラーにより管理データを取得できませんでした。',
  },
  '监控数据暂时不可用，请稍后重试': {
    en: 'Monitoring data is temporarily unavailable. Please try again shortly.',
    ko: '모니터링 데이터를 일시적으로 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.',
    ja: '監視データを一時的に取得できません。しばらくして再試行してください。',
  },
  '复制失败，请手动选中临时密码复制': {
    en: 'Copy failed. Please select and copy the temporary password manually.',
    ko: '복사에 실패했습니다. 임시 비밀번호를 직접 선택해 복사해 주세요.',
    ja: 'コピーに失敗しました。仮パスワードを手動で選択してコピーしてください。',
  },
  '权限不足：当前账号不是管理员 (admin)，无法浏览管理台。': {
    en: 'Access denied: only the administrator account (admin) can view this console.',
    ko: '접근 권한이 없습니다: 관리자(admin) 계정만 콘솔을 열람할 수 있습니다.',
    ja: 'アクセス権限がありません：管理者アカウント(admin)のみ閲覧できます。',
  },
  '游客创建过于频繁，请稍后再试': {
    en: 'Too many guest sessions created from this network. Please try again shortly.',
    ko: '게스트 생성 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
    ja: 'ゲストアカウントの作成回数が上限に達しました。しばらくしてから再試行してください。',
  },
  '创建游客账号失败，请稍后重试': {
    en: 'Failed to create guest session. Please try again.',
    ko: '게스트 세션을 생성하지 못했습니다. 다시 시도해 주세요.',
    ja: 'ゲストセッションの作成に失敗しました。再試行してください。',
  },
  '仅限游客账号升级为正式账号': {
    en: 'Only guest accounts can be upgraded to a permanent account.',
    ko: '게스트 계정만 정식 계정으로 전환할 수 있습니다.',
    ja: 'ゲストアカウントのみ正式アカウントへアップグレードできます。',
  },
  '升级为正式账号失败': {
    en: 'Failed to upgrade guest account.',
    ko: '정식 계정 전환에 실패했습니다.',
    ja: '正式アカウントへのアップグレードに失敗しました。',
  },
  '新用户名已被占用，请换一个用户名': {
    en: 'That username is already taken. Please choose another.',
    ko: '이미 사용 중인 사용자 이름입니다. 다른 이름을 선택해 주세요.',
    ja: 'そのユーザー名はすでに使用されています。別の名前をお選びください。',
  },
  '游客账号无法查看排行榜，请升级为正式账号或登录后查看': {
    en: 'Guest accounts cannot view the leaderboard. Upgrade to a permanent account or sign in.',
    ko: '게스트 계정은 랭킹을 볼 수 없습니다. 정식 계정으로 전환하거나 로그인해 주세요.',
    ja: 'ゲストアカウントではランキングを閲覧できません。正式アカウントへ移行するかログインしてください。',
  },
};

export function translateServerError(message: string, lang: Locale): string {
  if (lang === 'zh' || !message) return message;
  const trimmed = message.trim();
  const mapped = EXACT_ERROR_MAP[trimmed];
  if (!mapped) return trimmed;
  return mapped[lang] || mapped.en;
}
