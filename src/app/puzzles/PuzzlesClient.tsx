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
  Puzzle,
  Scale,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { GameTile } from '@/components/GameTile';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import Footer from '@/components/Footer';
import {
  PUZZLES_FAQ_ITEMS_EN,
  PUZZLES_FAQ_ITEMS_JA,
  PUZZLES_FAQ_ITEMS_KO,
  PUZZLES_FAQ_ITEMS_ZH,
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

interface PuzzlesClientProps {
  forcedLocale?: Locale;
}

const PUZZLES_ROUTE_MAP = buildLocaleRouteMap('/puzzles');

interface PuzzleTileSpec {
  color: 'black' | 'white';
  value: number;
  hidden?: boolean;
  highlight?: boolean;
}

interface LocalizedPuzzleCopy {
  difficulty: string;
  title: string;
  clue: string;
  question: string;
  answer: string;
  proof: string;
}

interface DeductionPuzzle {
  id: string;
  rack: PuzzleTileSpec[];
  copy: Record<Locale, LocalizedPuzzleCopy>;
}

const PUZZLES: DeductionPuzzle[] = [
  {
    id: 'puzzle-1',
    rack: [
      { color: 'black', value: 3 },
      { color: 'black', value: -1, hidden: true, highlight: true },
      { color: 'white', value: 4 },
      { color: 'white', value: 8 },
    ],
    copy: {
      en: {
        difficulty: 'Beginner · Half-Step Tiebreaker',
        title: 'Puzzle 1: The Vanishing Black 4',
        clue: 'Known fact: You already hold Black 4 in your own hidden hand.',
        question: 'What is the highlighted hidden Black tile in Slot #2?',
        answer: '100% Black Wildcard (-)',
        proof:
          'Any standard Black tile to the right of Black 3 must be ≥ 4. Any standard Black tile to the left of White 4 must be ≤ 4 (because Black sits left of White on equal numbers). Therefore Black 4 is the ONLY legal standard number in that bracket. Since you already hold Black 4 in your hand, zero standard numbers fit — proving Slot #2 is guaranteed to be the Black Wildcard (-).',
      },
      zh: {
        difficulty: '入门 · 同号黑左白右半格压缩',
        title: '谜题 1：消失的黑 4',
        clue: '已知条件：你自己的手牌里已经握着「黑 4」。',
        question: '对手第 2 格高亮的黑色暗牌究竟是什么？',
        answer: '100% 是黑色百搭牌（-）',
        proof:
          '排在黑 3 右侧的普通黑牌必须 ≥ 4；排在白 4 左侧的普通黑牌必须 ≤ 4（因同数字黑在白左）。所以这个缝隙里唯一合法的普通黑牌就是「黑 4」。但黑 4 已经在你自己手里，合法普通数归零——因此第 2 格 100% 是黑色百搭牌（-）！',
      },
      ko: {
        difficulty: '입문 · 동수 흑좌·백우 반 칸 압축',
        title: '문제 1: 사라진 검은색 4',
        clue: '알려진 사실: 당신 자신의 비공개 손패에 이미 「검은색 4」가 들어 있습니다.',
        question: '강조 표시된 2번 자리의 검은색 비공개 타일은 무엇인가요?',
        answer: '100% 검은색 조커(-)',
        proof:
          '검은색 3 오른쪽에 놓인 일반 검은색 타일은 4 이상이어야 합니다. 동시에 흰색 4 왼쪽의 일반 검은색 타일은 같은 숫자일 때 검은색이 흰색 왼쪽이라는 규칙에 따라 4 이하여야 합니다. 따라서 이 구간에 들어갈 수 있는 유일한 일반 숫자는 「검은색 4」뿐입니다. 그런데 검은색 4는 이미 내 손패에 있으므로 가능한 일반 숫자가 0개가 되며, 2번 자리는 100% 검은색 조커(-)로 확정됩니다.',
      },
      ja: {
        difficulty: '初級 · 同数字「黒左・白右」の半ステップ絞り込み',
        title: '問題1：消えた黒4',
        clue: '既知の条件：自分の手札の中にすでに「黒4」を持っています。',
        question: '強調表示された2番目の黒の伏せカードは何でしょうか？',
        answer: '100% 黒ジョーカー(-)',
        proof:
          '黒3の右にある通常黒カードは4以上、白4の左にある通常黒カードは同数字「黒左・白右」のルールにより4以下でなければなりません。つまりこの隙間に入り得る通常黒カードは「黒4」ただ1枚だけです。その黒4をすでに自分が持っているため通常候補は0個となり、2番目は100%黒ジョーカー(-)と確定します。',
      },
    },
  },
  {
    id: 'puzzle-2',
    rack: [
      { color: 'black', value: 5 },
      { color: 'white', value: 5 },
      { color: 'black', value: -1, hidden: true, highlight: true },
      { color: 'black', value: 6 },
    ],
    copy: {
      en: {
        difficulty: 'Intermediate · Zero-Candidate Bracket',
        title: 'Puzzle 2: The Impossible Gap Between White 5 and Black 6',
        clue: 'Known fact: You do not need to see any other tiles on the table.',
        question: 'What must the hidden Black tile in Slot #3 be?',
        answer: '100% Black Wildcard (-)',
        proof:
          'Because Black ranks strictly lower than White on ties, Black 5 must sit left of White 5 — meaning any standard Black tile to the right of White 5 must be ≥ 6. Meanwhile, sitting to the left of Black 6 requires a standard Black tile to be ≤ 5. No standard integer is both ≥ 6 and ≤ 5, so Slot #3 is mathematically forced to be the Black Wildcard (-).',
      },
      zh: {
        difficulty: '进阶 · 不可能区间锁百搭',
        title: '谜题 2：白 5 与黑 6 之间的不可能缝隙',
        clue: '已知条件：甚至不需要看自己手牌或场上其他任何牌。',
        question: '第 3 格这张黑色暗牌必然是什么牌？',
        answer: '100% 是黑色百搭牌（-）',
        proof:
          '由于同号黑左白右，黑 5 只能排在白 5 左侧，所以排在白 5 右侧的普通黑牌必须 ≥ 6；但它同时又位于黑 6 左侧，要求普通黑牌必须 ≤ 5。没有任何普通数字能同时满足这两个不等式，因此第 3 格必然是黑色百搭牌（-）。',
      },
      ko: {
        difficulty: '중급 · 불가능 구간 조커 확정',
        title: '문제 2: 흰색 5와 검은색 6 사이의 불가능한 틈',
        clue: '알려진 사실: 내 손패나 보드의 다른 어떤 타일도 볼 필요가 없습니다.',
        question: '3번 자리의 검은색 비공개 타일은 반드시 무엇이어야 할까요?',
        answer: '100% 검은색 조커(-)',
        proof:
          '같은 숫자에서 검은색은 항상 흰색보다 왼쪽에 놓이므로 검은색 5는 흰색 5 왼쪽에 위치합니다. 따라서 흰색 5 오른쪽의 일반 검은색 타일은 6 이상이어야 합니다. 한편 검은색 6 왼쪽에 있으려면 일반 검은색 타일은 5 이하여야 합니다. 6 이상이면서 동시에 5 이하인 일반 정수는 존재하지 않으므로, 3번 자리는 수학적으로 100% 검은색 조커(-)입니다.',
      },
      ja: {
        difficulty: '中級 · 矛盾区間でのジョーカー断定',
        title: '問題2：白5と黒6の間にある不可能な隙間',
        clue: '既知の条件：自分の手札や場の他のカードを一切見なくても解けます。',
        question: '3番目の黒の伏せカードは必ず何になるでしょうか？',
        answer: '100% 黒ジョーカー(-)',
        proof:
          '同数字では黒が白より左に並ぶため、黒5は白5の左に置かれます。したがって白5の右にある通常黒カードは6以上でなければなりません。一方で黒6の左にある以上、通常黒カードは5以下である必要があります。6以上かつ5以下の通常整数は存在しないため、3番目は論理的に100%黒ジョーカー(-)と確定します。',
      },
    },
  },
  {
    id: 'puzzle-3',
    rack: [
      { color: 'black', value: 7 },
      { color: 'white', value: 8, hidden: true, highlight: true },
      { color: 'white', value: 9 },
    ],
    copy: {
      en: {
        difficulty: 'Intermediate · Cross-Hand Elimination',
        title: 'Puzzle 3: Collapsing a 2-Number White Bracket',
        clue: 'Known facts: You hold White 7 in your hand, and both Wildcards (Black - and White -) are already revealed on the board.',
        question: 'What is the hidden White tile in Slot #2?',
        answer: '100% White 8',
        proof:
          'A standard White tile to the right of Black 7 can be ≥ 7 (since Black 7 < White 7), and sitting left of White 9 forces it to be ≤ 8. That leaves only two candidates: White 7 or White 8. Because you hold White 7 and both wildcards are already revealed, Slot #2 is 100% White 8.',
      },
      zh: {
        difficulty: '进阶 · 跨手牌排除锁定唯一数',
        title: '谜题 3：排除法锁定唯一白牌',
        clue: '已知条件：你手里握有「白 7」，且场上黑白两张百搭牌（-）均已公开。',
        question: '第 2 格这张白色暗牌可以 100% 锁定为哪张牌？',
        answer: '100% 锁定为白 8',
        proof:
          '排在黑 7 右侧的普通白牌可以是 ≥ 7（同号黑左白右，白 7 允许在黑 7 右侧），且位于白 9 左侧必须 ≤ 8，因此候选仅剩「白 7」与「白 8」。由于白 7 在你手里且两张百搭牌都已公开，第 2 格 100% 是白 8。',
      },
      ko: {
        difficulty: '중급 · 교차 소거법 단일 해 확정',
        title: '문제 3: 흰색 후보 2개에서 유일해 압축하기',
        clue: '알려진 사실: 당신 손패에 「흰색 7」이 있고, 검은색·흰색 조커(-) 2개는 이미 모두 보드에 공개되어 있습니다.',
        question: '2번 자리의 흰색 비공개 타일은 무엇으로 확정될까요?',
        answer: '100% 흰색 8',
        proof:
          '검은색 7 오른쪽에 놓이는 일반 흰색 타일은 동수 흑좌·백우 규칙에 따라 7 이상이 가능하며(검은색 7 < 흰색 7), 흰색 9 왼쪽이므로 8 이하여야 합니다. 따라서 후보는 「흰색 7」과 「흰색 8」 단 두 개뿐입니다. 흰색 7은 내 손패에 있고 두 조커도 모두 공개되었으므로 2번 자리는 100% 흰색 8입니다.',
      },
      ja: {
        difficulty: '中級 · 手札と場の既出消去による一意確定',
        title: '問題3：白の2候補から唯一の答えを絞り込む',
        clue: '既知の条件：自分の手札に「白7」があり、黒・白のジョーカー(-)2枚はすでに場の全員に見えています。',
        question: '2番目の白の伏せカードは何と100%断定できますか？',
        answer: '100% 白8',
        proof:
          '黒7の右に置かれる通常白カードは同数字「黒左・白右」により7以上が可能で（黒7＜白7）、白9の左にあるため8以下でなければなりません。ゆえに通常候補は「白7」と「白8」の2枚のみです。白7は自分の手札にあり、両ジョーカーも公開済みなので、2番目は100%白8と確定します。',
      },
    },
  },
  {
    id: 'puzzle-4',
    rack: [
      { color: 'white', value: 2 },
      { color: 'white', value: 3, hidden: true, highlight: true },
      { color: 'white', value: 5 },
    ],
    copy: {
      en: {
        difficulty: 'Strategy · Expected Value (EV)',
        title: 'Puzzle 4: Chain a 50/50 Guess or Pass?',
        clue: 'Situation: You already hit 1 guess this turn. The White Wildcard (-) is already revealed, leaving White 3 and White 4 as a pure 50/50 coin flip. Your own leftmost remaining hidden tile is central pivot Black 6.',
        question: 'Should you chain a guess on Slot #2 or pass to end your turn?',
        answer: 'Pass immediately — protect your leftmost hidden Black 6',
        proof:
          'In Da Vinci Code Online, missing a chained follow-up guess after an earlier hit forces you to reveal your leftmost remaining hidden tile. Middle numbers (4, 5, 6, 7) are high-leverage anchors: exposing Black 6 splits your remaining hand for every rival at the table. Risking a central pivot on a 50% coin flip has negative expected value — pass safely and lock in your lead; only chase 50/50 chains when your leftmost hidden tile is a low-risk edge (0 or 1).',
      },
      zh: {
        difficulty: '策略 · 连猜与收手期望决策',
        title: '谜题 4：五五开机会，该追击连猜还是立刻收手？',
        clue: '局势：你本轮已经猜中 1 张牌。白色百搭牌（-）已公开，因此白 3 与白 4 是纯 50% 对 50% 猜测；而你自己最左侧的剩余暗牌正是中间枢纽牌「黑 6」。',
        question: '此时应该继续连猜第 2 格，还是立刻点击「收手结束回合」？',
        answer: '立刻收手——保护最左侧剩余暗牌「黑 6」',
        proof:
          '在在线版规则中，猜中第一手后继续连猜若失手，会强制公开你自己最左侧的剩余暗牌。4、5、6、7 是高价值中间枢纽：一旦暴露「黑 6」，你的整排暗牌区间会被立刻腰斩。为了一次五五开连猜冒暴露黑 6 的风险期望为负，果断收手锁定胜果才是最优解；只有当你最左侧暗牌是 0、1 这类低风险边缘牌时，才值得适度博高风险连猜。',
      },
      ko: {
        difficulty: '전략 · 연속 추리 vs 차례 넘기기 기대값',
        title: '문제 4: 50:50 찬스, 연속 추리할까 차례를 넘길까?',
        clue: '상황: 이번 턴에 이미 1장을 맞혔습니다. 흰색 조커(-)는 공개되어 있어 흰색 3과 흰색 4의 순수 50:50 상황이며, 내 남은 비공개 타일 중 가장 왼쪽 타일은 중앙 핵심 숫자 「검은색 6」입니다.',
        question: '2번 자리에 연속 추리를 시도할까요, 아니면 즉시 차례 넘기기를 선택할까요?',
        answer: '즉시 차례 넘기기 — 가장 왼쪽 비공개 타일 「검은색 6」 보호',
        proof:
          '다빈치 코드 온라인 규칙상 첫 추리 적중 후 이어진 연속 추리에 실패하면 내 남은 비공개 타일 중 가장 왼쪽 타일이 강제 공개됩니다. 4·5·6·7은 손패 전체를 반으로 가르는 중앙 핵심 숫자이므로, 검은색 6이 열리면 테이블 모든 상대에게 치명적인 단서를 넘겨주게 됩니다. 50% 확률 도박에 중앙 핵심 타일을 거는 것은 기대값이 마이너스이므로 즉시 차례 넘기기로 우세를 굳히는 것이 최선입니다. 50:50 연속 추리는 맨 왼쪽 비공개 타일이 0이나 1처럼 노출 부담이 적은 끝단일 때만 고려하세요.',
      },
      ja: {
        difficulty: '戦略 · 連続アタック vs ステイの期待値判断',
        title: '問題4：五分五分の二択、連続アタックすべきかステイすべきか？',
        clue: '状況：このターンすでに1枚アタック成功済み。白ジョーカー(-)は公開済みのため白3・白4の完全な50/50ですが、自分の残っている伏せカードのうち最も左のカードは中央アンカー「黒6」です。',
        question: '2番目へ連続アタックすべきですか、それとも即座にステイ（パス）すべきですか？',
        answer: '即座にステイ（パス） — 左端の伏せカード「黒6」を守る',
        proof:
          'オンライン版のルールでは、1手名的中後の連続アタックに失敗すると自分の残っている伏せカードのうち最も左のカードが強制公開されます。4・5・6・7は手札全体を真っ二つに割る高価値の中央アンカーであり、黒6が晒されると卓上の全ライバルに大きな手がかりを与えてしまいます。50%の運試しに黒6を賭ける期待値はマイナスのため、即座にステイしてリードを確定させるのが最善手です。二択の連続アタックは左端が0や1など低リスクの端カードの時にだけ検討しましょう。',
      },
    },
  },
  {
    id: 'puzzle-5',
    rack: [
      { color: 'black', value: 1 },
      { color: 'black', value: 3, hidden: true, highlight: true },
      { color: 'black', value: 4 },
    ],
    copy: {
      en: {
        difficulty: 'Advanced · Negative Deduction',
        title: 'Puzzle 5: Reading an Opponent’s Missed Guess',
        clue: 'Situation: 2-player duel with 2 tiles left in the Black draw pile and both Wildcards (-) already revealed. Neither Black 2 nor Black 3 is in your hand. One turn ago, your opponent guessed YOUR hidden Black tile as Black 2 — and missed.',
        question: 'Between Black 2 and Black 3, which tile should you call on Slot #2?',
        answer: 'Call Black 3 (Black 2 is in the draw pile)',
        proof:
          'Between Black 1 and Black 4, the only standard Black candidates are Black 2 and Black 3. Players almost never guess a same-color number they already hold in their own rack: if your opponent held Black 2, they would know you could not have Black 2 and would never waste a guess calling it. Therefore your opponent does not hold Black 2 (it remains in the draw pile), leaving Black 3 as the overwhelmingly favored call.',
      },
      zh: {
        difficulty: '高阶 · 从对手猜错记录反向读牌',
        title: '谜题 5：利用对手猜错记录反推最优选',
        clue: '局势：2 人对局，黑牌堆还余 2 张，两张百搭牌（-）均已公开。你手里既没有黑 2 也没有黑 3。上一回合，对手猜你的某张黑色暗牌是「黑 2」却猜错了。',
        question: '在黑 2 和黑 3 之间，你应该优先指认对手第 2 格是什么？',
        answer: '果断指认「黑 3」（黑 2 在牌堆里）',
        proof:
          '夹在黑 1 与黑 4 之间的普通黑牌只能是黑 2 或黑 3。理性玩家绝不会去猜自己手里已经握着的同色数字——对手上回合敢猜你手里有「黑 2」，几乎直接排除了对手自己持有黑 2 的可能（黑 2 留在剩余牌堆中），因此对手第 2 格极大概率就是「黑 3」。',
      },
      ko: {
        difficulty: '고급 · 상대 오답 기록을 이용한 역추론',
        title: '문제 5: 상대의 실패한 추리에서 정답 읽기',
        clue: '상황: 2인전이며 검은색 더미에 2장이 남아 있고 양쪽 조커(-)는 모두 공개되었습니다. 내 손패에는 검은색 2도 검은색 3도 없습니다. 바로 직전 턴에 상대가 내 검은색 비공개 타일을 「검은색 2」로 불렀다가 틀렸습니다.',
        question: '검은색 2와 검은색 3 중 2번 자리에 무엇을 먼저 지목해야 할까요?',
        answer: '「검은색 3」 지목 (검은색 2는 더미에 남아 있음)',
        proof:
          '검은색 1과 검은색 4 사이에 들어갈 수 있는 일반 검은색 후보는 검은색 2와 검은색 3뿐입니다. 합리적인 플레이어는 이미 자신이 들고 있는 같은 색 숫자를 상대에게 부르지 않습니다. 상대가 검은색 2를 들고 있었다면 내가 검은색 2를 가질 수 없다는 사실을 알기 때문에 절대 헛된 추리를 하지 않았을 것입니다. 따라서 검은색 2는 상대 패가 아닌 남은 더미에 있을 가능성이 압도적으로 높으며, 2번 자리는 「검은색 3」을 노리는 것이 정석입니다.',
      },
      ja: {
        difficulty: '上級 · 相手の外れアタックからの逆推論',
        title: '問題5：相手が外した宣言から本命を読む',
        clue: '状況：2人戦で黒の山札は残り2枚、両ジョーカー(-)は公開済み。自分の手札に黒2も黒3もありません。直前のターン、相手はこちらの黒の伏せカードに「黒2」とアタックして外しました。',
        question: '黒2と黒3のうち、相手の2番目にはどちらを優先してアタックすべきですか？',
        answer: '「黒3」を宣言する（黒2は山札に残っている）',
        proof:
          '黒1と黒4の間に入る通常黒カードは黒2か黒3のみです。合理的なプレイヤーは、自分がすでに手札に持っている同色数字を相手に向けて宣言しません。もし相手が黒2を持っていたなら、こちらが黒2を持つはずがないと知っているため無駄なアタックはしないはずです。したがって相手は黒2を持っておらず（黒2は残りの山札内）、2番目は「黒3」である確率が圧倒的に高くなります。',
      },
    },
  },
];

export default function PuzzlesClient({ forcedLocale }: PuzzlesClientProps) {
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
  const compareHref = getLocalizedGuidePath('/coda-vs-algo', activeLocale);

  const faqs = pickLocale(activeLocale, {
    en: PUZZLES_FAQ_ITEMS_EN,
    zh: PUZZLES_FAQ_ITEMS_ZH,
    ko: PUZZLES_FAQ_ITEMS_KO,
    ja: PUZZLES_FAQ_ITEMS_JA,
  });

  const ui = pickLocale(activeLocale, {
    en: {
      backAria: 'Back to Lobby',
      backLabel: 'Lobby',
      headerTitle: 'Da Vinci Code Puzzles',
      navRules: 'Rules',
      navStrategy: 'Strategy',
      breadcrumbAria: 'Breadcrumb',
      breadcrumbHome: 'Lobby',
      breadcrumbStrategy: 'Strategy',
      breadcrumbCurrent: 'Deduction Puzzles',
      updatedLabel: 'Updated Dec 26, 2026 · 5 Worked Logic Scenarios',
      h1: '5 Da Vinci Code (Coda) Deduction Puzzles & Logic Proofs',
      ctaPlay: 'Apply These Skills Live',
      ctaStrategy: 'Read Full Strategy Guide',
      ctaCompare: 'Coda vs Algo',
      listHeading: 'Worked Deduction Scenarios',
      revealSummary: 'Reveal Answer & Step-by-Step Proof',
      answerPrefix: 'Answer: ',
      faqHeading: 'Deduction Puzzle FAQ',
    },
    zh: {
      backAria: '返回首页',
      backLabel: forcedLocale === 'zh' ? '中文首页' : '返回大厅',
      headerTitle: '达芬奇密码推理题库',
      navRules: '规则',
      navStrategy: '攻略',
      breadcrumbAria: '面包屑导航',
      breadcrumbHome: '中文首页',
      breadcrumbStrategy: '进阶策略',
      breadcrumbCurrent: '推理谜题练习',
      updatedLabel: '更新于 2026 年 12 月 26 日 · 5 道实战推演例题',
      h1: '《达芬奇密码》5 道实战推理练习题与严谨逻辑证明',
      ctaPlay: '去实战房间检验水平',
      ctaStrategy: '查看完整策略攻略',
      ctaCompare: '版本对比',
      listHeading: '5 道实战牌面推演',
      revealSummary: '展开答案与逻辑证明',
      answerPrefix: '答案：',
      faqHeading: '推理练习常见问答',
    },
    ko: {
      backAria: '한국어 홈으로 돌아가기',
      backLabel: '한국어 홈',
      headerTitle: '다빈치 코드 추리 문제',
      navRules: '규칙',
      navStrategy: '전략',
      breadcrumbAria: '현재 위치',
      breadcrumbHome: '한국어 홈',
      breadcrumbStrategy: '필승 전략',
      breadcrumbCurrent: '추리 연습 문제',
      updatedLabel: '2026년 12월 26일 업데이트 · 실전 논리 시나리오 5선',
      h1: '다빈치 코드 (코다 / 알고) 실전 추리 연습 문제 5선 & 논리 증명',
      ctaPlay: '실전 방에서 실력 검증하기',
      ctaStrategy: '필승 전략 가이드 보기',
      ctaCompare: 'Coda · Algo 비교',
      listHeading: '실전 타일 추리 문제 5선',
      revealSummary: '정답 및 단계별 논리 증명 펼치기',
      answerPrefix: '정답: ',
      faqHeading: '추리 연습 자주 묻는 질문 (FAQ)',
    },
    ja: {
      backAria: '日本語トップへ戻る',
      backLabel: '日本語トップ',
      headerTitle: 'アルゴ推理パズル',
      navRules: 'ルール',
      navStrategy: '戦略',
      breadcrumbAria: 'パンくずリスト',
      breadcrumbHome: '日本語トップ',
      breadcrumbStrategy: '必勝戦略',
      breadcrumbCurrent: '推理パズル練習',
      updatedLabel: '2026年12月26日更新 · 実戦詰みシナリオ5問',
      h1: 'アルゴ（Algo / ダ・ヴィンチ・コード）実戦推理パズル5問＆論理証明',
      ctaPlay: 'オンライン対戦で腕試しする',
      ctaStrategy: '必勝戦略ガイドを読む',
      ctaCompare: 'Coda・Algo比較',
      listHeading: '5問の実戦カード推理シナリオ',
      revealSummary: '解答とステップ別論理証明を開く',
      answerPrefix: '解答：',
      faqHeading: '推理パズルのよくある質問（FAQ）',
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
            <LanguageToggleButton compact forcedLocale={activeLocale} routeMap={PUZZLES_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Breadcrumb */}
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
              <Link href={strategyHref} className="hover:text-foreground transition-colors">
                {ui.breadcrumbStrategy}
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
          <p id="puzzles-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {activeLocale === 'en' && (
              <>
                Test your real-match reading speed across 5 realistic{' '}
                <strong className="text-foreground">Da Vinci Code (Coda / Algo)</strong> tile
                racks — covering half-step Black/White tiebreakers, guaranteed Wildcard (-) proofs,
                cross-hand elimination, pass-vs-chain expected value, and negative deduction. Expand
                any card to check the exact step-by-step proof.
              </>
            )}
            {activeLocale === 'zh' && (
              <>
                通过 5 道贴近真实对局的《达芬奇密码》（Coda / Algo）推理谜题，系统训练半格边界压缩、必中百搭牌识破、跨手牌排除、连猜与收手期望以及负信息反推。点击每道题下方的答案栏即可展开完整逻辑证明。
              </>
            )}
            {activeLocale === 'ko' && (
              <>
                실제 대국 상황을 재현한 5가지{' '}
                <strong className="text-foreground">다빈치 코드 (코다 / 알고)</strong> 추리 문제로
                실전 판독 속도를 점검해 보세요. 동수 흑좌·백우 반 칸 압축, 확정 조커(-) 증명, 교차
                소거법, 연속 추리 vs 차례 넘기기 기대값, 상대 오답 역추론을 모두 다루며 각 카드
                하단을 펼치면 단계별 논리 증명을 확인할 수 있습니다.
              </>
            )}
            {activeLocale === 'ja' && (
              <>
                実戦さながらの5つの{' '}
                <strong className="text-foreground">アルゴ（Algo / ダ・ヴィンチ・コード）</strong>{' '}
                盤面パズルで推理スピードを鍛えましょう。同数字「黒左・白右」の半ステップ絞り込み、確定ジョーカー(-)証明、手札と場の消去法、連続アタックvsステイの期待値、外れ宣言の逆推論を網羅。各問題の解答欄を開けば厳密な論理証明を確認できます。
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
              href={getLocalizedGuidePath('/daily', activeLocale)}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-brass/50 bg-brass-soft/40 hover:bg-brass-soft/75 text-foreground font-semibold text-sm transition-colors"
            >
              <Puzzle className="w-4 h-4 text-brass" />
              <span>
                {pickLocale(activeLocale, {
                  en: 'Try Today’s Daily Puzzle',
                  zh: '挑战今日每日一题',
                  ko: '오늘의 데일리 퍼즐 도전',
                  ja: '今日のデイリーパズルへ',
                })}
              </span>
            </Link>
            <Link
              href={strategyHref}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{ui.ctaStrategy}</span>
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

        {/* 5 Worked Visual Deduction Puzzles */}
        <section aria-labelledby="puzzles-list-heading" className="space-y-5">
          <h2
            id="puzzles-list-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <Puzzle className="w-5 h-5 text-jade shrink-0" />
            <span>{ui.listHeading}</span>
          </h2>

          <div className="space-y-5">
            {PUZZLES.map((puzzle, index) => {
              const copy = pickLocale(activeLocale, puzzle.copy);
              return (
                <article
                  key={puzzle.id}
                  id={puzzle.id}
                  className="salon-panel rounded-2xl overflow-hidden scroll-mt-20"
                >
                  <div className="p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base sm:text-lg font-bold text-foreground">
                        {copy.title}
                      </h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-jade-soft text-jade">
                        {copy.difficulty}
                      </span>
                    </div>

                    {/* Visual Tile Rack */}
                    <div className="baize-felt rounded-xl px-3 py-4 sm:px-5 sm:py-5">
                      <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-3.5">
                        {puzzle.rack.map((tile, slotIdx) => (
                          <div key={`${puzzle.id}-${slotIdx}`} className="flex items-end gap-2 sm:gap-3.5">
                            <GameTile
                              color={tile.color}
                              value={tile.value}
                              isOwn={!tile.hidden}
                              revealed={!tile.hidden}
                              isTargeted={Boolean(tile.highlight)}
                              slotNumber={slotIdx + 1}
                              size="sm"
                              forcedLocale={activeLocale}
                            />
                            {slotIdx < puzzle.rack.length - 1 && (
                              <span
                                className="font-display font-bold text-muted-foreground pb-7"
                                aria-hidden="true"
                              >
                                &lt;
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-sm">
                      <p className="text-muted-foreground leading-relaxed">{copy.clue}</p>
                      <p className="font-semibold text-foreground">{copy.question}</p>
                    </div>

                    {/* Expandable Proof (first 2 open by default for fast reading & snippet visibility) */}
                    <details
                      open={index < 2}
                      className="group rounded-xl border border-border/75 bg-surface-subtle/45 px-4 py-3"
                    >
                      <summary className="cursor-pointer list-none font-bold text-sm text-jade flex items-center justify-between gap-2 select-none">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{ui.revealSummary}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-display text-base leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                        >
                          +
                        </span>
                      </summary>
                      <div className="mt-3 pt-2.5 border-t border-border/60 space-y-1.5 text-sm">
                        <p className="font-display font-bold text-foreground">
                          {ui.answerPrefix}
                          <span className="text-brass">{copy.answer}</span>
                        </p>
                        <p className="text-muted-foreground leading-relaxed max-w-[65ch]">
                          {copy.proof}
                        </p>
                      </div>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Puzzles FAQ */}
        <section aria-labelledby="puzzles-faq-heading" className="space-y-4">
          <h2
            id="puzzles-faq-heading"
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

      <Footer compact forcedLocale={activeLocale} currentGuideRoute="/puzzles" />
    </div>
  );
}
