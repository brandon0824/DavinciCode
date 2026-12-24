'use client';

import * as React from 'react';
import { trackEvent } from './analytics';

export type Locale = 'zh' | 'en';

export const DEFAULT_LOCALE: Locale = 'en';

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
    const queryLang = params.get('lang')?.toLowerCase();
    if (queryLang === 'en' || queryLang === 'zh') {
      window.localStorage.setItem(LANG_STORAGE_KEY, queryLang);
      return queryLang;
    }
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_LOCALE;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Locale>(DEFAULT_LOCALE);

  React.useEffect(() => {
    const initial = readStoredLocale();
    setLangState(initial);
    document.documentElement.lang = initial === 'en' ? 'en' : 'zh-CN';
  }, []);

  const setLang = React.useCallback((next: Locale) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
    }
  }, []);

  const toggleLang = React.useCallback(() => {
    setLangState((prev) => {
      const next: Locale = prev === 'zh' ? 'en' : 'zh';
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch {
          // ignore
        }
        document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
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
 * Translates backend-generated Chinese room/game logs into natural English
 * without changing any backend game logic or database payloads.
 */
export function translateServerLog(log: string, lang: Locale): string {
  if (lang !== 'en' || !log) return log;

  if (log === '游戏开始！包含了黑白两张【-】任意百搭牌。') {
    return 'Game started! Includes both Black and White Wildcard [-] tiles.';
  }
  if (log === '所有玩家已完成私密手牌整理，游戏开始！') {
    return 'All players finished private setup. Let the match begin!';
  }

  let m: RegExpMatchArray | null;

  if ((m = log.match(/^📢 玩家【(.+)】加入了房间$/))) {
    return `📢 ${m[1]} joined the room.`;
  }
  if ((m = log.match(/^🚪 玩家【(.+)】已主动离开房间$/))) {
    return `🚪 ${m[1]} left the room.`;
  }
  if ((m = log.match(/^⚠️ 玩家【(.+)】因断开连接\/关闭页面已离线，已自动移出房间$/))) {
    return `⚠️ ${m[1]} disconnected and was automatically removed from the room.`;
  }
  if ((m = log.match(/^(.+) 摸了一张(黑色|白色)牌。$/))) {
    const color = m[2] === '黑色' ? 'Black' : 'White';
    return `${m[1]} drew a ${color} tile.`;
  }
  if (
    (m = log.match(
      /^(.+) 猜对了 (.+) 的第 (\d+) 张牌，数值确实是 (任意百搭牌 \[-\]|\[\d+\])！$/
    ))
  ) {
    const val = m[4].includes('-') ? 'Wildcard [-]' : m[4];
    return `${m[1]} guessed ${m[2]}'s tile #${m[3]} correctly — it is ${val}!`;
  }
  if (
    (m = log.match(
      /^(.+) 猜测 (.+) 的第 (\d+) 张牌是 (任意百搭牌 \[-\]|\[\d+\])，但是猜错了！$/
    ))
  ) {
    const val = m[4].includes('-') ? 'Wildcard [-]' : m[4];
    return `${m[1]} guessed ${m[2]}'s tile #${m[3]} as ${val}, and missed!`;
  }
  if ((m = log.match(/^(.+) 必须公开自己的一张牌。$/))) {
    return `${m[1]} must reveal one of their own tiles.`;
  }
  if ((m = log.match(/^回合结束。现在是 (.+) 的回合。$/))) {
    return `Turn ended. It is now ${m[1]}'s turn.`;
  }
  if ((m = log.match(/^(.+) 选择结束猜测，跳过回合。现在是 (.+) 的回合。$/))) {
    return `${m[1]} stopped guessing and passed. Now it's ${m[2]}'s turn.`;
  }
  if ((m = log.match(/^🏳️ 玩家 (.+) 选择主动认输，手牌已全部公开！$/))) {
    return `🏳️ ${m[1]} surrendered — all of their tiles are now revealed!`;
  }
  if ((m = log.match(/^🎉 恭喜 (.+) 击败了所有对手，获得了最后的胜利！$/))) {
    return `🎉 Congratulations to ${m[1]} for defeating all opponents and winning the match!`;
  }
  if ((m = log.match(/^🎉 由于其他玩家已全部退出或出局，恭喜 (.+) 获得了最后的胜利！$/))) {
    return `🎉 All other players left or were eliminated — ${m[1]} wins the match!`;
  }
  if ((m = log.match(/^🎉 恭喜 (.+) 获得了最后的胜利！$/))) {
    return `🎉 Congratulations to ${m[1]} for winning the match!`;
  }
  if ((m = log.match(/^🎉 猜测失败后胜利者为 (.+)$/))) {
    return `🎉 Following the missed guess, ${m[1]} wins the match!`;
  }
  if ((m = log.match(/^由于 (.+) 退出，回合自动切换至 (.+)。$/))) {
    return `${m[1]} left — turn automatically passed to ${m[2]}.`;
  }

  return log;
}

const EXACT_ERROR_MAP: Record<string, string> = {
  '请先登录': 'Please sign in first.',
  '无权访问其他用户信息': 'You do not have permission to view another player’s profile.',
  '未找到该用户': 'User not found.',
  '获取用户战绩数据失败': 'Failed to load player statistics.',
  '用户名和密码不能为空': 'Username and password are required.',
  '注册失败，请稍后重试': 'Registration failed. Please try again.',
  '修改密码失败': 'Failed to change password.',
  '登录尝试过于频繁，请稍后再试': 'Too many sign-in attempts. Please try again shortly.',
  '用户名或密码错误': 'Invalid username or password.',
  '权限不足，仅管理员可访问': 'Admin privileges required.',
  '权限不足': 'Insufficient permissions.',
  '用户名不能为空': 'Username cannot be empty.',
  '获取用户数据失败': 'Failed to load user records.',
  '重置密码失败': 'Failed to reset password.',
  '监控数据暂时不可用': 'Monitoring data is temporarily unavailable.',
  '房间不存在': 'Room not found.',
  '同步房间状态失败': 'Failed to sync room state.',
  '加入房间失败': 'Failed to join the room.',
  '只有房主可以开始游戏': 'Only the room host can start the game.',
  '开始游戏失败': 'Failed to start the game.',
  '获取游戏状态失败': 'Failed to load game state.',
  '身份校验失败': 'Authentication check failed.',
  '调整百搭牌位置参数不完整': 'Missing wildcard placement parameters.',
  '调整百搭牌位置失败': 'Failed to reposition the wildcard tile.',
  '非法游戏动作': 'Invalid game action.',
  '不允许提交完整对局状态，请使用动作接口': 'Direct state submission is not allowed.',
  '更新游戏状态失败': 'Failed to update game state.',
  '获取房间信息失败': 'Failed to load room details.',
  '只有等待中或已结束房间的房主可以关闭房间': 'Only the host can close a waiting or finished room.',
  '同步失败': 'Live sync failed.',
  '离开房间失败': 'Failed to leave the room.',
  '获取房间列表失败': 'Failed to load available rooms.',
  '房间名称和用户名不能为空': 'Room name and username are required.',
  '自定义房间号长度应为4-10个字符': 'Custom room code must be 4–10 characters.',
  '自定义房间号只能包含字母和数字': 'Custom room code may contain only letters and numbers.',
  '创建房间失败': 'Failed to create the room.',
  '无权访问其他用户战绩': 'You do not have permission to view another player’s stats.',
  '获取战绩与排行榜数据失败': 'Failed to load stats and leaderboard.',
  '未检测到账号，请先注册或登录账号！': 'Please sign in or register an account first.',
  '管理员账号 (admin) 专用于全服数据管理，无建房与切局对战权限！':
    'The admin account is reserved for server management and cannot create or join games.',
  '管理员账号 (admin) 专用于全服数据管理，无加入房间与切局对战权限！':
    'The admin account is reserved for server management and cannot join games.',
  '未注册的用户账号，请先注册或登录账号后再创建房间！':
    'Account not registered. Please sign in or register before creating a room.',
  '未注册的用户账号，请先在主页注册或登录账号后再进入房间！':
    'Account not registered. Please sign in or register on the home page first.',
  '该房间号已被使用，请选择其他房间号': 'That room code is already taken. Please choose another.',
  '无法生成唯一房间号，请重试': 'Could not generate a unique room code. Please try again.',
  '房间密码错误，无法加入': 'Incorrect room password.',
  '游戏已经开始，新玩家无法加入': 'This match has already started.',
  '房间已满': 'This room is full.',
  '房间状态不允许开始游戏': 'The room is not ready to start.',
  '至少需要2名玩家才能开始游戏': 'At least 2 players are required to start.',
  '房间状态已发生变化，请刷新后重试': 'Room state changed. Please refresh and try again.',
  '对局状态字段不合法': 'Invalid game state payload.',
  '对局状态超过大小限制': 'Game state size limit exceeded.',
  '你不是该房间玩家': 'You are not a player in this room.',
  '游戏状态不存在': 'Game state does not exist.',
  '当前不是你的回合': 'It is not your turn.',
  '正在私密整理手牌，请等待所有玩家完成': 'Waiting for all players to finish private setup.',
  '当前不能摸牌': 'You cannot draw a tile right now.',
  '对局状态已更新，请重新同步': 'Game state updated. Please resync.',
  '牌色参数错误': 'Invalid tile color.',
  '该颜色牌已摸完': 'No tiles of that color remain in the deck.',
  '当前不能猜牌': 'You cannot guess right now.',
  '猜牌参数不合法': 'Invalid guess parameters.',
  '当前不能跳过回合': 'You cannot pass right now.',
  '聊天内容不能为空且不能超过 500 个字符': 'Chat message must be 1–500 characters.',
  '当前无需确认手牌': 'No setup confirmation needed right now.',
  '请先选择所有任意牌的位置': 'Please place all of your wildcard tiles first.',
  '不支持的游戏动作': 'Unsupported game action.',
  '玩家不在该游戏对局中': 'Player is not in this match.',
  '选中的卡牌不是百搭牌 (-)，无法自定义调整位置': 'Only wildcard (-) tiles can be repositioned.',
  '你无需整理初始手牌': 'No opening arrangement needed.',
  '用户名格式不正确（1-20个字符，支持中文、英文、数字、下划线）':
    'Invalid username (1–20 characters: letters, numbers, underscores, or Chinese).',
  '密码长度至少需要7个字符': 'Password must be at least 7 characters.',
  '该用户名已被注册，请直接登录或换一个用户名':
    'That username is already registered. Sign in or pick another.',
  '临时密码已过期，请联系管理员重新重置':
    'Your temporary password has expired. Please ask an admin to reset it.',
  '用户不存在或不允许重置该账号': 'User not found or password reset is not permitted.',
  '新密码至少需要 7 个字符': 'New password must be at least 7 characters.',
  '当前密码错误': 'Current password is incorrect.',
  '获取房间或玩家信息失败': 'Failed to load room or player details.',
  '连接服务器失败，请重试': 'Failed to connect to the server. Please try again.',
  '启动游戏失败': 'Failed to start the game.',
  '网络故障，启动游戏失败': 'Network error. Failed to start the game.',
  '游戏动作失败': 'Game action failed.',
  '发送消息失败': 'Failed to send message.',
  '确认手牌失败': 'Failed to confirm setup.',
  '摸牌失败': 'Failed to draw a tile.',
  '猜牌失败': 'Failed to submit guess.',
  '跳过回合失败': 'Failed to pass turn.',
  '认输失败': 'Failed to surrender.',
  '获取战绩与排行榜失败': 'Failed to load stats and leaderboard.',
  '网络通信失败': 'Network error. Please try again.',
  '获取全服用户数据失败': 'Failed to load server user records.',
  '网络连接故障，获取管理台数据失败': 'Network error. Failed to load admin data.',
  '监控数据暂时不可用，请稍后重试': 'Monitoring data is temporarily unavailable. Please try again shortly.',
  '复制失败，请手动选中临时密码复制': 'Copy failed. Please select and copy the temporary password manually.',
  '权限不足：当前账号不是管理员 (admin)，无法浏览管理台。':
    'Access denied: only the administrator account (admin) can view this console.',
};

export function translateServerError(message: string, lang: Locale): string {
  if (lang !== 'en' || !message) return message;
  const trimmed = message.trim();
  return EXACT_ERROR_MAP[trimmed] || trimmed;
}

export const CORE_FAQ_ITEMS_EN = [
  {
    question: 'How many players can play Da Vinci Code Online, and do I need to install an app?',
    answer:
      'Matches support 2 to 4 players in real time directly in any desktop or mobile web browser — no downloads or plugins required. Sign up or log in to create or join a table immediately.',
  },
  {
    question: 'How many tiles are in the deck, and how are equal Black & White numbers ordered?',
    answer:
      'There are 26 tiles total: Black 0–11 (12 tiles), White 0–11 (12 tiles), plus 1 Black and 1 White Wildcard Joker (-). Standard tiles sort strictly in ascending order from left to right; when two tiles share the same number, Black always sits to the left of White.',
  },
  {
    question: 'How do Wildcard Joker (-) tiles work? Can I reposition them?',
    answer:
      'Wildcard (-) tiles ignore normal numerical order. During private opening setup or whenever you draw a wildcard, you can insert it into any gap in your hand (far left, between any two tiles, or far right) to disguise your code, and unrevealed wildcards can be moved anytime.',
  },
  {
    question: 'What happens when a guess is right or wrong?',
    answer:
      'If your guess is correct, that opponent’s tile is revealed and you may either keep guessing another hidden tile or pass to end your turn safely. If your guess is wrong, your newly drawn tile is forcibly revealed as a penalty and your turn ends immediately.',
  },
  {
    question: 'What is the Private Opening Setup phase for?',
    answer:
      'At the start of every match, all players privately confirm their initial hand and place any opening wildcards. Opponents receive no hand data during setup, preventing anyone from deducing who drew a wildcard based on confirmation timing.',
  },
  {
    question: 'How do you win, and what happens if the deck runs empty?',
    answer:
      'A player is eliminated once all of their tiles are revealed (or if they surrender). The last player still holding at least one hidden tile wins. If both Black and White draw piles run out, turns skip drawing and go straight to guessing.',
  },
];
