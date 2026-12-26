'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  HelpCircle,
  Layers,
  Puzzle,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  COMPARISON_FAQ_ITEMS_EN,
  COMPARISON_FAQ_ITEMS_JA,
  COMPARISON_FAQ_ITEMS_KO,
  COMPARISON_FAQ_ITEMS_ZH,
  SITE_UPDATED_ISO_DATE,
} from '@/lib/seo';
import {
  buildLocaleRouteMap,
  getLocalizedGuidePath,
  LOCALE_HTML_LANG,
  pickLocale,
  type Locale,
  useLanguage,
} from '@/lib/i18n';

interface CodaVsAlgoClientProps {
  forcedLocale?: Locale;
}

const COMPARE_ROUTE_MAP = buildLocaleRouteMap('/coda-vs-algo');

const EDITION_ROWS: Record<
  Locale,
  Array<{
    edition: string;
    region: string;
    tiles: string;
    wildcards: string;
    tieRule: string;
    playMode: string;
  }>
> = {
  en: [
    {
      edition: 'Algo (Original Japanese)',
      region: 'Japan (Original release)',
      tiles: '24 standard tiles (Black 0–11, White 0–11)',
      wildcards: 'None in base set',
      tieRule: 'Black left of White',
      playMode: 'Physical tabletop (2–4 players)',
    },
    {
      edition: 'Coda (Alga / Winning Moves)',
      region: 'Europe & Nordic markets',
      tiles: '24 standard tiles (expanded sets add 2 wildcards)',
      wildcards: 'Optional / edition-dependent',
      tieRule: 'Black left of White',
      playMode: 'Physical tabletop (2–4 players)',
    },
    {
      edition: 'The Da Vinci Code Game',
      region: 'International & Asian markets',
      tiles: '26 tiles (Black 0–11, White 0–11 + 2 Wildcards)',
      wildcards: '1 Black (-) & 1 White (-)',
      tieRule: 'Black left of White',
      playMode: 'Physical tabletop (2–4 players)',
    },
    {
      edition: 'Da Vinci Code Online (davinci.brandonng.cc)',
      region: 'Global Web (EN / ZH / KO / JA)',
      tiles: '26 tiles (0–11 + dual Black & White Wildcards)',
      wildcards: 'Both (-) included + private opening setup',
      tieRule: 'Black left of White (strictly enforced)',
      playMode: 'Free real-time online 2–4P browser rooms',
    },
  ],
  zh: [
    {
      edition: 'Algo（日本原版）',
      region: '日本首发版本',
      tiles: '24 张普通数字牌（黑 0–11、白 0–11）',
      wildcards: '基础版不含百搭牌',
      tieRule: '同号黑在白左',
      playMode: '线下实体桌游（2–4 人）',
    },
    {
      edition: 'Coda（欧美发行版）',
      region: '欧洲与北美市场（Alga / Winning Moves）',
      tiles: '24 张基础牌（部分进阶版含 2 张百搭）',
      wildcards: '视具体发行批次而定',
      tieRule: '同号黑在白左',
      playMode: '线下实体桌游（2–4 人）',
    },
    {
      edition: '《达芬奇密码》完整实体版',
      region: '国际版与亚洲桌游市场',
      tiles: '26 张牌（黑 0–11、白 0–11 + 2 张百搭牌）',
      wildcards: '含黑百搭（-）与白百搭（-）各 1 张',
      tieRule: '同号黑在白左',
      playMode: '线下实体桌游（2–4 人）',
    },
    {
      edition: '达芬奇密码在线版（davinci.brandonng.cc）',
      region: '全球网页版（英 / 中 / 韩 / 日四语）',
      tiles: '完整 26 张牌（0–11 + 黑白双百搭 -）',
      wildcards: '支持开局私密整牌与对局中自由调位',
      tieRule: '严格同号黑在白左',
      playMode: '免费 2–4 人实时在线联机（免下载）',
    },
  ],
  ko: [
    {
      edition: '알고(Algo, 일본 원작)',
      region: '일본 최초 출시판',
      tiles: '일반 숫자 타일 24개 (검은색 0–11, 흰색 0–11)',
      wildcards: '기본판에는 조커 미포함',
      tieRule: '동수 흑좌·백우',
      playMode: '오프라인 보드게임 (2~4인)',
    },
    {
      edition: '코다(Coda, Alga / Winning Moves)',
      region: '유럽·북유럽·북미 시장',
      tiles: '기본 24개 (일부 확장판은 조커 2개 포함)',
      wildcards: '출시 판본별 상이',
      tieRule: '동수 흑좌·백우',
      playMode: '오프라인 보드게임 (2~4인)',
    },
    {
      edition: '다빈치 코드 (국내·글로벌 완판본)',
      region: '한국·글로벌 보드게임 시장',
      tiles: '총 26개 (검은색 0–11, 흰색 0–11 + 조커 2개)',
      wildcards: '검은색(-)·흰색(-) 조커 각 1개 포함',
      tieRule: '동수 흑좌·백우',
      playMode: '오프라인 보드게임 (2~4인)',
    },
    {
      edition: '다빈치 코드 온라인 (davinci.brandonng.cc)',
      region: '글로벌 웹 (영어·중국어·한국어·일본어)',
      tiles: '완전 26개 타일 (0–11 + 흑·백 쌍조커 -)',
      wildcards: '비공개 초기 배치 및 대국 중 자유 이동 지원',
      tieRule: '엄격한 동수 흑좌·백우 적용',
      playMode: '무료 2~4인 실시간 웹 멀티플레이 (무설치)',
    },
  ],
  ja: [
    {
      edition: 'アルゴ（Algo・日本原版）',
      region: '日本（オリジナル発売）',
      tiles: '通常カード24枚（黒0〜11、白0〜11）',
      wildcards: '基本セットにはジョーカーなし',
      tieRule: '同数字は黒が左・白が右',
      playMode: 'アナログボードゲーム（2〜4人）',
    },
    {
      edition: 'Coda（Alga / Winning Moves）',
      region: '欧州・北欧・北米市場',
      tiles: '通常24枚（一部拡張版はジョーカー2枚入り）',
      wildcards: 'エディションにより異なる',
      tieRule: '同数字は黒が左・白が右',
      playMode: 'アナログボードゲーム（2〜4人）',
    },
    {
      edition: 'ダ・ヴィンチ・コード（海外・アジア流通版）',
      region: '国際版・アジア圏',
      tiles: '全26枚（黒0〜11、白0〜11＋ジョーカー2枚）',
      wildcards: '黒(-)・白(-)ジョーカー各1枚収録',
      tieRule: '同数字は黒が左・白が右',
      playMode: 'アナログボードゲーム（2〜4人）',
    },
    {
      edition: 'オンライン版アルゴ（davinci.brandonng.cc）',
      region: 'グローバルWeb（日・英・中・韓 4言語対応）',
      tiles: '完全26枚（0〜11＋黒白両ジョーカー -）',
      wildcards: '非公開初期配置＆伏せジョーカー移動対応',
      tieRule: '同数字は黒左・白右を自動厳守',
      playMode: '無料2〜4人リアルタイムWeb対戦（登録のみ）',
    },
  ],
};

const ONLINE_ADVANTAGES: Record<Locale, Array<{ title: string; detail: string }>> = {
  en: [
    {
      title: 'Private Opening Setup (Zero Timing Leaks)',
      detail:
        'In physical tabletop games, watching someone pause to slide a wildcard between tiles often gives away that they drew (-). Da Vinci Code Online withholds all opponent hand payloads during setup until every player confirms.',
    },
    {
      title: 'Zero Accidental Sorting Mistakes',
      detail:
        'Standard 0–11 tiles automatically lock into strict ascending order with Black left of White, eliminating accidental mis-sorts that ruin a physical round.',
    },
    {
      title: '100% Pure Manual Deduction Keypad',
      detail:
        'Unlike casual apps that highlight legal guesses, our 0–11 and (-) keypad stays completely neutral so every deduction comes strictly from your own brain.',
    },
    {
      title: 'Instant 2–4 Player Remote Tables & Match History',
      detail:
        'Create public tables or password-protected rooms with custom codes, sync turns live via SSE, and review full revealed hands and guess accuracy after every match.',
    },
  ],
  zh: [
    {
      title: '开局私密整牌（杜绝“摆牌快慢”泄密）',
      detail:
        '实体桌游开局时，若某位玩家摸到百搭牌并犹豫插槽，对手很容易察觉。本站在线版在开局整牌阶段完全屏蔽他人手牌数据，待全员确认后再同步开局。',
    },
    {
      title: '自动严格升序，杜绝摆错牌乌龙',
      detail:
        '所有 0–11 普通数字牌自动按升序及“同号黑左白右”精准落位，避免线下新手误把白牌摆在黑牌左侧导致整局作废。',
    },
    {
      title: '纯净无辅助猜牌键盘，还原真实博弈',
      detail:
        '在线版猜牌键盘绝不高亮候选数字或提供自动计算提示，完整保留《达芬奇密码》最纯粹的逻辑推演与心理博弈。',
    },
    {
      title: '远程秒开局与完整复盘记录',
      detail:
        '支持公开大厅或加密好友房，SSE 实时同步回合与战报，结算时全员亮牌复盘命中率并自动计入个人战绩与全服胜率榜。',
    },
  ],
  ko: [
    {
      title: '비공개 초기 배치 (속도 눈치싸움·정보 유출 차단)',
      detail:
        '실물 보드게임에서는 조커(-)를 어디에 끼울지 망설이는 순간 상대가 조커 보유를 눈치채기 쉽습니다. 다빈치 코드 온라인은 모든 플레이어가 확정하기 전까지 상대 손패 데이터를 완전히 차단합니다.',
    },
    {
      title: '자동 오름차순 정렬로 배치 실수 원천 방지',
      detail:
        '일반 0–11 타일이 오름차순과 동수 흑좌·백우 규칙에 따라 자동 정렬되어, 실물 테이블에서 자주 발생하는 흰색·검은색 위치 착오를 완전히 없앴습니다.',
    },
    {
      title: '100% 순수 수동 추리 키패드',
      detail:
        '가능한 숫자를 자동 하이라이트해 주는 캐주얼 앱과 달리, 0–11 및 조커(-) 키패드를 완전히 중립 상태로 유지해 오직 자신의 논리로만 승부합니다.',
    },
    {
      title: '원격 2~4인 즉시 매칭 & 전적·복기 기록',
      detail:
        '공개 방이나 비밀번호 친구 방을 바로 만들고 SSE로 실시간 동기화하며, 대국 종료 후 전체 손패 공개와 추리 적중률·랭킹 집계를 자동으로 제공합니다.',
    },
  ],
  ja: [
    {
      title: '非公開初期配置（配置の迷いによるネタバレ防止）',
      detail:
        '実物のテーブルでは、ジョーカー(-)の差し込み位置に迷う素振りで所持がバレてしまいがちです。オンライン版では全員が確定するまで他プレイヤーの手札データを一切送信しません。',
    },
    {
      title: '自動昇順ソートで並べ間違いゼロ',
      detail:
        '0〜11の通常カードは昇順と同数字「黒左・白右」に従って自動整列されるため、アナログ対戦で起こりがちな白黒の並べミスによるやり直しを防げます。',
    },
    {
      title: '100%純粋な手動推理キーパッド',
      detail:
        '候補数字を自動で絞り込む補助アプリとは異なり、0〜11とジョーカー(-)の入力盤は完全に中立を保ち、純粋な頭脳戦だけを楽しめます。',
    },
    {
      title: '遠隔2〜4人即マッチ＆全手札リザルト',
      detail:
        '公開卓やパスワード付きフレンド卓を数秒で作成し、SSEによるリアルタイム同期と対局後の全手札振り返り・的中率・戦績ランキングに対応しています。',
    },
  ],
};

export default function CodaVsAlgoClient({ forcedLocale }: CodaVsAlgoClientProps) {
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
  const strategyHref = getLocalizedGuidePath('/strategy', activeLocale);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', activeLocale);

  const rows = pickLocale(activeLocale, EDITION_ROWS);
  const advantages = pickLocale(activeLocale, ONLINE_ADVANTAGES);
  const faqs = pickLocale(activeLocale, {
    en: COMPARISON_FAQ_ITEMS_EN,
    zh: COMPARISON_FAQ_ITEMS_ZH,
    ko: COMPARISON_FAQ_ITEMS_KO,
    ja: COMPARISON_FAQ_ITEMS_JA,
  });

  const ui = pickLocale(activeLocale, {
    en: {
      backAria: 'Back to Lobby',
      backLabel: 'Lobby',
      headerTitle: 'Da Vinci Code vs Coda vs Algo',
      navRules: 'Rules',
      navStrategy: 'Strategy',
      breadcrumbAria: 'Breadcrumb',
      breadcrumbHome: 'Lobby',
      breadcrumbRules: 'Rules & FAQ',
      breadcrumbCurrent: 'Da Vinci Code vs Coda vs Algo',
      updatedLabel: 'Updated Dec 26, 2026 · Complete Edition Guide',
      h1: 'Da Vinci Code vs. Coda vs. Algo: Are They the Same Game?',
      ctaPlay: 'Play 26-Tile Edition Free Online',
      ctaRules: 'Complete Rules',
      ctaPuzzles: 'Deduction Puzzles',
      matrixHeading: 'Edition-by-Edition Comparison Table',
      matrixCaption:
        'Side-by-side comparison of Algo, Coda, Da Vinci Code tabletop, and Da Vinci Code Online',
      colEdition: 'Edition',
      colRegion: 'Market / Origin',
      colTiles: 'Tile Deck',
      colWildcards: 'Wildcards (-)',
      colTie: 'Tiebreaker',
      colPlayMode: 'Play Mode',
      deckDiffHeading: '24-Tile Classic vs. 26-Tile Dual-Wildcard Rules',
      classicTitle: '24-Tile Classic (Algo / Base Coda)',
      classicBullet1:
        'Pure deterministic number brackets — every slot always contains a 0–11 integer.',
      classicBullet2:
        'Ideal for first-time introductions, but experienced players quickly solve narrow gaps.',
      expandedTitle: '26-Tile Dual Wildcard (Da Vinci Code Online)',
      expandedBullet1:
        'Adds 1 Black (-) and 1 White (-) wildcard that can sit in any gap and be repositioned while hidden.',
      expandedBullet2:
        'Adds bluffing, trap gaps, and 72.0% opening wildcard tension in 3–4 player games (52.9% in 2-player).',
      onlineDiffHeading: 'Why Play Da Vinci Code Online?',
      faqHeading: 'Edition & Naming FAQ',
    },
    zh: {
      backAria: '返回首页',
      backLabel: forcedLocale === 'zh' ? '中文首页' : '返回大厅',
      headerTitle: '达芬奇密码 · Coda · Algo 对比',
      navRules: '规则',
      navStrategy: '攻略',
      breadcrumbAria: '面包屑导航',
      breadcrumbHome: '中文首页',
      breadcrumbRules: '完整规则',
      breadcrumbCurrent: 'Da Vinci Code vs Coda vs Algo',
      updatedLabel: '更新于 2026 年 12 月 26 日 · 发行版本对照',
      h1: '《达芬奇密码》与 Coda、Algo 是同一款游戏吗？全版本对比',
      ctaPlay: '免费在线玩 26 张完整版',
      ctaRules: '完整规则指南',
      ctaPuzzles: '推理练习题',
      matrixHeading: '各版本核心参数对照表',
      matrixCaption: 'Algo、Coda、达芬奇密码实体版与在线版规则与牌组对比',
      colEdition: '版本名称',
      colRegion: '发行地区',
      colTiles: '牌组构成',
      colWildcards: '百搭牌配置',
      colTie: '同号排序',
      colPlayMode: '游玩方式',
      deckDiffHeading: '24 张经典版 vs 26 张双百搭版的核心区别',
      classicTitle: '24 张经典无百搭版（基础 Algo / Coda）',
      classicBullet1: '纯确定性数字推理，每个空位必然对应一个 0–11 的整数。',
      classicBullet2: '适合首次教学上手，但老手在残局阶段容易靠纯排除法一眼解死。',
      expandedTitle: '26 张双百搭进阶版（本站标准规则）',
      expandedBullet1: '加入黑、白百搭牌（-）各 1 张，可自由藏于任意缝隙并在未公开前灵活调位。',
      expandedBullet2:
        '引入心理陷阱与假缝隙博弈：3–4 人局开局即有 72.0% 概率场上暗藏百搭（2 人局为 52.9%）。',
      onlineDiffHeading: '在线版相对实体桌游的 4 大体验升级',
      faqHeading: '版本差异常见问答',
    },
    ko: {
      backAria: '한국어 홈으로 돌아가기',
      backLabel: '한국어 홈',
      headerTitle: '다빈치 코드 · Coda · Algo 비교',
      navRules: '규칙',
      navStrategy: '전략',
      breadcrumbAria: '현재 위치',
      breadcrumbHome: '한국어 홈',
      breadcrumbRules: '공식 규칙',
      breadcrumbCurrent: 'Da Vinci Code vs Coda vs Algo',
      updatedLabel: '2026년 12월 26일 업데이트 · 에디션 완전 비교',
      h1: '다빈치 코드 vs 코다(Coda) vs 알고(Algo): 같은 보드게임일까?',
      ctaPlay: '26타일 완전판 무료 온라인 플레이',
      ctaRules: '공식 규칙 보기',
      ctaPuzzles: '추리 연습 문제',
      matrixHeading: '에디션별 핵심 스펙 비교표',
      matrixCaption: '알고(Algo), 코다(Coda), 다빈치 코드 실물판 및 온라인판 구성 비교',
      colEdition: '에디션',
      colRegion: '출시 지역',
      colTiles: '타일 구성',
      colWildcards: '조커(-) 포함 여부',
      colTie: '동수 정렬',
      colPlayMode: '플레이 방식',
      deckDiffHeading: '24타일 기본판 vs 26타일 쌍조커판 핵심 차이',
      classicTitle: '24타일 클래식판 (기본 알고 / 코다)',
      classicBullet1:
        '순수 확정 숫자 추리 구조 — 모든 자리에 반드시 0–11 사이의 정수가 들어갑니다.',
      classicBullet2:
        '입문 설명에는 간편하지만, 숙련자끼리는 좁은 구간이 금방 확정되어 블러핑 여지가 적습니다.',
      expandedTitle: '26타일 쌍조커판 (다빈치 코드 온라인 표준)',
      expandedBullet1:
        '검은색(-)·흰색(-) 조커 각 1개를 추가해 어느 틈에나 배치하고 비공개 상태에서 위치 변경이 가능합니다.',
      expandedBullet2:
        '블러핑과 함정 구간 심리전이 살아납니다: 3~4인전은 시작부터 72.0% 확률로 테이블에 조커가 등장합니다 (2인전 52.9%).',
      onlineDiffHeading: '다빈치 코드 온라인만의 4가지 장점',
      faqHeading: '에디션 및 명칭 자주 묻는 질문 (FAQ)',
    },
    ja: {
      backAria: '日本語トップへ戻る',
      backLabel: '日本語トップ',
      headerTitle: 'アルゴ・Coda・ダ・ヴィンチ・コード比較',
      navRules: 'ルール',
      navStrategy: '戦略',
      breadcrumbAria: 'パンくずリスト',
      breadcrumbHome: '日本語トップ',
      breadcrumbRules: '公式ルール',
      breadcrumbCurrent: 'Da Vinci Code vs Coda vs Algo',
      updatedLabel: '2026年12月26日更新 · 全エディション比較ガイド',
      h1: 'アルゴ（Algo）vs Coda vs ダ・ヴィンチ・コード：同じゲーム？徹底比較',
      ctaPlay: '26枚完全版を無料でオンライン対戦',
      ctaRules: '公式ルールを見る',
      ctaPuzzles: '実戦推理パズル',
      matrixHeading: 'エディション別スペック比較表',
      matrixCaption: 'アルゴ（Algo）、Coda、ダ・ヴィンチ・コード実物版とオンライン版の比較表',
      colEdition: 'エディション',
      colRegion: '展開地域・ルーツ',
      colTiles: 'カード構成',
      colWildcards: 'ジョーカー(-)',
      colTie: '同数字の順',
      colPlayMode: '遊び方',
      deckDiffHeading: '24枚ベーシック版 vs 26枚両ジョーカー版の決定的違い',
      classicTitle: '24枚クラシック版（通常アルゴ / 基本Coda）',
      classicBullet1: '純粋な決定論的数字推理 — すべてのスロットに必ず0〜11の整数が入ります。',
      classicBullet2:
        '初めてのルール説明には最適ですが、上級者同士では狭い区間が即座に確定しやすい側面があります。',
      expandedTitle: '26枚両ジョーカー版（当オンライン版標準ルール）',
      expandedBullet1:
        '黒(-)・白(-)のジョーカー各1枚を追加。好きな隙間へ差し込み、伏せたままなら後から位置変更も可能です。',
      expandedBullet2:
        'ブラフや罠の読み合いが生まれ、3〜4人戦では72.0%（2人戦は52.9%）の確率で初期配牌からジョーカーが潜みます。',
      onlineDiffHeading: 'オンライン版アルゴが選ばれる4つの理由',
      faqHeading: 'バージョン・名称の違いFAQ',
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
              href={strategyHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{ui.navStrategy}</span>
            </Link>
            <LanguageToggleButton compact forcedLocale={activeLocale} routeMap={COMPARE_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Semantic Breadcrumb */}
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
          <p id="comparison-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {activeLocale === 'en' && (
              <>
                <strong className="text-foreground">Yes — Da Vinci Code, Coda, and Algo are regional names for the exact same deduction board game.</strong>{' '}
                Originally released in Japan as <strong className="text-foreground">Algo</strong>,
                it was published across Europe as <strong className="text-foreground">Coda</strong>{' '}
                (by Alga and Winning Moves) and worldwide as{' '}
                <strong className="text-foreground">The Da Vinci Code Game</strong>. Every edition
                shares the iconic Black &amp; White 0–11 ascending tile rack and Black-left-of-White
                tiebreaker; modern 26-tile sets add 1 Black and 1 White Wildcard (-).
              </>
            )}
            {activeLocale === 'zh' && (
              <>
                <strong className="text-foreground">是的，《达芬奇密码》、Coda 与 Algo 本质上是同一款黑白数字推理桌游在不同地区的发行名称。</strong>
                本作最早以 <strong className="text-foreground">Algo</strong> 之名诞生于日本，随后在欧美以{' '}
                <strong className="text-foreground">Coda</strong>（Alga / Winning Moves）及{' '}
                <strong className="text-foreground">The Da Vinci Code Game</strong> 发行，在中文圈通称为《达芬奇密码》。所有版本均遵循 0–11 严格升序与“同数字黑在白左”的核心规则，进阶 26 张牌版本额外包含黑白双百搭牌（-）。
              </>
            )}
            {activeLocale === 'ko' && (
              <>
                <strong className="text-foreground">네, 다빈치 코드, 코다(Coda), 알고(Algo)는 동일한 흑백 숫자 추리 보드게임의 지역별 출시명입니다.</strong>{' '}
                일본에서 원작 <strong className="text-foreground">알고(Algo)</strong>로 탄생한 뒤,
                유럽에서는 <strong className="text-foreground">코다(Coda)</strong>(Alga / Winning
                Moves), 한국과 글로벌 시장에서는{' '}
                <strong className="text-foreground">다빈치 코드(The Da Vinci Code Game)</strong>로
                발매되었습니다. 모든 판본이 검은색·흰색 0–11 오름차순과 동수 흑좌·백우 규칙을
                공유하며, 확장 26타일 판본에는 검은색·흰색 조커(-) 각 1개가 추가됩니다.
              </>
            )}
            {activeLocale === 'ja' && (
              <>
                <strong className="text-foreground">はい、アルゴ（Algo）、Coda、ダ・ヴィンチ・コードは同じ白黒数字推理ボードゲームの地域別タイトルです。</strong>
                日本で誕生した名作 <strong className="text-foreground">アルゴ（Algo）</strong> が、欧州では{' '}
                <strong className="text-foreground">Coda</strong>（Alga / Winning Moves社）、海外・アジア圏では{' '}
                <strong className="text-foreground">ダ・ヴィンチ・コード（The Da Vinci Code Game）</strong>
                として発売されました。いずれの版も黒・白0〜11の昇順と「同数字は黒が左・白が右」の法則を共有し、26枚拡張版では黒・白のジョーカー(-)各1枚が加わります。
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
              href={rulesHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{ui.ctaRules}</span>
            </Link>
            <Link
              href={puzzlesHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{ui.ctaPuzzles}</span>
            </Link>
          </div>
        </article>

        {/* Side-by-Side Comparison Matrix */}
        <section aria-labelledby="matrix-heading" className="space-y-4">
          <h2
            id="matrix-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Scale className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.matrixHeading}</span>
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">{ui.matrixCaption}</caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colEdition}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colRegion}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colTiles}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colWildcards}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colTie}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colPlayMode}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {rows.map((row) => (
                  <tr key={row.edition} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground">
                      {row.edition}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground">{row.region}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.tiles}</td>
                    <td className="px-4 py-3 font-medium text-jade">{row.wildcards}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.tieRule}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.playMode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 24-Tile Classic vs 26-Tile Wildcard Deep Dive */}
        <section aria-labelledby="deck-diff-heading" className="space-y-4">
          <h2
            id="deck-diff-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Layers className="w-5 h-5 text-brass shrink-0" />
            <span>{ui.deckDiffHeading}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="salon-panel rounded-2xl p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold text-foreground">
                {ui.classicTitle}
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{ui.classicBullet1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{ui.classicBullet2}</span>
                </li>
              </ul>
            </div>

            <div className="salon-panel rounded-2xl p-5 space-y-2.5 border-jade/40">
              <h3 className="font-display text-base font-bold text-foreground">
                {ui.expandedTitle}
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                  <span>{ui.expandedBullet1}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                  <span>{ui.expandedBullet2}</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Tabletop vs Online Fair-Play Advantages */}
        <section aria-labelledby="online-diff-heading" className="space-y-4">
          <h2
            id="online-diff-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <ShieldCheck className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.onlineDiffHeading}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {advantages.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comparison FAQ */}
        <section aria-labelledby="comparison-faq-heading" className="space-y-4">
          <h2
            id="comparison-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <HelpCircle className="w-5 h-5 text-brass shrink-0" />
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

      <Footer compact forcedLocale={activeLocale} currentGuideRoute="/coda-vs-algo" />
    </div>
  );
}
