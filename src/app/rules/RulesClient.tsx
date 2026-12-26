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
  Puzzle,
  Scale,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  CORE_FAQ_ITEMS,
  CORE_FAQ_ITEMS_EN,
  CORE_FAQ_ITEMS_JA,
  CORE_FAQ_ITEMS_KO,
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

interface RulesClientProps {
  forcedLocale?: Locale;
}

const RULES_ROUTE_MAP = buildLocaleRouteMap('/rules');

const QUICK_SPECS: Record<Locale, Array<{ label: string; value: string }>> = {
  en: [
    { label: 'Players', value: '2 to 4 players in real-time online rooms' },
    { label: 'Total Tiles', value: '26 tiles (Black 0–11, White 0–11, plus 1 Black & 1 White Wildcard -)' },
    { label: 'Starting Hand', value: '4 tiles each for 2–3 players; 3 tiles each for 4 players' },
    { label: 'Sorting Rule', value: 'Strict ascending left-to-right; Black always left of White on ties' },
    { label: 'Wildcard (-)', value: 'Ignores ascending order and can be placed into any gap in your hand' },
    { label: 'Victory', value: 'Revealing all tiles eliminates a player; last player keeping a hidden tile wins' },
  ],
  zh: [
    { label: '适合人数', value: '2 至 4 人实时在线同桌' },
    { label: '牌组总数', value: '26 张（黑 0–11、白 0–11、黑白百搭牌 - 各 1 张）' },
    { label: '起手张数', value: '2–3 人局每人 4 张；4 人局每人 3 张' },
    { label: '排列规则', value: '手牌从左至右严格升序，同数字时黑牌必在白牌左侧' },
    { label: '百搭牌（-）', value: '不遵循升序限制，可自由插入手牌任意缝隙位置' },
    { label: '胜利条件', value: '手牌全部公开即出局，场上最后保有暗牌者获胜' },
  ],
  ko: [
    { label: '플레이 인원', value: '2~4명 실시간 온라인 멀티플레이' },
    { label: '전체 타일 수', value: '총 26개 (검은색 0–11, 흰색 0–11, 검은색·흰색 조커 - 각 1개)' },
    { label: '초기 손패', value: '2~3인전 각 4개 / 4인전 각 3개' },
    { label: '정렬 규칙', value: '왼쪽에서 오른쪽으로 엄격한 오름차순, 같은 숫자일 때 검은색이 흰색 왼쪽' },
    { label: '조커(-)', value: '오름차순 제약을 무시하고 내 손패의 어느 틈에나 자유롭게 배치 가능' },
    { label: '승리 조건', value: '모든 타일이 공개되면 탈락, 마지막까지 비공개 타일을 지킨 플레이어 승리' },
  ],
  ja: [
    { label: 'プレイ人数', value: '2〜4人リアルタイムオンライン対戦' },
    { label: '総カード枚数', value: '全26枚（黒0〜11、白0〜11、黒・白ジョーカー「-」各1枚）' },
    { label: '初期手札', value: '2〜3人戦は各4枚／4人戦は各3枚' },
    { label: '並べ方ルール', value: '左から右へ昇順に並べ、同じ数字は必ず黒が左・白が右' },
    { label: 'ジョーカー(-)', value: '昇順ルールを無視して手札の好きな隙間に自由に差し込み可能' },
    { label: '勝利条件', value: '手札がすべて公開されると脱落、最後まで伏せカードを守り抜いた1人が勝利' },
  ],
};

const PLAYER_COUNT_TABLE: Record<
  Locale,
  Array<{
    players: string;
    starting: string;
    deck: string;
    wildcardTable: string;
    pace: string;
  }>
> = {
  en: [
    {
      players: '2 Players',
      starting: '4 tiles each (8 dealt)',
      deck: '18 tiles in draw piles',
      wildcardTable: '52.9% chance ≥1 wildcard dealt',
      pace: 'Deep 1v1 duel; long draw phase & sharp color counting',
    },
    {
      players: '3 Players',
      starting: '4 tiles each (12 dealt)',
      deck: '14 tiles in draw piles',
      wildcardTable: '72.0% chance ≥1 wildcard dealt',
      pace: 'Balanced three-way cross-table deduction',
    },
    {
      players: '4 Players',
      starting: '3 tiles each (12 dealt)',
      deck: '14 tiles in draw piles',
      wildcardTable: '72.0% chance ≥1 wildcard dealt',
      pace: 'Fast tactical eliminations; every revealed tile leaks widely',
    },
  ],
  zh: [
    {
      players: '2 人局',
      starting: '每人 4 张（共发 8 张）',
      deck: '公共牌堆余 18 张',
      wildcardTable: '52.9% 概率开局已发百搭',
      pace: '纯粹 1v1 心理博弈，摸牌轮次长、颜色排除法威力最大',
    },
    {
      players: '3 人局',
      starting: '每人 4 张（共发 12 张）',
      deck: '公共牌堆余 14 张',
      wildcardTable: '72.0% 概率开局已发百搭',
      pace: '三方交叉信息平衡，攻守节奏最经典',
    },
    {
      players: '4 人局',
      starting: '每人 3 张（共发 12 张）',
      deck: '公共牌堆余 14 张',
      wildcardTable: '72.0% 概率开局已发百搭',
      pace: '淘汰节奏最快，每张公开牌都会同时帮多名对手缩小范围',
    },
  ],
  ko: [
    {
      players: '2인전',
      starting: '각 4개 (총 8개 분배)',
      deck: '남은 더미 18개',
      wildcardTable: '52.9% 확률로 초기 조커 포함',
      pace: '깊이 있는 1대1 심리전, 긴 드로우 구간과 색상 카운팅이 핵심',
    },
    {
      players: '3인전',
      starting: '각 4개 (총 12개 분배)',
      deck: '남은 더미 14개',
      wildcardTable: '72.0% 확률로 초기 조커 포함',
      pace: '세 플레이어 간 정보 교환이 균형 잡힌 정석 템포',
    },
    {
      players: '4인전',
      starting: '각 3개 (총 12개 분배)',
      deck: '남은 더미 14개',
      wildcardTable: '72.0% 확률로 초기 조커 포함',
      pace: '빠른 탈락 전개, 공개 타일 하나가 모든 상대에게 큰 단서를 제공',
    },
  ],
  ja: [
    {
      players: '2人戦',
      starting: '各4枚（計8枚配牌）',
      deck: '山札残り18枚',
      wildcardTable: '52.9%で初期配牌にジョーカー有',
      pace: '濃密な1対1頭脳戦。ドロー期間が長く色カウンティングが強力',
    },
    {
      players: '3人戦',
      starting: '各4枚（計12枚配牌）',
      deck: '山札残り14枚',
      wildcardTable: '72.0%で初期配牌にジョーカー有',
      pace: '三つ巴の情報交錯が心地よい王道バランス',
    },
    {
      players: '4人戦',
      starting: '各3枚（計12枚配牌）',
      deck: '山札残り14枚',
      wildcardTable: '72.0%で初期配牌にジョーカー有',
      pace: 'テンポの速い脱落戦。1枚の公開が全員の推理を一気に加速',
    },
  ],
};

const GAMEPLAY_STEPS: Record<Locale, Array<{ id: string; title: string; detail: string }>> = {
  en: [
    {
      id: 'step-1',
      title: 'Dealing & Private Opening Setup',
      detail:
        'Each player starts with 4 tiles in a 2–3 player match, or 3 tiles in a 4-player match. Standard numbers sort automatically from left to right (Black left of White on ties). If you draw a Wildcard (-), privately place it into any slot and confirm. Opponents receive no hand data during setup so timing cannot leak who drew a wildcard.',
    },
    {
      id: 'step-2',
      title: 'Draw from Black or White Deck',
      detail:
        'On your turn, draw 1 hidden tile from either the Black or White deck. Standard tiles slide into sorted order automatically, while wildcards can be placed anywhere. When both decks are empty, turns skip straight to guessing.',
    },
    {
      id: 'step-3',
      title: 'Target & Deduce an Opponent’s Hidden Tile',
      detail:
        'Use visible revealed tiles, left-to-right ordering, and the Black-left-of-White tie rule to select any opponent’s hidden tile and call out its value (0–11 or Wildcard -).',
    },
    {
      id: 'step-4',
      title: 'Chain Guesses or Pass Safely',
      detail:
        'A correct guess reveals your opponent’s tile and lets you either chain another guess or pass to end your turn safely. Missing your first guess reveals the tile you just drew; missing a chained follow-up guess (or when both draw piles are empty) forces you to reveal your leftmost remaining hidden tile and ends your turn immediately.',
    },
    {
      id: 'step-5',
      title: 'Elimination & Full-Hand Review',
      detail:
        'Once all of a player’s tiles are revealed (or they surrender), they are eliminated. The last survivor holding a hidden tile wins, and the settlement screen reveals every player’s final hand and guess accuracy.',
    },
  ],
  zh: [
    {
      id: 'step-1',
      title: '发牌与私密整牌',
      detail:
        '开赛后，2–3 人局每人获得 4 张初始牌，4 人局每人获得 3 张初始牌。系统自动将普通数字牌按升序排好（同号黑左白右）；若抽到百搭牌（-），可先私密插入任意缝隙后点击确认。此阶段对手收不到你的手牌数据，无法通过确认快慢判断你是否拿到了百搭牌。',
    },
    {
      id: 'step-2',
      title: '选择黑白牌堆摸牌',
      detail:
        '轮到你的回合时，先从黑色或白色公共牌堆中任选摸取 1 张暗牌。普通牌自动插入对应排序位置，百搭牌（-）可自由挑选任意插槽。若黑白两个公共牌堆均已耗尽，回合将直接跳过摸牌进入猜牌阶段。',
    },
    {
      id: 'step-3',
      title: '指认对手暗牌并猜测数字',
      detail:
        '观察场上所有已公开的牌面、左右排列顺序与同号黑左白右规则，点击任意一名对手的一张未公开暗牌，猜测它的准确数值（0–11 或百搭牌 -）。',
    },
    {
      id: 'step-4',
      title: '猜中连击或猜错受罚',
      detail:
        '猜中时对手该牌立即公开，你可以选择继续指认下一张暗牌追击，或主动点击「收手结束回合」安全保牌；若本轮第一猜就猜错，系统会强制公开你刚摸的新牌并结束回合；若猜中后再继续连猜失手（或牌堆耗尽后猜错），则会强制公开你自己最左侧的剩余暗牌并立即结束回合。',
    },
    {
      id: 'step-5',
      title: '淘汰出局与全员底牌复盘',
      detail:
        '当某位玩家所有手牌均被公开（或主动认输）即出局。最后唯一仍保留暗牌的玩家赢得胜利，结算弹窗会公开所有玩家的最终手牌与本局击杀命中率，供全员复盘。',
    },
  ],
  ko: [
    {
      id: 'step-1',
      title: '타일 분배 및 비공개 초기 배치',
      detail:
        '게임이 시작되면 2~3인전은 각 4개, 4인전은 각 3개의 초기 타일을 받습니다. 일반 숫자 타일은 왼쪽에서 오른쪽으로 오름차순(같은 숫자는 검은색이 흰색 왼쪽)으로 자동 정렬됩니다. 조커(-)를 뽑았다면 원하는 틈에 비공개로 배치한 뒤 확정하세요. 이 단계에서는 상대에게 손패 데이터가 전송되지 않아 확정 속도로 조커 보유 여부를 유추할 수 없습니다.',
    },
    {
      id: 'step-2',
      title: '검은색 또는 흰색 더미에서 1개 뽑기',
      detail:
        '내 차례가 되면 검은색 또는 흰색 더미 중 하나를 선택해 비공개 타일 1개를 뽑습니다. 일반 타일은 알맞은 오름차순 자리에 자동 삽입되며, 조커(-)는 원하는 위치를 직접 고를 수 있습니다. 두 더미가 모두 비면 뽑기 없이 바로 추리 단계로 넘어갑니다.',
    },
    {
      id: 'step-3',
      title: '상대 비공개 타일 지목 및 숫자 추리',
      detail:
        '보드에 공개된 타일, 좌우 오름차순 범위, 같은 숫자일 때 검은색이 흰색 왼쪽인 규칙을 종합해 상대의 비공개 타일 하나를 선택하고 정확한 값(0–11 또는 조커 -)을 선언합니다.',
    },
    {
      id: 'step-4',
      title: '연속 추리 또는 안전하게 차례 넘기기',
      detail:
        '추리에 성공하면 상대의 해당 타일이 즉시 공개되며, 계속 다른 타일을 노리는 연속 추리를 하거나 「차례 넘기기」로 안전하게 턴을 마칠 수 있습니다. 이번 턴 첫 추리에 실패하면 방금 뽑은 새 타일이 강제 공개되고 턴이 종료됩니다. 첫 추리 성공 뒤 연속 추리에 실패하거나 더미가 모두 소진된 뒤 실패하면 내 남은 비공개 타일 중 가장 왼쪽 타일이 강제 공개되며 즉시 턴이 끝납니다.',
    },
    {
      id: 'step-5',
      title: '탈락 및 전체 손패 복기',
      detail:
        '자신의 타일이 모두 공개되거나 기권하면 즉시 탈락합니다. 끝까지 비공개 타일을 1개 이상 지켜낸 마지막 생존자가 승리하며, 결과 화면에서 모든 플레이어의 최종 타일과 추리 적중률을 복기할 수 있습니다.',
    },
  ],
  ja: [
    {
      id: 'step-1',
      title: '配牌と非公開初期配置',
      detail:
        '対局開始時、2〜3人戦は各4枚、4人戦は各3枚の初期カードが配られます。通常の数字カードは自動で左から右へ昇順（同数字は黒が左・白が右）に整列します。ジョーカー(-)を引いた場合は好きな隙間に非公開で差し込んで確定します。この段階では他プレイヤーに手札データが送信されないため、確定の早さでジョーカーの有無を読まれる心配はありません。',
    },
    {
      id: 'step-2',
      title: '黒または白の山札から1枚引く',
      detail:
        '自分のターンが来たら、黒または白の山札から伏せカードを1枚引きます。通常カードは昇順の正しい位置へ自動挿入され、ジョーカー(-)は任意の隙間に配置できます。黒・白の山札が両方尽きた後は、ドローを飛ばして直接アタック（推理）に進みます。',
    },
    {
      id: 'step-3',
      title: '相手の伏せカードを指名してアタック（推理）',
      detail:
        '場の公開カード、左右の昇順レンジ、同数字「黒が左・白が右」の法則から論理を組み立て、相手の伏せカード1枚をクリックして正確な値（0〜11またはジョーカー -）を宣言します。',
    },
    {
      id: 'step-4',
      title: '連続アタックまたはステイ（パス）',
      detail:
        'アタックが的中すると相手のカードが即座に公開され、続けて別の伏せカードを狙う「連続アタック」か、安全に手番を終える「ステイ（パス）」を選べます。そのターンの最初のアタックに失敗すると引いたばかりのカードが強制公開されてターン終了となります。連続アタック中の失敗（または山札が尽きた後の失敗）では、自分の残っている伏せカードのうち最も左のカードが強制公開され即座に手番が終了します。',
    },
    {
      id: 'step-5',
      title: '脱落と全手札の振り返り',
      detail:
        '自分の手札がすべて公開される（または降参する）と脱落となります。最後まで伏せカードを1枚以上守り抜いたプレイヤーが勝者となり、リザルト画面では全員の最終手札とアタック的中率を確認できます。',
    },
  ],
};

const EDGE_CASES: Record<Locale, Array<{ title: string; detail: string }>> = {
  en: [
    {
      title: 'Missing a chained guess or guessing with empty draw piles',
      detail:
        'Once both decks are empty, turns skip straight to guessing. Whenever you miss without a newly drawn tile active — either after both decks run empty or on a chained follow-up guess after an earlier hit — your leftmost remaining hidden tile is forcibly revealed.',
    },
    {
      title: 'Drawing a Wildcard (-) and guessing wrong that same turn',
      detail:
        'The newly drawn Wildcard (-) is forcibly revealed right where you placed it — making it critical to pick a high-confidence target when you draw a wildcard.',
    },
    {
      title: 'Repositioning revealed vs. hidden wildcards',
      detail:
        'Only your own unrevealed Wildcard (-) tiles may be moved to a new slot; once a wildcard is revealed face-up, its slot stays locked.',
    },
    {
      title: 'Eliminating the final opponent mid-chain',
      detail:
        'The match ends immediately the moment the last rival’s final hidden tile is revealed — no pass action is required.',
    },
    {
      title: 'Distinguishing 6 and 9 tiles',
      detail:
        'Every tile carries a horizontal orientation bar along its bottom edge so 6 and 9 are always unmistakable at a glance.',
    },
    {
      title: 'Pure fair play (no solver assistance)',
      detail:
        'The 0–11 and (-) guessing keypad remains strictly neutral with zero candidate highlighting or hints, keeping live multiplayer authentic to the tabletop board game.',
    },
  ],
  zh: [
    {
      title: '连猜失手或牌堆耗尽后猜错',
      detail:
        '黑白两个公共牌堆全部摸完后，回合直接跳过摸牌进入猜牌；无论是在牌堆耗尽后猜错，还是在猜中第一手后继续连猜失手，系统都会强制公开你自己最左侧的一张未公开暗牌作为惩罚。',
    },
    {
      title: '本轮刚摸到百搭牌（-）却猜错',
      detail:
        '惩罚会直接公开你本轮刚摸到的那张百搭牌（-），因此摸到百搭牌的回合务必挑选把握最高的目标，避免白白暴露百搭。',
    },
    {
      title: '已公开的百搭牌还能调位吗？',
      detail:
        '仅自己尚未公开的百搭牌（-）可随时使用「⇄ 调位」重新插入缝隙；一旦被对手猜中或因猜错公开，其位置即锁定不再移动。',
    },
    {
      title: '连猜直接淘汰最后一名对手',
      detail:
        '当场上最后一位对手的最后一张暗牌被揭开时，对局立即结束并判定胜者，无需再手动点击收手。',
    },
    {
      title: '如何避免 6 和 9 混淆？',
      detail:
        '每张牌底部都刻有方向横条，且在线版结合色盲友好的角落花色符号（◆ 黑 / ◇ 白），一眼即可分辨牌色与正反。',
    },
    {
      title: '公平纯手动推理原则',
      detail:
        '在线房间的 0–11 与百搭（-）猜牌键盘严格保持纯净中立，不提供任何候选数字高亮或作弊提示，完整还原经典桌游乐趣。',
    },
  ],
  ko: [
    {
      title: '연속 추리 실패 또는 더미 소진 후 추리 실패',
      detail:
        '검은색·흰색 더미가 모두 비면 뽑기를 건너뛰고 바로 추리합니다. 더미가 빈 뒤 실패하거나, 첫 추리 성공 뒤 이어진 연속 추리에서 실패하면 방금 뽑은 타일 대신 내 남은 비공개 타일 중 가장 왼쪽 타일이 강제 공개됩니다.',
    },
    {
      title: '이번 턴에 조커(-)를 뽑았는데 첫 추리에 실패한 경우',
      detail:
        '방금 뽑은 조커(-)가 배치해 둔 그 자리에서 그대로 공개됩니다. 따라서 조커를 뽑은 턴에는 가장 확신이 높은 대상을 골라 추리하는 것이 중요합니다.',
    },
    {
      title: '공개된 조커 vs 비공개 조커의 위치 이동',
      detail:
        '아직 공개되지 않은 자신의 조커(-) 타일만 「⇄ 이동」으로 다른 틈에 옮길 수 있습니다. 한 번 공개된 조커는 위치가 고정됩니다.',
    },
    {
      title: '연속 추리 도중 마지막 상대를 탈락시킨 경우',
      detail:
        '마지막 상대의 마지막 비공개 타일이 열리는 즉시 승리가 확정되고 게임이 종료되므로, 따로 차례 넘기기를 누를 필요가 없습니다.',
    },
    {
      title: '6과 9 타일 구분 방법',
      detail:
        '모든 숫자 타일 하단에는 방향 기준선이 새겨져 있으며, 색각 친화 코너 마크(◆ 검은색 / ◇ 흰색)가 함께 표시되어 6과 9를 한눈에 구분할 수 있습니다.',
    },
    {
      title: '순수 수동 추리 원칙 (솔버 보조 없음)',
      detail:
        '실시간 대국 방의 0–11 및 조커(-) 입력 키패드는 후보 하이라이트나 자동 힌트를 일절 제공하지 않아 오프라인 보드게임 본연의 두뇌 싸움을 그대로 유지합니다.',
    },
  ],
  ja: [
    {
      title: '連続アタックの失敗・山札切れ後のアタック失敗',
      detail:
        '黒白の山札が両方なくなるとドローを省略してアタックに進みます。山札切れ後の失敗や、1手名的中後の連続アタック失敗では、新しく引いたカードではなく自分の残っている伏せカードのうち最も左のカードが強制公開されます。',
    },
    {
      title: 'そのターンにジョーカー(-)を引いてアタックに失敗した場合',
      detail:
        '引いたばかりのジョーカー(-)が差し込んだ位置のまま強制公開されます。ジョーカーを引いたターンは最も確信度の高い相手カードを狙うのが鉄則です。',
    },
    {
      title: '公開済みジョーカーと伏せジョーカーの位置変更',
      detail:
        'まだ公開されていない自分のジョーカー(-)のみ、いつでも「⇄ 移動」で別の隙間へ移せます。一度表向きに公開されたジョーカーは位置が固定されます。',
    },
    {
      title: '連続アタック中に最後の相手を脱落させた場合',
      detail:
        '最後に残った対戦相手の最後の伏せカードが開いた瞬間に勝利が確定し対局終了となるため、ステイ操作は不要です。',
    },
    {
      title: '6と9の見分け方',
      detail:
        'すべてのカード下部に水平の向きバーが刻まれ、色覚配慮の角マーク（◆黒／◇白）も付いているため、6と9を一目で判別できます。',
    },
    {
      title: '純粋な手動推理ポリシー（自動ヒントなし）',
      detail:
        'オンライン対戦ルームの0〜11およびジョーカー(-)キーパッドは候補ハイライトや自動絞り込み補助を一切行わず、実物アルゴ本来のフェアな推理戦を再現しています。',
    },
  ],
};

export default function RulesClient({ forcedLocale }: RulesClientProps) {
  const { lang, setLang } = useLanguage();
  const activeLocale: Locale = forcedLocale ?? lang;
  const htmlLang = LOCALE_HTML_LANG[activeLocale];

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = LOCALE_HTML_LANG[forcedLocale];
    }
  }, [forcedLocale]);

  const homeHref = getLocalizedGuidePath('', activeLocale);
  const strategyHref = getLocalizedGuidePath('/strategy', activeLocale);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', activeLocale);
  const compareHref = getLocalizedGuidePath('/coda-vs-algo', activeLocale);

  const specs = pickLocale(activeLocale, QUICK_SPECS);
  const playerTable = pickLocale(activeLocale, PLAYER_COUNT_TABLE);
  const steps = pickLocale(activeLocale, GAMEPLAY_STEPS);
  const edgeCases = pickLocale(activeLocale, EDGE_CASES);
  const faqs = pickLocale(activeLocale, {
    en: CORE_FAQ_ITEMS_EN,
    zh: CORE_FAQ_ITEMS,
    ko: CORE_FAQ_ITEMS_KO,
    ja: CORE_FAQ_ITEMS_JA,
  });

  const ui = pickLocale(activeLocale, {
    en: {
      backAria: 'Back to Lobby',
      backLabel: 'Lobby',
      headerTitle: 'Da Vinci Code Rules',
      navStrategy: 'Strategy',
      navPuzzles: 'Puzzles',
      navStats: 'Leaderboard',
      breadcrumbAria: 'Breadcrumb',
      breadcrumbHome: 'Lobby',
      breadcrumbCurrent: 'Rules & FAQ',
      updatedLabel: 'Updated Dec 26, 2026 · Official 26-Tile Ruleset',
      h1: 'Da Vinci Code (Coda / Algo) — Complete Rules & How to Play',
      ctaPlay: 'Play Free Online Now',
      ctaStrategy: 'Strategy & Tile Odds',
      ctaPuzzles: 'Practice Puzzles',
      ctaCompare: 'Coda vs Algo',
      specsHeading: 'Quick Reference',
      playerCountsHeading: '2-Player vs. 3-Player vs. 4-Player Setup',
      playerTableCaption: 'Da Vinci Code setup comparison by player count',
      colFormat: 'Format',
      colStarting: 'Starting Hand',
      colDeck: 'Remaining Deck',
      colWildcard: 'Wildcard In Play',
      colPace: 'Tactical Pace',
      orderingHeading: 'Visual Tile Ordering & Wildcard Example',
      stepsHeading: 'How a Match Plays (5 Steps)',
      edgeCasesHeading: 'Official Edge-Case Rulings',
      faqHeading: 'Frequently Asked Questions',
    },
    zh: {
      backAria: '返回首页',
      backLabel: forcedLocale === 'zh' ? '中文首页' : '返回大厅',
      headerTitle: '达芬奇密码规则指南',
      navStrategy: '策略攻略',
      navPuzzles: '推理题库',
      navStats: '战绩榜',
      breadcrumbAria: '面包屑导航',
      breadcrumbHome: '中文首页',
      breadcrumbCurrent: '完整规则与 FAQ',
      updatedLabel: '更新于 2026 年 12 月 26 日 · 26 张双百搭标准规则',
      h1: '《达芬奇密码》（Da Vinci Code / Coda）完整规则与玩法指南',
      ctaPlay: '立即免费在线开局',
      ctaStrategy: '进阶策略与概率',
      ctaPuzzles: '实战推理练习',
      ctaCompare: '版本对比',
      specsHeading: '核心参数速查表',
      playerCountsHeading: '2 人 / 3 人 / 4 人局发牌与节奏对比',
      playerTableCaption: '达芬奇密码不同人数对局发牌与牌堆对比表',
      colFormat: '人数规模',
      colStarting: '起手张数',
      colDeck: '初始公共牌堆',
      colWildcard: '开局含百搭概率',
      colPace: '对局节奏特点',
      orderingHeading: '图解排序规则与百搭牌示例',
      stepsHeading: '完整对局步骤（5 步上手）',
      edgeCasesHeading: '常见实战边界判例',
      faqHeading: '常见问题解答（FAQ）',
    },
    ko: {
      backAria: '한국어 홈으로 돌아가기',
      backLabel: '한국어 홈',
      headerTitle: '다빈치 코드 규칙',
      navStrategy: '필승 전략',
      navPuzzles: '추리 문제',
      navStats: '랭킹',
      breadcrumbAria: '현재 위치',
      breadcrumbHome: '한국어 홈',
      breadcrumbCurrent: '공식 규칙 & FAQ',
      updatedLabel: '2026년 12월 26일 업데이트 · 26타일 쌍조커 공식 규칙',
      h1: '다빈치 코드 (코다 / 알고) 공식 규칙 & 완벽 플레이 가이드',
      ctaPlay: '무료 온라인 대국 시작',
      ctaStrategy: '필승 전략 & 확률표',
      ctaPuzzles: '실전 추리 연습',
      ctaCompare: 'Coda · Algo 비교',
      specsHeading: '핵심 규칙 요약표',
      playerCountsHeading: '2인전 · 3인전 · 4인전 초기 세팅 비교',
      playerTableCaption: '인원별 다빈치 코드 초기 분배 및 더미 구성 비교표',
      colFormat: '인원',
      colStarting: '초기 손패',
      colDeck: '남은 더미',
      colWildcard: '초기 조커 등장 확률',
      colPace: '진행 템포 및 특징',
      orderingHeading: '타일 정렬 규칙 & 조커(-) 예시 도해',
      stepsHeading: '한 판 진행 방법 (5단계 입문)',
      edgeCasesHeading: '실전 예외 상황 공식 판정',
      faqHeading: '자주 묻는 질문 (FAQ)',
    },
    ja: {
      backAria: '日本語トップへ戻る',
      backLabel: '日本語トップ',
      headerTitle: 'アルゴ公式ルール',
      navStrategy: '必勝戦略',
      navPuzzles: '推理パズル',
      navStats: 'ランキング',
      breadcrumbAria: 'パンくずリスト',
      breadcrumbHome: '日本語トップ',
      breadcrumbCurrent: '公式ルール & FAQ',
      updatedLabel: '2026年12月26日更新 · 全26枚ジョーカー入り公式ルール',
      h1: 'アルゴ（Algo / ダ・ヴィンチ・コード）完全ルール＆遊び方ガイド',
      ctaPlay: '無料でオンライン対戦を始める',
      ctaStrategy: '必勝戦略・確率表',
      ctaPuzzles: '実戦推理パズル',
      ctaCompare: 'Coda・Algo比較',
      specsHeading: '基本スペック早見表',
      playerCountsHeading: '2人戦・3人戦・4人戦の配牌とテンポ比較',
      playerTableCaption: 'プレイ人数別のアルゴ配牌枚数と山札構成比較表',
      colFormat: '人数',
      colStarting: '初期手札',
      colDeck: '残りの山札',
      colWildcard: '初期ジョーカー出現率',
      colPace: '展開と戦術の特徴',
      orderingHeading: '図解：昇順ルールとジョーカー(-)の配置例',
      stepsHeading: '対局の流れ（5ステップ入門）',
      edgeCasesHeading: '実戦で迷いやすい公式ルール裁定',
      faqHeading: 'よくある質問（FAQ）',
    },
  });

  return (
    <div
      lang={htmlLang}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      {/* Compact Single-Row Navigation */}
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
              href={strategyHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <span>{ui.navStrategy}</span>
            </Link>
            <Link
              href={puzzlesHref}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <span>{ui.navPuzzles}</span>
            </Link>
            <Link
              href="/stats"
              className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Trophy className="w-4 h-4 text-brass" />
              <span>{ui.navStats}</span>
            </Link>
            <LanguageToggleButton compact forcedLocale={activeLocale} routeMap={RULES_ROUTE_MAP} />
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
            <li aria-current="page" className="font-semibold text-foreground">
              {ui.breadcrumbCurrent}
            </li>
          </ol>
        </nav>

        {/* Direct Answer Summary */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>{ui.updatedLabel}</time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {ui.h1}
          </h1>
          <p id="rules-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {activeLocale === 'en' && (
              <>
                <strong className="text-foreground">Da Vinci Code</strong> (also published as{' '}
                <strong className="text-foreground">Coda</strong> and{' '}
                <strong className="text-foreground">Algo</strong>) is a classic 2-to-4 player
                deduction board game played with 26 black and white number tiles (0–11) plus dual
                wildcards (-). Standard tiles stay strictly sorted from lowest to highest with Black
                left of White on ties — deduce every opponent’s hidden code while protecting your
                own until the end.
              </>
            )}
            {activeLocale === 'zh' && (
              <>
                《达芬奇密码》（又名 <strong className="text-foreground">Coda / Algo</strong>）是一款经典的 2
                至 4 人数字暗牌逻辑推理桌游。全套由 26
                张黑白 0–11 数字牌与 2 张百搭牌（-）组成，每位玩家的普通手牌按从小到大严格升序排列、同号黑牌在白牌左侧；你需要通过摸牌、观察已公开信息与心理博弈，猜出所有对手隐藏的密码并守住自己的暗牌直到最后。
              </>
            )}
            {activeLocale === 'ko' && (
              <>
                <strong className="text-foreground">다빈치 코드</strong>(유럽·북미판{' '}
                <strong className="text-foreground">코다(Coda)</strong>, 일본 원작{' '}
                <strong className="text-foreground">알고(Algo)</strong>)는 검은색·흰색 0–11 숫자
                타일과 쌍조커(-) 총 26개로 즐기는 2~4인 정통 추리 보드게임입니다. 일반 숫자 타일은
                왼쪽에서 오른쪽으로 엄격한 오름차순(같은 숫자일 때 검은색이 흰색 왼쪽)으로 놓이며,
                내 비공개 타일을 끝까지 지켜내면서 모든 상대의 숨겨진 코드를 추리하면 승리합니다.
              </>
            )}
            {activeLocale === 'ja' && (
              <>
                <strong className="text-foreground">アルゴ（Algo / ダ・ヴィンチ・コード）</strong>
                （海外名 <strong className="text-foreground">Coda</strong>）は、黒・白の0〜11カードと両ジョーカー(-)計26枚で遊ぶ2〜4人用の定番論理推理ボードゲームです。通常カードは左から右へ昇順、同じ数字は必ず黒が左・白が右に並びます。自分の伏せカードを守り抜きながら、相手全員の数字をアタック（推理）で解き明かしましょう。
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
              href={strategyHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Compass className="w-4 h-4 text-jade" />
              <span>{ui.ctaStrategy}</span>
            </Link>
            <Link
              href={puzzlesHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>{ui.ctaPuzzles}</span>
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

        {/* Core Parameters Quick-Reference Table */}
        <section aria-labelledby="specs-heading" className="space-y-4">
          <h2
            id="specs-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {ui.specsHeading}
          </h2>
          <div className="salon-panel rounded-2xl overflow-hidden">
            <dl className="divide-y divide-border/70">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="px-4 sm:px-6 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                >
                  <dt className="sm:col-span-3 font-bold text-foreground">{row.label}</dt>
                  <dd className="sm:col-span-9 text-muted-foreground leading-relaxed">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 2P vs 3P vs 4P Comparison Semantic Table */}
        <section aria-labelledby="player-counts-heading" className="space-y-4">
          <h2
            id="player-counts-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {ui.playerCountsHeading}
          </h2>
          <div className="salon-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">{ui.playerTableCaption}</caption>
              <thead>
                <tr className="border-b border-border/75 bg-surface-subtle/60 text-xs uppercase tracking-wider text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colFormat}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colStarting}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colDeck}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colWildcard}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-foreground">
                    {ui.colPace}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {playerTable.map((row) => (
                  <tr key={row.players} className="align-top">
                    <th scope="row" className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                      {row.players}
                    </th>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.starting}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{row.deck}</td>
                    <td className="px-4 py-3 font-display font-semibold text-jade whitespace-nowrap tabular-nums">
                      {row.wildcardTable}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground leading-relaxed">{row.pace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Visual Tile Ordering Rules */}
        <section aria-labelledby="ordering-heading" className="space-y-4">
          <h2
            id="ordering-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {ui.orderingHeading}
          </h2>
          <div className="baize-felt rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-4 py-2">
              <GameTile color="black" value={2} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={2} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={-1} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="white" value={7} isOwn size="sm" forcedLocale={activeLocale} />
              <span className="font-display font-bold text-muted-foreground pb-4" aria-hidden="true">
                &lt;
              </span>
              <GameTile color="black" value={10} revealed={false} size="sm" forcedLocale={activeLocale} />
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground leading-relaxed max-w-[65ch] mx-auto">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-jade shrink-0 mt-0.5" />
                <span>
                  {activeLocale === 'en' && (
                    <>
                      <strong className="text-foreground">Black Left of White on Ties</strong>:
                      Black 2 and White 2 share the same number, so Black always sits to the left of
                      White.
                    </>
                  )}
                  {activeLocale === 'zh' && (
                    <>
                      <strong className="text-foreground">同数字黑左白右</strong>：上例中黑 2 与白 2
                      数字相同，黑牌必须排在白牌左侧。
                    </>
                  )}
                  {activeLocale === 'ko' && (
                    <>
                      <strong className="text-foreground">같은 숫자일 때 검은색이 흰색 왼쪽</strong>:
                      위 예시처럼 검은색 2와 흰색 2는 숫자가 같으므로 검은색이 반드시 흰색 왼쪽에 놓입니다.
                    </>
                  )}
                  {activeLocale === 'ja' && (
                    <>
                      <strong className="text-foreground">同じ数字は黒が左・白が右</strong>：
                      上の例のように黒2と白2は同じ数字のため、必ず黒が白の左側に並びます。
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                <span>
                  {activeLocale === 'en' && (
                    <>
                      <strong className="text-foreground">Golden Wildcards (-) Fit Any Gap</strong>:
                      Both the Black and White wildcards can sit on the far left, between any two
                      tiles, or on the far right to break ascending order.
                    </>
                  )}
                  {activeLocale === 'zh' && (
                    <>
                      <strong className="text-foreground">金色百搭牌（-）自由插槽</strong>：黑白各
                      1 张百搭牌可放在最左、任意两张牌之间或最右侧，打破正常数字排序。
                    </>
                  )}
                  {activeLocale === 'ko' && (
                    <>
                      <strong className="text-foreground">조커(-)는 어느 틈에나 자유 배치</strong>:
                      검은색·흰색 조커 각 1개는 맨 왼쪽, 타일 사이, 맨 오른쪽 어디든 끼워 넣어
                      오름차순 규칙을 깰 수 있습니다.
                    </>
                  )}
                  {activeLocale === 'ja' && (
                    <>
                      <strong className="text-foreground">ジョーカー(-)は好きな隙間へ配置可能</strong>：
                      黒・白各1枚のジョーカーは左端・カードの間・右端のどこにでも差し込み、通常の昇順を崩せます。
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-foreground/70 shrink-0 mt-0.5" />
                <span>
                  {activeLocale === 'en' && (
                    <>
                      <strong className="text-foreground">Bottom Orientation Bar</strong>: Every
                      tile carries a bottom bar so 6 and 9 are never confused.
                    </>
                  )}
                  {activeLocale === 'zh' && (
                    <>
                      <strong className="text-foreground">底部方向横条防混淆</strong>：每张数字牌底部的横线标明正向方向，帮助快速区分
                      6 与 9。
                    </>
                  )}
                  {activeLocale === 'ko' && (
                    <>
                      <strong className="text-foreground">하단 방향 기준선으로 6·9 구분</strong>:
                      모든 타일 아래쪽에 기준선이 표시되어 6과 9를 혼동할 염려가 없습니다.
                    </>
                  )}
                  {activeLocale === 'ja' && (
                    <>
                      <strong className="text-foreground">下部バーで6と9を誤認防止</strong>：
                      すべての数字カード下部に基準ラインが入り、6と9を瞬時に見分けられます。
                    </>
                  )}
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* 5-Step HowTo Gameplay Flow */}
        <section aria-labelledby="steps-heading" className="space-y-4">
          <h2
            id="steps-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            {ui.stepsHeading}
          </h2>
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={step.id}
                id={step.id}
                className="salon-panel rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 scroll-mt-20"
              >
                <span className="w-8 h-8 rounded-xl bg-jade-soft text-jade font-display font-bold text-sm flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                  {index + 1}
                </span>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Edge-Case Rulings */}
        <section aria-labelledby="edge-cases-heading" className="space-y-4">
          <h2
            id="edge-cases-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <ShieldAlert className="w-5 h-5 text-brass shrink-0" />
            <span>{ui.edgeCasesHeading}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {edgeCases.map((item) => (
              <div key={item.title} className="salon-panel rounded-2xl p-4 sm:p-5 space-y-1.5">
                <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2
            id="faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 text-jade shrink-0" />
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

      <Footer compact forcedLocale={activeLocale} currentGuideRoute="/rules" />
    </div>
  );
}
