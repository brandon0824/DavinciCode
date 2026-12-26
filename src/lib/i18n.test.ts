import { describe, it, expect } from 'vitest';
import {
  buildLocaleRouteMap,
  DEFAULT_LOCALE,
  getLocalizedGuidePath,
  normalizeLocaleInput,
  SUPPORTED_LOCALES,
  translateServerError,
  translateServerLog,
} from './i18n';

describe('i18n server log & error translators', () => {
  it('defaults to English locale and exposes all 4 supported locales', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toEqual(['en', 'zh', 'ko', 'ja']);
  });

  it('normalizes locale inputs and builds 4-way guide route maps', () => {
    expect(normalizeLocaleInput('en-US')).toBe('en');
    expect(normalizeLocaleInput('zh-Hans')).toBe('zh');
    expect(normalizeLocaleInput('ko-KR')).toBe('ko');
    expect(normalizeLocaleInput('ja-JP')).toBe('ja');
    expect(normalizeLocaleInput('fr-FR')).toBeNull();

    expect(getLocalizedGuidePath('', 'en')).toBe('/');
    expect(getLocalizedGuidePath('', 'ko')).toBe('/ko');
    expect(getLocalizedGuidePath('', 'ja')).toBe('/ja');
    expect(buildLocaleRouteMap('/rules')).toEqual({
      en: '/rules',
      zh: '/zh/rules',
      ko: '/ko/rules',
      ja: '/ja/rules',
    });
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

  it('translates core gameplay logs cleanly into Korean and Japanese', () => {
    expect(translateServerLog('游戏开始！包含了黑白两张【-】任意百搭牌。', 'ko')).toContain(
      '게임 시작!'
    );
    expect(translateServerLog('Alice 摸了一张黑色牌。', 'ko')).toBe(
      'Alice님이 검은색 타일을 1장 뽑았습니다.'
    );
    expect(
      translateServerLog('Alice 猜对了 Bob 的第 3 张牌，数值确实是 [7]！', 'ko')
    ).toBe('Alice님이 Bob님의 3번째 타일을 [7]로 정확히 맞혔습니다!');
    expect(
      translateServerLog('Alice 猜测 Bob 的第 2 张牌是 任意百搭牌 [-]，但是猜错了！', 'ko')
    ).toBe('Alice님이 Bob님의 2번째 타일을 조커 [-]로 추리했지만 틀렸습니다!');
    expect(translateServerLog('📢 玩家【Alice】加入了房间', 'ko')).toBe(
      '📢 Alice님이 방에 입장했습니다.'
    );

    expect(translateServerLog('游戏开始！包含了黑白两张【-】任意百搭牌。', 'ja')).toContain(
      'ゲーム開始！'
    );
    expect(translateServerLog('Alice 摸了一张黑色牌。', 'ja')).toBe(
      'Aliceさんが黒カードを1枚引きました。'
    );
    expect(
      translateServerLog('Alice 猜对了 Bob 的第 3 张牌，数值确实是 [7]！', 'ja')
    ).toBe('AliceさんがBobさんの3枚目を[7]と見事に的中！');
    expect(
      translateServerLog('Alice 猜测 Bob 的第 2 张牌是 任意百搭牌 [-]，但是猜错了！', 'ja')
    ).toBe('AliceさんがBobさんの2枚目をジョーカー[-]とアタックしましたが外れました！');
    expect(translateServerLog('📢 玩家【Alice】加入了房间', 'ja')).toBe(
      '📢 Aliceさんがルームに参加しました。'
    );
  });

  it('translates common backend errors into English, Korean, and Japanese', () => {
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

    expect(translateServerError('用户名或密码错误', 'ko')).toContain('비밀번호');
    expect(translateServerError('房间密码错误，无法加入', 'ko')).toContain('비밀번호');
    expect(translateServerError('请先登录', 'ko')).toContain('로그인');

    expect(translateServerError('用户名或密码错误', 'ja')).toContain('パスワード');
    expect(translateServerError('房间密码错误，无法加入', 'ja')).toContain('パスワード');
    expect(translateServerError('请先登录', 'ja')).toContain('ログイン');
  });
});
