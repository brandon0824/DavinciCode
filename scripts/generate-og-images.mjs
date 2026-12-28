#!/usr/bin/env node
/**
 * Pre-renders crisp 1200x630 localized OpenGraph / Twitter preview cards to public/og/*.png
 * using Playwright Chromium so Linux Docker builds never need bundled CJK/Hangul/JP fonts.
 *
 * Run locally:
 *   node scripts/generate-og-images.mjs
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';

async function resolveExecutablePath() {
  const defaultPath = chromium.executablePath();
  try {
    await fs.access(defaultPath);
    return undefined;
  } catch {
    // Fall back to any cached chromium_headless_shell revision installed locally
  }
  const cacheDir = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  try {
    const entries = await fs.readdir(cacheDir);
    const shellDirs = entries.filter((e) => e.startsWith('chromium_headless_shell-')).sort().reverse();
    for (const dir of shellDirs) {
      const candidate = path.join(
        cacheDir,
        dir,
        'chrome-headless-shell-mac-arm64',
        'chrome-headless-shell'
      );
      try {
        await fs.access(candidate);
        return candidate;
      } catch {
        // continue
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'og');
const WIDTH = 1200;
const HEIGHT = 630;

const FONT_STACK = {
  en: "'SF Pro Display', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  zh: "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Heiti SC', sans-serif",
  ko: "'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif",
  ja: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif",
};

const TILES = {
  home: [
    { label: '0', dark: true },
    { label: '3', dark: false },
    { label: '-', dark: true, joker: true },
    { label: '?', dark: false, hidden: true },
    { label: '9', dark: true },
  ],
  solo: [
    { label: '1', dark: true },
    { label: '4', dark: false },
    { label: '?', dark: true, hidden: true },
    { label: '-', dark: false, joker: true },
    { label: '10', dark: false },
  ],
  rules: [
    { label: '2', dark: true },
    { label: '2', dark: false },
    { label: '-', dark: true, joker: true },
    { label: '7', dark: true },
    { label: '11', dark: false },
  ],
  strategy: [
    { label: '?', dark: true, hidden: true },
    { label: '5', dark: false },
    { label: '?', dark: false, hidden: true },
    { label: '8', dark: true },
    { label: '-', dark: true, joker: true },
  ],
  puzzles: [
    { label: '3', dark: false },
    { label: '?', dark: true, hidden: true },
    { label: '5', dark: true },
    { label: '?', dark: false, hidden: true },
    { label: '7', dark: false },
  ],
  compare: [
    { label: '0', dark: true },
    { label: '-', dark: true, joker: true },
    { label: '-', dark: false, joker: true },
    { label: '6', dark: false },
    { label: '11', dark: true },
  ],
  daily: [
    { label: '2', dark: true },
    { label: '?', dark: false, hidden: true },
    { label: '4', dark: true },
    { label: '-', dark: false, joker: true },
    { label: '8', dark: false },
  ],
};

const CARDS = [
  // Home hubs (EN already uses /opengraph-image)
  {
    file: 'home-zh.png',
    locale: 'zh',
    eyebrow: '达芬奇密码在线版',
    badge: '2–4 人 · 免费网页版',
    titleLines: ['达芬奇密码', '免费在线桌游'],
    subtitle: '完整 26 张双百搭黑白数字推理牌 · 实时联机对战 · 无需下载即开即玩',
    tiles: TILES.home,
    footerLeft: '私密整牌 · 零提示公平推理',
    footerCenter: 'Da Vinci Code · Coda · Algo',
  },
  {
    file: 'home-ko.png',
    locale: 'ko',
    eyebrow: '다빈치코드 온라인',
    badge: '2~4인 · 무료 웹게임',
    titleLines: ['다빈치코드', '무료 온라인 대전'],
    subtitle: '26타일 쌍조커(-) 완벽 지원 · 실시간 멀티플레이 · 앱 설치 없이 바로 시작',
    tiles: TILES.home,
    footerLeft: '비공개 초기 배치 · 공정 추리',
    footerCenter: 'Da Vinci Code · Coda · Algo',
  },
  {
    file: 'home-ja.png',
    locale: 'ja',
    eyebrow: 'アルゴ オンライン',
    badge: '2〜4人・無料ブラウザ版',
    titleLines: ['アルゴ 無料', 'オンライン対戦'],
    subtitle: 'ジョーカー(-)含む全26枚対応・リアルタイム対戦・アプリ不要ですぐ遊べる',
    tiles: TILES.home,
    footerLeft: '非公開初期配置・純粋推理',
    footerCenter: 'Algo · Coda · ダ・ヴィンチ・コード',
  },

  // Solo vs AI (all 4 locales)
  {
    file: 'solo-en.png',
    locale: 'en',
    eyebrow: 'SOLO PRACTICE · VS AI',
    badge: 'No Sign-In · Instant Play',
    titleLines: ['Play Da Vinci Code', 'Single Player vs AI'],
    subtitle: 'Battle 1–3 fair, zero-peek deduction bots in Easy, Normal, or Hard mode',
    tiles: TILES.solo,
    footerLeft: '26-Tile Dual Wildcard Rules',
    footerCenter: '1v1 · 1v2 · 1v3',
  },
  {
    file: 'solo-zh.png',
    locale: 'zh',
    eyebrow: '单人 AI 陪练 · 免登录',
    badge: '3 秒开局 · 公平不作弊',
    titleLines: ['达芬奇密码', '单人 AI 机器人对战'],
    subtitle: '1v1 / 1v2 / 1v3 三档难度自由切换 · 严格遵守 26 张双百搭规则',
    tiles: TILES.solo,
    footerLeft: '纯前端即时对局',
    footerCenter: '入门 · 标准 · 困难',
  },
  {
    file: 'solo-ko.png',
    locale: 'ko',
    eyebrow: '혼자하기 · AI 봇 대전',
    badge: '로그인 불필요 · 즉시 시작',
    titleLines: ['다빈치코드', 'AI 로봇 대전'],
    subtitle: '초급·중급·고급 공정 추리 AI 1~3명과 26타일 정통 규칙으로 연습하세요',
    tiles: TILES.solo,
    footerLeft: '치트 없는 정정당당 추리',
    footerCenter: '1v1 · 1v2 · 1v3',
  },
  {
    file: 'solo-ja.png',
    locale: 'ja',
    eyebrow: '一人プレイ · AI対戦',
    badge: '登録不要・すぐ開始',
    titleLines: ['アルゴ一人プレイ', '無料 AI・CPU対戦'],
    subtitle: '初級・中級・上級の公正な推理AIと1〜3体対戦・全26枚ジョーカー対応',
    tiles: TILES.solo,
    footerLeft: 'カンニングなしの公平AI',
    footerCenter: '1対1 · 1対2 · 1対3',
  },

  // Rules
  {
    file: 'rules-zh.png',
    locale: 'zh',
    eyebrow: '官方规则图解',
    badge: '3 分钟上手 · 含 FAQ',
    titleLines: ['达芬奇密码', '完整规则与判例'],
    subtitle: '26 张牌构成 · 2/3/4 人发牌数 · 同号黑左白右排序 · 双百搭规则图解',
    tiles: TILES.rules,
    footerLeft: '5 步回合流程',
    footerCenter: '边界判例与常见问题',
  },
  {
    file: 'rules-ko.png',
    locale: 'ko',
    eyebrow: '공식 규칙 가이드',
    badge: '3분 마스터 · FAQ 포함',
    titleLines: ['다빈치코드', '공식 규칙 총정리'],
    subtitle: '26타일 구성 · 인원별 초기 패 · 동수 흑좌백우 정렬 · 조커(-) 배치 완벽 도해',
    tiles: TILES.rules,
    footerLeft: '5단계 턴 진행 순서',
    footerCenter: '예외 규정 & 자주 묻는 질문',
  },
  {
    file: 'rules-ja.png',
    locale: 'ja',
    eyebrow: '公式ルール図解',
    badge: '3分で分かる・FAQ付き',
    titleLines: ['アルゴ 公式ルール', 'ジョーカー26枚図解'],
    subtitle: '全26枚内訳・2〜4人初期手札・同数字の黒左白右・5ステップ手番解説',
    tiles: TILES.rules,
    footerLeft: 'ペナルティ規定',
    footerCenter: 'よくある質問まとめ',
  },

  // Strategy
  {
    file: 'strategy-zh.png',
    locale: 'zh',
    eyebrow: '进阶策略与数学',
    badge: '超几何分布精确概率',
    titleLines: ['达芬奇密码', '必胜策略与概率表'],
    subtitle: '起手百搭精确概率 28.9% / 22.2% / 72.0% · 连续猜牌 vs 过牌期望值',
    tiles: TILES.strategy,
    footerLeft: '5 大实战心法',
    footerCenter: '推理术语表与进阶技巧',
  },
  {
    file: 'strategy-ko.png',
    locale: 'ko',
    eyebrow: '전략 & 수학적 확률',
    badge: '정확한 초기 조커 확률표',
    titleLines: ['다빈치코드', '필승 전략과 확률표'],
    subtitle: '초기 조커 확률 28.9% / 22.2% / 72.0% · 연속 추리 vs 패스 기대값 분석',
    tiles: TILES.strategy,
    footerLeft: '5대 핵심 추리 전술',
    footerCenter: '흑백 드로우 선택 기준',
  },
  {
    file: 'strategy-ja.png',
    locale: 'ja',
    eyebrow: '必勝戦略・確率分析',
    badge: '超幾何分布の厳密確率',
    titleLines: ['アルゴ 必勝戦略', '初期ジョーカー確率表'],
    subtitle: '初期ジョーカー率 28.9% / 22.2% / 72.0%・連続アタックvsステイ期待値',
    tiles: TILES.strategy,
    footerLeft: '5つの実戦セオリー',
    footerCenter: '推理用語辞典付き',
  },

  // Puzzles
  {
    file: 'puzzles-zh.png',
    locale: 'zh',
    eyebrow: '实战逻辑练习',
    badge: '附 3D 牌架与证明',
    titleLines: ['5 道达芬奇密码', '实战推理练习题'],
    subtitle: '半步同号挟逼 · 不可能区间锁定百搭 · 跨手牌排除 · 负向逆推演练',
    tiles: TILES.puzzles,
    footerLeft: '零靠蒙纯逻辑',
    footerCenter: '每题均附严谨解析',
  },
  {
    file: 'puzzles-ko.png',
    locale: 'ko',
    eyebrow: '실전 추리 연습',
    badge: '3D 타일 도해 & 증명',
    titleLines: ['다빈치코드', '실전 추리 문제 5선'],
    subtitle: '반 칸 경계 소거 · 불가능 구간 조커 확정 · 오답 역추론 · 패스 기대값',
    tiles: TILES.puzzles,
    footerLeft: '운 없는 100% 논리 증명',
    footerCenter: '단계별 해설 수록',
  },
  {
    file: 'puzzles-ja.png',
    locale: 'ja',
    eyebrow: '実戦論理演習',
    badge: '3Dカード図解＆証明',
    titleLines: ['アルゴ 実戦推理', 'パズル 5問と証明'],
    subtitle: '半ステップ絞り込み・矛盾区間のジョーカー確定・既出消去・逆推論',
    tiles: TILES.puzzles,
    footerLeft: '勘に頼らない純粋論理',
    footerCenter: '全問ステップ解説付き',
  },

  // Compare
  {
    file: 'coda-vs-algo-zh.png',
    locale: 'zh',
    eyebrow: '发行版本渊源',
    badge: '横向参数对比',
    titleLines: ['达芬奇密码 vs', 'Coda vs Algo 对比'],
    subtitle: '24 张经典版与 26 张双百搭版差异 · 地区译名与在线私密整牌优势',
    tiles: TILES.compare,
    footerLeft: 'Alga · Winning Moves',
    footerCenter: '日本原版 Algo 溯源',
  },
  {
    file: 'coda-vs-algo-ko.png',
    locale: 'ko',
    eyebrow: '에디션 완벽 비교',
    badge: '24타일 vs 26타일',
    titleLines: ['다빈치코드 vs', '코다 vs 알고 비교'],
    subtitle: '지역별 명칭 계보 · 조커 규칙 차이 · 온라인 비공개 초기 배치의 공정성',
    tiles: TILES.compare,
    footerLeft: 'Coda · Algo · Da Vinci Code',
    footerCenter: '에디션별 규칙 차이 정리',
  },
  {
    file: 'coda-vs-algo-ja.png',
    locale: 'ja',
    eyebrow: 'エディション徹底比較',
    badge: '24枚版 vs 26枚版',
    titleLines: ['アルゴ vs Coda vs', 'ダ・ヴィンチ・コード'],
    subtitle: '日本原版アルゴと海外版の違い・ジョーカー有無・オンライン対戦の利点',
    tiles: TILES.compare,
    footerLeft: '日本発の名作推理ゲーム',
    footerCenter: '各地域の呼称とルール差',
  },

  // Daily Puzzle (all 4 locales — ready for P1-3)
  {
    file: 'daily-en.png',
    locale: 'en',
    eyebrow: 'DAILY DEDUCTION PUZZLE',
    badge: 'One Unique Solution · Streak',
    titleLines: ['Today’s Da Vinci', 'Code Daily Puzzle'],
    subtitle: 'One solver-verified endgame puzzle every day · 3 tries · Share your streak',
    tiles: TILES.daily,
    footerLeft: 'No Guessing Required',
    footerCenter: 'Resets Daily at 00:00 UTC',
  },
  {
    file: 'daily-zh.png',
    locale: 'zh',
    eyebrow: '每日一题 · 全球同题',
    badge: '唯一解校验 · 连胜打卡',
    titleLines: ['达芬奇密码', '每日推理挑战'],
    subtitle: '每天一道经穷举校验的唯一解残局 · 3 次作答机会 · 一键分享连胜战绩',
    tiles: TILES.daily,
    footerLeft: '零运气 · 纯逻辑破译',
    footerCenter: '每日 UTC 00:00 更新',
  },
  {
    file: 'daily-ko.png',
    locale: 'ko',
    eyebrow: '데일리 퍼즐 · 매일 1문제',
    badge: '유일해 검증 · 연속 기록',
    titleLines: ['다빈치코드', '오늘의 추리 퍼즐'],
    subtitle: '매일 업데이트되는 유일해 추리 문제 · 3번의 기회 · 친구와 기록 공유',
    tiles: TILES.daily,
    footerLeft: '찍기 없는 순수 논리',
    footerCenter: '매일 UTC 00:00 갱신',
  },
  {
    file: 'daily-ja.png',
    locale: 'ja',
    eyebrow: 'デイリーパズル · 毎日1問',
    badge: '一意解検証・連続記録',
    titleLines: ['アルゴ 今日の', '論理推理パズル'],
    subtitle: '毎日出題される一意解の終盤問題・チャンス3回・連続達成をシェア',
    tiles: TILES.daily,
    footerLeft: '勘に頼らない確定推論',
    footerCenter: '毎日 UTC 00:00 更新',
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildHtml(card) {
  const font = FONT_STACK[card.locale] || FONT_STACK.en;
  const titleFontSize = card.locale === 'en' ? 50 : 54;
  const tilesHtml = card.tiles
    .map((t) => {
      const bg = t.dark
        ? 'linear-gradient(160deg, #2b3642 0%, #151c24 55%, #0c1117 100%)'
        : 'linear-gradient(160deg, #ffffff 0%, #f5f3ec 65%, #e3dfd3 100%)';
      const border = t.hidden
        ? '3px solid #22b599'
        : t.joker
          ? t.dark
            ? '3px solid #d8a64a'
            : '3px solid #c88a1c'
          : t.dark
            ? '2px solid #485869'
            : '2px solid #c6c0b2';
      const color = t.hidden
        ? '#22b599'
        : t.joker
          ? t.dark
            ? '#f2c86b'
            : '#9a6500'
          : t.dark
            ? '#f5f6f1'
            : '#111820';
      const shadow = t.dark ? '0 9px 0 #070a0e' : '0 9px 0 #b5afa2';
      const bar = t.joker
        ? t.dark
          ? '#e5b85c'
          : '#b87a14'
        : t.hidden
          ? '#22b599'
          : t.dark
            ? 'rgba(255,255,255,0.45)'
            : 'rgba(17,24,32,0.45)';
      return `
        <div class="tile" style="background:${bg};border:${border};color:${color};box-shadow:${shadow};">
          <span class="tile-label">${escapeHtml(t.label)}</span>
          <div class="tile-bar" style="background:${bar};"></div>
        </div>
      `;
    })
    .join('');

  return `<!doctype html>
<html lang="${escapeHtml(card.locale)}">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 54px 66px;
    background: radial-gradient(circle at 50% 0%, #143633 0%, #0a1417 58%, #070d10 100%);
    color: #f3f4ee;
    font-family: ${font};
    -webkit-font-smoothing: antialiased;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }
  .eyebrow-wrap { display: flex; align-items: center; gap: 14px; }
  .dot { width: 14px; height: 14px; border-radius: 999px; background: #22b599; }
  .eyebrow {
    font-size: 21px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #d9b15f;
  }
  .badge {
    font-size: 19px;
    font-weight: 600;
    color: #9fb0b5;
    padding: 6px 14px;
    border: 1px solid rgba(159, 176, 181, 0.28);
    border-radius: 999px;
    background: rgba(13, 27, 29, 0.55);
  }
  .main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 36px;
    width: 100%;
  }
  .copy {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 555px;
  }
  h1 {
    display: flex;
    flex-direction: column;
    font-size: ${titleFontSize}px;
    font-weight: 800;
    line-height: 1.16;
    letter-spacing: -0.02em;
    color: #f6f7f2;
  }
  p.subtitle {
    font-size: 23px;
    font-weight: 500;
    line-height: 1.48;
    color: #b8c6c9;
  }
  .rack {
    display: flex;
    align-items: flex-end;
    gap: 13px;
    padding: 26px 24px 32px;
    border-radius: 28px;
    background: rgba(13, 27, 29, 0.86);
    border: 2px solid rgba(56, 86, 88, 0.65);
    flex-shrink: 0;
  }
  .tile {
    width: 78px;
    height: 114px;
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .tile-label {
    font-size: 40px;
    font-weight: 800;
    line-height: 1;
    font-family: 'SF Pro Display', 'Helvetica Neue', sans-serif;
  }
  .tile-bar {
    width: 32px;
    height: 5px;
    border-radius: 999px;
    margin-top: 12px;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(159, 176, 181, 0.22);
    padding-top: 22px;
    font-size: 19px;
    color: #9fb0b5;
  }
  .domain { color: #d9b15f; font-weight: 700; }
</style>
</head>
<body>
  <div class="top">
    <div class="eyebrow-wrap">
      <div class="dot"></div>
      <span class="eyebrow">${escapeHtml(card.eyebrow)}</span>
    </div>
    <span class="badge">${escapeHtml(card.badge)}</span>
  </div>
  <div class="main">
    <div class="copy">
      <h1>${card.titleLines.map((line) => `<span>${escapeHtml(line)}</span>`).join('')}</h1>
      <p class="subtitle">${escapeHtml(card.subtitle)}</p>
    </div>
    <div class="rack">${tilesHtml}</div>
  </div>
  <div class="footer">
    <span>${escapeHtml(card.footerLeft)}</span>
    <span>${escapeHtml(card.footerCenter)}</span>
    <span class="domain">davinci.brandonng.cc</span>
  </div>
</body>
</html>`;
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const executablePath = await resolveExecutablePath();
  const browser = await chromium.launch({ headless: true, executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
    for (const card of CARDS) {
      await page.setContent(buildHtml(card), { waitUntil: 'load' });
      const outPath = path.join(OUTPUT_DIR, card.file);
      await page.screenshot({ path: outPath, type: 'png' });
      const stat = await fs.stat(outPath);
      console.log(`Generated ${card.file} (${Math.round(stat.size / 1024)} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
