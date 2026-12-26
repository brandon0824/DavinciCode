'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Library,
  Lightbulb,
  Puzzle,
  Scale,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  SITE_UPDATED_ISO_DATE,
  STRATEGY_FAQ_ITEMS_EN,
  STRATEGY_FAQ_ITEMS_JA,
  STRATEGY_FAQ_ITEMS_KO,
  STRATEGY_FAQ_ITEMS_ZH,
  STRATEGY_GLOSSARY_EN,
  STRATEGY_GLOSSARY_JA,
  STRATEGY_GLOSSARY_KO,
  STRATEGY_GLOSSARY_ZH,
} from '@/lib/seo';
import {
  buildLocaleRouteMap,
  getLocalizedGuidePath,
  LOCALE_HTML_LANG,
  pickLocale,
  type Locale,
  useLanguage,
} from '@/lib/i18n';

interface StrategyClientProps {
  forcedLocale?: Locale;
}

const STRATEGY_ROUTE_MAP = buildLocaleRouteMap('/strategy');

const ODDS_TABLE: Record<
  Locale,
  Array<{ metric: string; value: string; formula: string; takeaway: string }>
> = {
  en: [
    {
      metric: 'Total Deck',
      value: '26 tiles',
      formula: '13 Black + 13 White',
      takeaway:
        'Each color holds 0–11 plus 1 Wildcard (-). Holding more of one color sharpens elimination in that color.',
    },
    {
      metric: 'Opening Wildcard Odds (2–3 Players, 4 tiles)',
      value: '28.9% / player',
      formula: '1 − C(24,4) / C(26,4)',
      takeaway: 'Exact hypergeometric odds (1.85% chance to start with both wildcards).',
    },
    {
      metric: 'Opening Wildcard Odds (4 Players, 3 tiles)',
      value: '22.2% / player',
      formula: '1 − C(24,3) / C(26,3)',
      takeaway: 'Exact hypergeometric odds (0.92% chance to start with both wildcards).',
    },
    {
      metric: 'Table-Wide Wildcard Presence (2 Players)',
      value: '52.9% of games',
      formula: '1 − C(24,8) / C(26,8)',
      takeaway:
        'More than half of 2-player matches begin with at least one wildcard already in a player’s hand.',
    },
    {
      metric: 'Table-Wide Wildcard Presence (3–4 Players)',
      value: '72.0% of games',
      formula: '1 − C(24,12) / C(26,12)',
      takeaway:
        'Nearly 3 out of 4 three- or four-player games start with at least one wildcard on the table.',
    },
    {
      metric: 'High-Leverage Central Anchors',
      value: '4, 5, 6, 7',
      formula: 'Mid-deck pivots',
      takeaway:
        'Exposing a middle number cuts your hand in half; aim conservatively when one is at risk (newly drawn on Guess #1, or leftmost hidden tile on a chain).',
    },
    {
      metric: 'Low-Risk Extreme Numbers',
      value: '0, 1, 10, 11',
      formula: 'Edge bounds',
      takeaway:
        'Far less structural information lost if exposed — especially when 0 or 1 sits as your leftmost hidden tile during a chain.',
    },
  ],
  zh: [
    {
      metric: '全套牌组构成',
      value: '26 张牌',
      formula: '黑 13 + 白 13',
      takeaway: '每色均含 0–11 与 1 张百搭（-）；集中持有同色牌能大幅压缩对手同色候选空间。',
    },
    {
      metric: '2–3 人局单人起手含百搭概率（4 张）',
      value: '28.9% / 人',
      formula: '1 − C(24,4) / C(26,4)',
      takeaway: '精确超几何分布值（同时起手拿齐两张百搭的概率为 1.85%）。',
    },
    {
      metric: '4 人局单人起手含百搭概率（3 张）',
      value: '22.2% / 人',
      formula: '1 − C(24,3) / C(26,3)',
      takeaway: '精确超几何分布值（同时起手拿齐两张百搭的概率为 0.92%）。',
    },
    {
      metric: '2 人局全场开局即发百搭概率',
      value: '52.9%',
      formula: '1 − C(24,8) / C(26,8)',
      takeaway: '超过一半的 2 人对局在首回合开始前就已有玩家手握百搭牌。',
    },
    {
      metric: '3–4 人局全场开局即发百搭概率',
      value: '72.0%',
      formula: '1 − C(24,12) / C(26,12)',
      takeaway: '接近四分之三的 3–4 人局开局牌桌中已暗藏至少一张百搭牌。',
    },
    {
      metric: '高危中间枢纽数',
      value: '4、5、6、7',
      formula: '区间腰斩位',
      takeaway:
        '一旦暴露会把整手牌一分为二；首猜刚摸到枢纽牌或连猜时最左侧暗牌是枢纽牌，均应避免冒险。',
    },
    {
      metric: '低风险边缘数',
      value: '0、1、10、11',
      formula: '边界端点位',
      takeaway:
        '暴露后对邻居区间压缩很小——尤其是 0、1 恰好位于最左侧暗牌时，连猜失手代价低得多。',
    },
  ],
  ko: [
    {
      metric: '전체 타일 구성',
      value: '26개 타일',
      formula: '검은색 13 + 흰색 13',
      takeaway:
        '색상마다 0–11과 조커(-) 1개로 구성됩니다. 한 색상을 많이 모을수록 상대의 같은 색 후보 숫자를 더 날카롭게 소거할 수 있습니다.',
    },
    {
      metric: '개인 초기 조커 보유 확률 (2~3인전, 4개)',
      value: '28.9% / 인',
      formula: '1 − C(24,4) / C(26,4)',
      takeaway: '정확한 초기하 분포 확률입니다 (두 조커를 동시에 들고 시작할 확률은 1.85%).',
    },
    {
      metric: '개인 초기 조커 보유 확률 (4인전, 3개)',
      value: '22.2% / 인',
      formula: '1 − C(24,3) / C(26,3)',
      takeaway: '정확한 초기하 분포 확률입니다 (두 조커를 동시에 들고 시작할 확률은 0.92%).',
    },
    {
      metric: '테이블 전체 초기 조커 출현 확률 (2인전)',
      value: '52.9%',
      formula: '1 − C(24,8) / C(26,8)',
      takeaway: '2인전의 절반 이상은 첫 턴이 시작되기도 전에 이미 누군가 조커(-)를 쥔 상태로 시작합니다.',
    },
    {
      metric: '테이블 전체 초기 조커 출현 확률 (3~4인전)',
      value: '72.0%',
      formula: '1 − C(24,12) / C(26,12)',
      takeaway: '3~4인전의 약 4판 중 3판은 시작 시점부터 테이블 위에 최소 1개의 조커(-)가 숨어 있습니다.',
    },
    {
      metric: '고위험 중앙 핵심 숫자',
      value: '4, 5, 6, 7',
      formula: '구간 양분 축',
      takeaway:
        '공개되면 손패 전체가 반으로 갈라집니다. 첫 추리에 방금 뽑았거나 연속 추리 시 맨 왼쪽 비공개 타일이라면 무리하지 마세요.',
    },
    {
      metric: '저위험 양 끝 숫자',
      value: '0, 1, 10, 11',
      formula: '경계 끝단',
      takeaway:
        '공개되어도 인접 타일 정보 유출이 적습니다. 특히 0이나 1이 맨 왼쪽 비공개 타일일 때는 연속 추리 부담이 훨씬 낮아집니다.',
    },
  ],
  ja: [
    {
      metric: '全カード構成',
      value: '全26枚',
      formula: '黒13 + 白13',
      takeaway:
        '各色は0〜11とジョーカー(-)1枚で構成。片方の色を多く集めるほど、相手の同色カードの絞り込み精度が上がります。',
    },
    {
      metric: '個人初期ジョーカー所持率（2〜3人戦・4枚）',
      value: '28.9% / 人',
      formula: '1 − C(24,4) / C(26,4)',
      takeaway: '厳密な超幾何分布の確率です（最初から両ジョーカー2枚持ちの確率は1.85%）。',
    },
    {
      metric: '個人初期ジョーカー所持率（4人戦・3枚）',
      value: '22.2% / 人',
      formula: '1 − C(24,3) / C(26,3)',
      takeaway: '厳密な超幾何分布の確率です（最初から両ジョーカー2枚持ちの確率は0.92%）。',
    },
    {
      metric: '卓全体の初期ジョーカー出現率（2人戦）',
      value: '52.9%',
      formula: '1 − C(24,8) / C(26,8)',
      takeaway: '2人戦の半数以上は、第1ターン開始前からすでにどちらかの手札にジョーカー(-)が入っています。',
    },
    {
      metric: '卓全体の初期ジョーカー出現率（3〜4人戦）',
      value: '72.0%',
      formula: '1 − C(24,12) / C(26,12)',
      takeaway: '3〜4人戦の約4局に3局は、初期配牌の時点で少なくとも1枚のジョーカー(-)が卓上に潜んでいます。',
    },
    {
      metric: '高リスクの中央アンカー',
      value: '4・5・6・7',
      formula: 'レンジ二分帯',
      takeaway:
        '公開されると手札全体が真っ二つに割れます。1手目で引いた直後や、連続アタック時の左端伏せカードにある時は慎重に動きましょう。',
    },
    {
      metric: '低リスクの端カード',
      value: '0・1・10・11',
      formula: '境界エンド',
      takeaway:
        '公開されても周囲の範囲を狭めにくく、特に0・1が左端の伏せカードにある場合は連続アタックのリスクが大幅に下がります。',
    },
  ],
};

const TACTICS: Record<Locale, Array<{ title: string; detail: string }>> = {
  en: [
    {
      title: '1. Concentrate One Color to Sharpen Elimination',
      detail:
        'Every tile you hold is a number opponents cannot hold in that color. Holding 5 Black tiles removes 5 out of 13 Black candidates immediately—making every Black hidden tile across the table far easier to pinpoint than splitting evenly between Black and White.',
    },
    {
      title: '2. Exploit the Black-Left-of-White Tiebreaker',
      detail:
        'A Black tile to the right of a revealed White 4 must be at least 5 (it can never be 4). Conversely, a White tile to the right of a revealed Black 4 can still be 4. Always count those half-step boundaries first—they frequently collapse a slot to a single forced number.',
    },
    {
      title: '3. Decide Guess vs. Pass by Which Tile Is at Risk',
      detail:
        'On your first guess of a turn, a miss reveals your newly drawn tile — so choose your highest-confidence target whenever you draw a central pivot (4–7) or a wildcard. After you hit and decide whether to chain, missing a follow-up guess reveals your leftmost remaining hidden tile instead: pass immediately if that leftmost hidden tile is a central pivot (4–7) or hidden wildcard, and only chain a 50/50 when the target is forced or your leftmost hidden tile is a low-leverage edge like 0 or 1.',
    },
    {
      title: '4. Place Wildcards (-) to Create Plausible Traps',
      detail:
        'Inserting a Wildcard (-) into a 1-number gap (like between Black 3 and White 5) baits opponents into burning a turn guessing 4—especially if you also hold 4 in the opposite color. Placing it at the extreme left or right is quieter, but exposes itself as soon as 0 or 11 appears elsewhere.',
    },
    {
      title: '5. Read Missed Guesses as Free Information',
      detail:
        'In Da Vinci Code, opponents rarely guess numbers they already hold in the same color. If an opponent guesses your Black hidden tile as 6 and misses, remember two facts at once: your tile is not 6, and that opponent almost certainly does not hold Black 6 either.',
    },
  ],
  zh: [
    {
      title: '1. 适度集中单一颜色，放大排除法威力',
      detail:
        '你手里每多握一张黑牌，就少一个对手可能持有的黑牌候选数。当你手握 5 张黑牌时，全场黑牌的候选空间直接砍掉近四成，对对手黑牌的推理精度会明显高于黑白对半开。',
    },
    {
      title: '2. 吃透“同号黑左白右”的半格边界',
      detail:
        '排在已公开「白 4」右侧的黑牌最小只能是 5（不可能是 4）；而排在已公开「黑 4」右侧的白牌则依然可以是 4。每次推理先数清这种半格上下界，经常能直接锁定唯一解。',
    },
    {
      title: '3. 看“失手会暴露哪张牌”决定出手与收手',
      detail:
        '本轮第一猜若失手会公开刚摸的新牌，因此摸到 4–7 枢纽牌或百搭牌时首猜务必选把握最大的目标；猜中第一手后再决定是否连猜时，连猜失手会强制公开你自己最左侧的剩余暗牌——若最左侧暗牌是 4–7 枢纽牌或藏起来的百搭牌，果断收手期望最高；只有下一手几乎必中，或最左侧暗牌是 0、1 这类低风险边缘牌时，再考虑追击。',
    },
    {
      title: '4. 用百搭牌（-）制造“合理陷阱”',
      detail:
        '把百搭牌插在「黑 3」与「白 5」之间，能精准诱导对手猜 4 而白送一张公开牌；藏在最左或最右则比较低调，但一旦 0 或 11 在别处现身就容易露馅，需随牌局灵活权衡。',
    },
    {
      title: '5. 从对手的“猜错记录”反向读牌',
      detail:
        '玩家几乎不会去猜自己手里已经握着的同色数字。如果对手猜你的黑色暗牌是 6 却猜错了，除了排掉你的 6，也顺带说明对手自己手里大概率没有黑 6——这些信息在残局极其关键。',
    },
  ],
  ko: [
    {
      title: '1. 한 가지 색에 집중해 소거 효율을 극대화하라',
      detail:
        '내 손에 있는 검은색 타일은 상대가 가질 수 없는 확실한 소거 정보입니다. 검은색 타일을 5장 들고 있으면 전체 13개 중 5개가 즉시 제외되어, 흑·백을 반씩 나눈 손패보다 상대의 검은색 비공개 타일을 훨씬 정밀하게 좁힐 수 있습니다.',
    },
    {
      title: '2. 동수 흑좌·백우의 "반 칸 경계"를 먼저 계산하라',
      detail:
        '공개된 「흰색 4」 오른쪽에 놓인 일반 검은색 타일은 최소 5 이상이어야 합니다(4는 불가). 반대로 「검은색 4」 오른쪽의 흰색 타일은 여전히 4가 될 수 있습니다. 매 추리마다 이 반 칸 상·하한을 먼저 세면 단 하나의 확정 숫자로 좁혀지는 경우가 많습니다.',
    },
    {
      title: '3. 실패 시 공개될 타일을 기준으로 연속 추리 vs 차례 넘기기를 결정하라',
      detail:
        '턴의 첫 추리에 실패하면 방금 뽑은 타일이 공개되므로, 중앙 핵심 숫자(4–7)나 조커(-)를 뽑은 턴에는 가장 확실한 대상을 골라야 합니다. 첫 추리에 성공한 뒤 연속 추리에 실패하면 내 남은 비공개 타일 중 가장 왼쪽 타일이 강제 공개됩니다. 맨 왼쪽 비공개 타일이 4–7이나 숨긴 조커라면 즉시 차례 넘기기가 유리하며, 다음 대상이 확정이거나 맨 왼쪽 타일이 0·1 같은 저위험 끝단일 때만 과감히 연속 추리하세요.',
    },
    {
      title: '4. 조커(-)로 그럴듯한 "1칸 함정"을 설계하라',
      detail:
        '조커(-)를 검은색 3과 흰색 5 사이처럼 숫자 하나만 비어 보이는 틈에 끼워 넣으면, 상대가 4를 외쳤다 실패해 페널티 타일을 공개하도록 유도할 수 있습니다. 양 끝 배치는 조용하지만 0이나 11이 다른 곳에서 공개되면 금세 정체가 드러납니다.',
    },
    {
      title: '5. 상대의 오답 추리에서 무료 역정보를 읽어라',
      detail:
        '다빈치 코드에서 플레이어는 자신이 이미 숨겨 둔 같은 색 숫자를 거의 부르지 않습니다. 상대가 내 검은색 비공개 타일을 6으로 추리했다 틀렸다면, 내 타일이 6이 아닐 뿐 아니라 상대 역시 검은색 6을 들고 있지 않을 확률이 매우 높다는 두 가지 정보를 동시에 얻을 수 있습니다.',
    },
  ],
  ja: [
    {
      title: '1. 片方の色に寄せて消去法の精度を高める',
      detail:
        '自分の手札にある黒カードは、相手が絶対に持っていない確定情報です。黒を5枚持っていれば全13枚のうち5枚を即座に候補から消せるため、黒白を均等に持つよりも相手の黒伏せカードをはるかに鋭く特定できます。',
    },
    {
      title: '2. 同数字「黒左・白右」の半ステップ境界を徹底活用する',
      detail:
        '公開済みの「白4」の右にある通常黒カードは必ず5以上（4は不可）ですが、「黒4」の右にある白カードはまだ4になり得ます。毎回この半ステップ上下限を真っ先に確認するだけで、候補が一気に1つへ確定する場面が多々あります。',
    },
    {
      title: '3. 失敗時に公開されるカードを見て連続アタックかステイかを決める',
      detail:
        'そのターンの最初のアタックに失敗すると引いたばかりのカードが公開されるため、中央アンカー（4〜7）やジョーカー(-)を引いたターンは最も確信度の高い対象を狙いましょう。1手目的中後に連続アタックへ進んで失敗した場合は、自分の最も左にある伏せカードが強制公開されます。左端が4〜7や隠したジョーカーなら即ステイ（パス）が最善で、次が論理確定している時か、左端が0・1など低リスクの端牌の時にのみ二択へ踏み込みましょう。',
    },
    {
      title: '4. ジョーカー(-)で自然な1数字トラップを仕掛ける',
      detail:
        'ジョーカー(-)を黒3と白5の隙間のように1数字だけ空いて見える場所へ差し込むと、相手に4を誤宣言させてペナルティ公開を誘えます。両端配置は目立ちにくい反面、0や11が他で公開された瞬間に見破られやすくなるため状況次第で使い分けましょう。',
    },
    {
      title: '5. 相手の外れアタックを無料情報として記憶する',
      detail:
        'アルゴでは、プレイヤーは自分の手札にある同色数字を原則として宣言しません。相手がこちらの黒伏せカードに「黒6」とアタックして外した場合、こちらのカードが6でないだけでなく、相手自身も黒6を持っていない可能性が極めて高いという貴重な逆推論が得られます。',
    },
  ],
};

export default function StrategyClient({ forcedLocale }: StrategyClientProps) {
  const { lang, setLang } = useLanguage();
  const activeLocale: Locale = forcedLocale ?? lang;
  const htmlLang = LOCALE_HTML_LANG[activeLocale];

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = LOCALE_HTML_LANG[forcedLocale];
    }
  }, [forcedLocale]);

  const homeHref = getLocalizedGuidePath('', activeLocale);
  const rulesHref = getLocalizedGuidePath('/rules', activeLocale);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', activeLocale);
  const compareHref = getLocalizedGuidePath('/coda-vs-algo', activeLocale);

  const odds = pickLocale(activeLocale, ODDS_TABLE);
  const tactics = pickLocale(activeLocale, TACTICS);
  const glossary = pickLocale(activeLocale, {
    en: STRATEGY_GLOSSARY_EN,
    zh: STRATEGY_GLOSSARY_ZH,
    ko: STRATEGY_GLOSSARY_KO,
    ja: STRATEGY_GLOSSARY_JA,
  });
  const faqs = pickLocale(activeLocale, {
    en: STRATEGY_FAQ_ITEMS_EN,
    zh: STRATEGY_FAQ_ITEMS_ZH,
    ko: STRATEGY_FAQ_ITEMS_KO,
    ja: STRATEGY_FAQ_ITEMS_JA,
  });

  const ui = pickLocale(activeLocale, {
    en: {
      backAria: 'Back to Lobby',
      backLabel: 'Lobby',
      headerTitle: 'Da Vinci Code Strategy',
      navRules: 'Rules',
      navPuzzles: 'Puzzles',
      navStats: 'Leaderboard',
      breadcrumbAria: 'Breadcrumb',
      breadcrumbHome: 'Lobby',
      breadcrumbRules: 'Rules & FAQ',
      breadcrumbCurrent: 'Strategy & Probabilities',
      updatedLabel: 'Updated Dec 26, 2026 · Verified Hypergeometric Math',
      h1: 'How to Win Da Vinci Code (Coda): Strategy Guide & Tile Odds',
      ctaPlay: 'Play Free Online Now',
      ctaPuzzles: 'Solve 5 Deduction Puzzles',
      ctaRules: 'Read Complete Rules',
      ctaCompare: 'Coda vs Algo',
      oddsHeading: 'Exact Tile Probabilities & Risk Benchmarks',
      oddsCaption:
        'Exact hypergeometric opening wildcard probabilities and risk benchmarks for the 26-tile Da Vinci Code deck',
      colMetric: 'Metric',
      colValue: 'Exact Value',
      colFormula: 'Basis / Formula',
      colTakeaway: 'Practical Takeaway',
      puzzleHeading: 'Worked Example: Spotting a Forced Wildcard (-)',
      morePuzzlesLink: 'Try 5 more worked deduction puzzles',
      tacticsHeading: '5 Winning Tactics for Real Matches',
      glossaryHeading: 'Deduction Terminology Glossary',
      faqHeading: 'Strategy FAQ',
    },
    zh: {
      backAria: '返回首页',
      backLabel: forcedLocale === 'zh' ? '中文首页' : '返回大厅',
      headerTitle: '达芬奇密码策略攻略',
      navRules: '规则',
      navPuzzles: '题库',
      navStats: '战绩榜',
      breadcrumbAria: '面包屑导航',
      breadcrumbHome: '中文首页',
      breadcrumbRules: '完整规则',
      breadcrumbCurrent: '进阶策略与概率',
      updatedLabel: '更新于 2026 年 12 月 26 日 · 精确超几何分布验算',
      h1: '《达芬奇密码》高胜率进阶策略、精确概率表与百搭心理战',
      ctaPlay: '立即免费实战一局',
      ctaPuzzles: '挑战 5 道推理实战题',
      ctaRules: '查看完整规则',
      ctaCompare: '版本对比',
      oddsHeading: '精确超几何概率与风险速查表',
      oddsCaption: '26 张牌达芬奇密码精确超几何起手概率与风险速查表',
      colMetric: '指标',
      colValue: '精确数值',
      colFormula: '数学公式 / 依据',
      colTakeaway: '实战启示',
      puzzleHeading: '实战图解：一眼识破必中百搭牌（-）',
      morePuzzlesLink: '前往练习更多 5 道实战推理题',
      tacticsHeading: '实战 5 大核心制胜心法',
      glossaryHeading: '进阶推理核心术语表',
      faqHeading: '进阶策略常见问答',
    },
    ko: {
      backAria: '한국어 홈으로 돌아가기',
      backLabel: '한국어 홈',
      headerTitle: '다빈치 코드 전략',
      navRules: '규칙',
      navPuzzles: '추리 문제',
      navStats: '랭킹',
      breadcrumbAria: '현재 위치',
      breadcrumbHome: '한국어 홈',
      breadcrumbRules: '공식 규칙',
      breadcrumbCurrent: '필승 전략 & 확률',
      updatedLabel: '2026년 12월 26일 업데이트 · 정확한 초기하 분포 검산',
      h1: '다빈치 코드 (코다 / 알고) 필승 전략, 정확한 초기 확률표 & 조커 심리전',
      ctaPlay: '무료 실전 대국 시작',
      ctaPuzzles: '실전 추리 문제 5선 도전',
      ctaRules: '공식 규칙 보기',
      ctaCompare: 'Coda · Algo 비교',
      oddsHeading: '정확한 초기하 확률표 & 리스크 기준',
      oddsCaption: '26타일 다빈치 코드 초기 조커 등장 확률 및 리스크 기준표',
      colMetric: '항목',
      colValue: '정확한 수치',
      colFormula: '공식 / 근거',
      colTakeaway: '실전 포인트',
      puzzleHeading: '실전 도해: 확정 조커(-) 한눈에 간파하기',
      morePuzzlesLink: '실전 추리 문제 5선 더 풀어 보기',
      tacticsHeading: '승률을 높이는 실전 5대 핵심 전술',
      glossaryHeading: '다빈치 코드 핵심 추리 용어 사전',
      faqHeading: '전략 자주 묻는 질문 (FAQ)',
    },
    ja: {
      backAria: '日本語トップへ戻る',
      backLabel: '日本語トップ',
      headerTitle: 'アルゴ必勝戦略',
      navRules: 'ルール',
      navPuzzles: '推理パズル',
      navStats: 'ランキング',
      breadcrumbAria: 'パンくずリスト',
      breadcrumbHome: '日本語トップ',
      breadcrumbRules: '公式ルール',
      breadcrumbCurrent: '必勝戦略・確率',
      updatedLabel: '2026年12月26日更新 · 厳密な超幾何分布計算済み',
      h1: 'アルゴ（Algo / ダ・ヴィンチ・コード）必勝戦略・厳密確率表＆ジョーカー心理戦',
      ctaPlay: '無料で実戦対局を始める',
      ctaPuzzles: '実戦推理パズル5問に挑戦',
      ctaRules: '公式ルールを見る',
      ctaCompare: 'Coda・Algo比較',
      oddsHeading: '厳密な超幾何確率表＆リスク基準',
      oddsCaption: '全26枚アルゴにおける初期ジョーカー出現確率とリスク基準一覧',
      colMetric: '指標',
      colValue: '厳密値',
      colFormula: '計算式 / 根拠',
      colTakeaway: '実戦での活かし方',
      puzzleHeading: '実戦図解：確定ジョーカー(-)を一瞬で見破る',
      morePuzzlesLink: 'さらに5問の実戦推理パズルに挑戦する',
      tacticsHeading: '勝率を劇的に高める実戦5大セオリー',
      glossaryHeading: 'アルゴ推理用語辞典',
      faqHeading: '必勝戦略のよくある質問（FAQ）',
    },
  });

  return (
    <div
      lang={htmlLang}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors shrink-0"
              aria-label={ui.backAria}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{ui.backLabel}</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <BrandMark className="w-7 h-7 shrink-0" />
              <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-foreground truncate">
                {ui.headerTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={rulesHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{ui.navRules}</span>
            </Link>
            <Link
              href={puzzlesHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{ui.navPuzzles}</span>
            </Link>
            <Link
              href="/stats"
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Trophy className="w-4 h-4 text-brass" />
              <span>{ui.navStats}</span>
            </Link>
            <LanguageToggleButton compact forcedLocale={activeLocale} routeMap={STRATEGY_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Semantic Breadcrumb matching BreadcrumbList JSON-LD */}
        <nav aria-label={ui.breadcrumbAria} className="text-xs sm:text-[13px] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={homeHref} className="hover:text-foreground transition-colors">
                {ui.breadcrumbHome}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <Link href={rulesHref} className="hover:text-foreground transition-colors">
                {ui.breadcrumbRules}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li aria-current="page" className="font-semibold text-foreground">
              {ui.breadcrumbCurrent}
            </li>
          </ol>
        </nav>

        {/* Direct-Answer Hero */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>{ui.updatedLabel}</time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {ui.h1}
          </h1>
          <p id="strategy-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {activeLocale === 'en' && (
              <>
                Winning consistently at <strong className="text-foreground">Da Vinci Code</strong>{' '}
                (also known as <strong className="text-foreground">Coda</strong> or{' '}
                <strong className="text-foreground">Algo</strong>) comes down to three habits:
                squeezing half-step Black/White ordering bounds, passing whenever chaining risks
                exposing a central anchor (4–7) or hidden wildcard, and reading missed guesses for
                free negative information.
              </>
            )}
            {activeLocale === 'zh' && (
              <>
                想在《达芬奇密码》（又名 <strong className="text-foreground">Coda / Algo</strong>）中稳定提高胜率，核心在于三件事：吃透「同号黑左白右」的半格边界、根据失手会暴露的暗牌风险果断收手，以及利用对手的猜错记录反向缩小牌库。
              </>
            )}
            {activeLocale === 'ko' && (
              <>
                <strong className="text-foreground">다빈치 코드</strong>(
                <strong className="text-foreground">코다(Coda)</strong> ·{' '}
                <strong className="text-foreground">알고(Algo)</strong>)에서 안정적으로 승률을
                끌어올리는 핵심은 세 가지입니다. 동수 흑좌·백우의 반 칸 경계를 빠짐없이 계산하고,
                연속 추리 실패 시 중앙 핵심 숫자(4–7)나 숨긴 조커(-)가 공개될 위험이 크면 즉시
                차례 넘기기를 선택하며, 상대의 오답 추리에서 무료 역정보를 끝까지 챙기는 것입니다.
              </>
            )}
            {activeLocale === 'ja' && (
              <>
                <strong className="text-foreground">アルゴ（Algo / ダ・ヴィンチ・コード）</strong>
                （海外名 <strong className="text-foreground">Coda</strong>）で安定して勝つための要点は3つです。同数字「黒左・白右」の半ステップ境界を徹底して絞り込むこと、連続アタック失敗で中央アンカー（4〜7）や隠したジョーカー(-)が露出する場面では迷わずステイ（パス）を選ぶこと、そして相手の外れアタックから所持候補を逆推論することです。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              onClick={() => setLang(activeLocale)}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{ui.ctaPlay}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={puzzlesHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{ui.ctaPuzzles}</span>
            </Link>
            <Link
              href={rulesHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{ui.ctaRules}</span>
            </Link>
            <Link
              href={compareHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Scale className="w-4 h-4 text-muted-foreground" />
              <span>{ui.ctaCompare}</span>
            </Link>
          </div>
        </article>

        {/* Exact Hypergeometric Tile Odds & Risk Matrix */}
        <section aria-labelledby="odds-heading" className="space-y-4">
          <h2
            id="odds-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.oddsHeading}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">{ui.oddsCaption}</caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colMetric}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colValue}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colFormula}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colTakeaway}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {odds.map((row) => (
                  <tr key={row.metric} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground">
                      {row.metric}
                    </th>
                    <td className="px-4 py-3 font-display font-bold text-jade tabular-nums whitespace-nowrap">
                      {row.value}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {row.formula}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground leading-relaxed">{row.takeaway}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Worked Visual Deduction Puzzle: Spotting a Forced Wildcard */}
        <section aria-labelledby="puzzle-heading" className="space-y-4">
          <h2
            id="puzzle-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-brass shrink-0" />
            <span>{ui.puzzleHeading}</span>
          </h2>
          <div className="baize-felt rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-center gap-2.5 sm:gap-4 py-2">
              <GameTile color="black" value={5} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={5} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} revealed={false} size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={6} isOwn size="sm" forcedLocale={activeLocale} />
            </div>
            <p id="wildcard-example" className="text-sm text-muted-foreground leading-relaxed max-w-[65ch] mx-auto">
              {activeLocale === 'en' && (
                <>
                  Look at the hidden <strong className="text-foreground">Black tile</strong> sitting
                  between revealed <strong className="text-foreground">White 5</strong> and{' '}
                  <strong className="text-foreground">Black 6</strong>. Because Black always sits to
                  the left of White on ties, a standard Black tile to the right of White 5 must be{' '}
                  <strong className="text-foreground">≥ 6</strong>; yet being left of Black 6
                  requires it to be <strong className="text-foreground">&lt; 6</strong>. Zero
                  standard numbers fit that bracket — so this hidden tile is guaranteed to be the{' '}
                  <strong className="text-brass">Black Wildcard (-)</strong>.
                </>
              )}
              {activeLocale === 'zh' && (
                <>
                  观察夹在已公开 <strong className="text-foreground">白 5</strong> 和{' '}
                  <strong className="text-foreground">黑 6</strong> 中间的那张{' '}
                  <strong className="text-foreground">黑色暗牌</strong>：按照“同号黑左白右”，排在白
                  5 右侧的普通黑牌必须 <strong className="text-foreground">≥ 6</strong>；但排在黑 6
                  左侧又必须 <strong className="text-foreground">&lt; 6</strong>。没有任何普通数字能同时满足，因此这张暗牌{' '}
                  <strong className="text-brass">100% 是黑色百搭牌（-）</strong>！
                </>
              )}
              {activeLocale === 'ko' && (
                <>
                  공개된 <strong className="text-foreground">흰색 5</strong>와{' '}
                  <strong className="text-foreground">검은색 6</strong> 사이에 놓인{' '}
                  <strong className="text-foreground">검은색 비공개 타일</strong>을 보세요. 같은
                  숫자일 때 검은색이 항상 흰색 왼쪽에 놓이므로, 흰색 5 오른쪽의 일반 검은색 타일은{' '}
                  <strong className="text-foreground">6 이상</strong>이어야 합니다. 동시에 검은색 6
                  왼쪽이므로 <strong className="text-foreground">5 이하</strong>여야 합니다. 두
                  조건을 동시에 만족하는 일반 숫자는 0개이므로 이 타일은{' '}
                  <strong className="text-brass">100% 검은색 조커(-)</strong>로 확정됩니다!
                </>
              )}
              {activeLocale === 'ja' && (
                <>
                  公開済みの <strong className="text-foreground">白5</strong> と{' '}
                  <strong className="text-foreground">黒6</strong> の間に挟まれた{' '}
                  <strong className="text-foreground">黒の伏せカード</strong> に注目してください。同じ数字では黒が必ず白の左に並ぶため、白5の右にある通常黒カードは{' '}
                  <strong className="text-foreground">6以上</strong> でなければなりません。一方、黒6の左にあるため{' '}
                  <strong className="text-foreground">5以下</strong> である必要もあります。両方を満たす通常数字は存在しないため、このカードは{' '}
                  <strong className="text-brass">100% 黒ジョーカー(-)</strong> と断定できます！
                </>
              )}
            </p>
            <div className="text-center">
              <Link
                href={puzzlesHref}
                className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-jade hover:underline underline-offset-4"
              >
                <span>{ui.morePuzzlesLink}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 5 Core Tactics */}
        <section aria-labelledby="tactics-heading" className="space-y-4">
          <h2
            id="tactics-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Compass className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.tacticsHeading}</span>
          </h2>
          <div className="space-y-3">
            {tactics.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Deduction Terminology Glossary (AEO / GEO Citation Block) */}
        <section aria-labelledby="glossary-heading" className="space-y-4">
          <h2
            id="glossary-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Library className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.glossaryHeading}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-hidden">
            <dl className="divide-y divide-border/70">
              {glossary.map((entry) => (
                <div
                  key={entry.id}
                  id={`term-${entry.id}`}
                  className="px-4 sm:px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm scroll-mt-20"
                >
                  <dt className="sm:col-span-3 font-bold text-foreground">{entry.term}</dt>
                  <dd className="sm:col-span-9 text-muted-foreground leading-relaxed">
                    {entry.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Strategy FAQ */}
        <section aria-labelledby="strategy-faq-heading" className="space-y-4">
          <h2
            id="strategy-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Lightbulb className="w-5 h-5 text-brass shrink-0" />
            <span>{ui.faqHeading}</span>
          </h2>
          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {faqs.map((item, idx) => (
              <details key={item.question} open={idx < 2} className="group p-4 sm:p-5">
                <summary className="cursor-pointer list-none font-bold text-sm sm:text-base text-foreground flex items-center justify-between gap-3 select-none">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground font-display text-lg leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer compact forcedLocale={activeLocale} currentGuideRoute="/strategy" />
    </div>
  );
}
