import { describe, it, expect } from 'vitest';
import { DEFAULT_LOCALE, translateServerError, translateServerLog } from './i18n';

describe('i18n server log & error translators', () => {
  it('defaults to English locale for initial visits', () => {
    expect(DEFAULT_LOCALE).toBe('en');
  });

  it('leaves logs unchanged in zh mode', () => {
    const raw = 'Alice 摸了一张黑色牌。';
    expect(translateServerLog(raw, 'zh')).toBe(raw);
  });

  it('translates core gameplay logs cleanly into English', () => {
    expect(translateServerLog('游戏开始！包含了黑白两张【-】任意百搭牌。', 'en')).toContain(
      'Game started!'
    );
    expect(translateServerLog('Alice 摸了一张黑色牌。', 'en')).toBe(
      'Alice drew a Black tile.'
    );
    expect(
      translateServerLog('Alice 猜对了 Bob 的第 3 张牌，数值确实是 [7]！', 'en')
    ).toBe("Alice guessed Bob's tile #3 correctly — it is [7]!");
    expect(
      translateServerLog('Alice 猜测 Bob 的第 2 张牌是 任意百搭牌 [-]，但是猜错了！', 'en')
    ).toBe("Alice guessed Bob's tile #2 as Wildcard [-], and missed!");
    expect(
      translateServerLog('Alice 选择结束猜测，跳过回合。现在是 Bob 的回合。', 'en')
    ).toBe("Alice stopped guessing and passed. Now it's Bob's turn.");
    expect(translateServerLog('📢 玩家【Alice】加入了房间', 'en')).toBe(
      '📢 Alice joined the room.'
    );
  });

  it('translates common backend errors into English', () => {
    expect(translateServerError('用户名或密码错误', 'en')).toBe(
      'Invalid username or password.'
    );
    expect(translateServerError('房间密码错误，无法加入', 'en')).toBe(
      'Incorrect room password.'
    );
    expect(translateServerError('获取战绩与排行榜失败', 'en')).toBe(
      'Failed to load stats and leaderboard.'
    );
    expect(translateServerError('请先登录', 'zh')).toBe('请先登录');
  });
});
