import type { Metadata, MetadataRoute } from 'next';

export const SITE_NAME = 'Da Vinci Code Online';
export const SITE_BILINGUAL_NAME = 'Da Vinci Code Online · 达芬奇密码';
export const SITE_SHORT_NAME = 'Da Vinci Code';
export const SITE_CONTACT_EMAIL = 'brandonng0824@gmail.com';
export const SITE_OPERATOR_NAME = 'Brandon Ng';
export const SITE_PUBLISHED_DATE = '2026-12-24T00:00:00.000Z';
export const SITE_LAST_MODIFIED = '2026-12-28T09:00:00.000Z';
export const SITE_UPDATED_ISO_DATE = '2026-12-28';

export const SITE_DEFAULT_DESCRIPTION =
  'Play the Da Vinci Code game online free (Coda / Algo) — a 2–4 player black & white number deduction board game with 26 tiles, wildcards (-), and no download.';

export const SITE_ZH_DESCRIPTION =
  '免费在线玩《达芬奇密码》（Da Vinci Code / Coda / Algo）2–4 人黑白数字推理桌游：完整 26 张双百搭牌、私密整牌、图解规则与攻略。';

export const SITE_KO_DESCRIPTION =
  '다빈치코드 온라인(다빈치 코드 / Coda / Algo) 무료 보드게임 — 앱 설치 없이 2~4인 실시간 흑백 숫자 추리, 26타일·쌍조커(-), 공식 규칙과 공략 제공.';

export const SITE_JA_DESCRIPTION =
  'アルゴ（Algo / ダ・ヴィンチ・コード）無料オンライン対戦 — 2〜4人リアルタイム白黒数字推理ボードゲーム。ジョーカー(-)含む全26枚、非公開初期配置とルール・戦略ガイド。';

export type SeoLocale = 'en' | 'zh' | 'ko' | 'ja';

export const SITE_NAME_BY_LOCALE: Record<SeoLocale, string> = {
  en: SITE_NAME,
  zh: '达芬奇密码 · Da Vinci Code Online',
  ko: '다빈치코드 온라인 · Da Vinci Code Online',
  ja: 'アルゴ オンライン · Da Vinci Code Online',
};

const OG_LOCALE_BY_SEO_LOCALE: Record<SeoLocale, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  ko: 'ko_KR',
  ja: 'ja_JP',
};

export const SITE_KEYWORDS = [
  'Da Vinci Code game online',
  'Da Vinci Code board game',
  'Da Vinci Code single player',
  'Da Vinci Code vs AI',
  'Da Vinci Code online',
  'play Da Vinci Code online free',
  'Davinci Code game',
  'Coda board game online',
  'Alga Coda online',
  'Algo deduction game',
  'black and white number tile game',
  'multiplayer deduction board game',
  'online logic puzzle game',
  'Da Vinci Code rules',
  'Da Vinci Code strategy',
  'Da Vinci Code puzzles',
  'Da Vinci Code vs Coda',
  '达芬奇密码',
  '达芬奇密码在线玩',
  '达芬奇密码桌游',
  '达芬奇密码规则',
  '达芬奇密码技巧',
  '达芬奇密码网页版',
  '达芬奇密码单机',
  '达芬奇密码人机对战',
  '다빈치코드 온라인',
  '다빈치코드 혼자하기',
  '다빈치코드 AI',
  '다빈치코드',
  '다빈치코드 보드게임',
  '다빈치코드 게임',
  '다빈치코드 규칙',
  '다빈치코드 공략',
  '다빈치 코드',
  '다빈치 코드 온라인',
  '다빈치 코드 보드게임',
  '다빈치 코드 웹게임',
  '다빈치 코드 규칙',
  '다빈치 코드 공략',
  '다빈치 코드 조커',
  'アルゴ',
  'アルゴ ボードゲーム',
  'アルゴ オンライン',
  'アルゴ 一人 プレイ',
  'アルゴ CPU',
  'アルゴ 無料',
  'アルゴ ルール',
  'ダ・ヴィンチ・コード ボードゲーム',
  'ダヴィンチコード オンライン',
];

const FALLBACK_SITE_URL = 'https://davinci.brandonng.cc';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    FALLBACK_SITE_URL;

  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export function getAbsoluteUrl(pathname = '/'): string {
  const base = getSiteUrl();
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return normalized === '/' ? `${base}/` : `${base}${normalized.replace(/\/+$/, '')}`;
}

export function getCanonicalPath(pathname = '/'): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return normalized === '/' ? '/' : normalized.replace(/\/+$/, '');
}

export function buildImageObject(url: string, caption?: string) {
  return {
    '@type': 'ImageObject',
    url,
    width: 1200,
    height: 630,
    ...(caption ? { caption } : {}),
  };
}

function derivePrefixedPath(enPath: string, prefix: 'ko' | 'ja'): string {
  const clean = getCanonicalPath(enPath);
  return clean === '/' ? `/${prefix}` : `/${prefix}${clean}`;
}

export interface HreflangPaths {
  enPath: string;
  zhPath: string;
  koPath?: string;
  jaPath?: string;
}

export function buildHreflangAlternates(
  enPathOrPaths: string | HreflangPaths,
  zhPathOrOrigin?: string,
  originArg?: string
): Record<'en' | 'zh-Hans' | 'zh-CN' | 'ko' | 'ja' | 'x-default', string> {
  let enPath: string;
  let zhPath: string;
  let koPath: string;
  let jaPath: string;
  let origin: string | undefined;

  if (typeof enPathOrPaths === 'string') {
    enPath = enPathOrPaths;
    zhPath = zhPathOrOrigin ?? (enPath === '/' ? '/zh' : `/zh${getCanonicalPath(enPath)}`);
    koPath = derivePrefixedPath(enPath, 'ko');
    jaPath = derivePrefixedPath(enPath, 'ja');
    origin = originArg;
  } else {
    enPath = enPathOrPaths.enPath;
    zhPath = enPathOrPaths.zhPath;
    koPath = enPathOrPaths.koPath ?? derivePrefixedPath(enPath, 'ko');
    jaPath = enPathOrPaths.jaPath ?? derivePrefixedPath(enPath, 'ja');
    origin = zhPathOrOrigin;
  }

  const format = (p: string) => {
    const clean = getCanonicalPath(p);
    if (!origin) return clean;
    const base = origin.replace(/\/+$/, '');
    return clean === '/' ? `${base}/` : `${base}${clean}`;
  };

  return {
    en: format(enPath),
    'zh-Hans': format(zhPath),
    'zh-CN': format(zhPath),
    ko: format(koPath),
    ja: format(jaPath),
    'x-default': format(enPath),
  };
}

export interface PageMetadataOptions {
  title: Metadata['title'];
  description: string;
  path: string;
  enPath?: string;
  zhPath?: string;
  koPath?: string;
  jaPath?: string;
  locale?: SeoLocale;
  ogType?: 'website' | 'article';
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  twitterTitle?: string;
  twitterDescription?: string;
  keywords?: string[];
  articleSection?: string;
  articleTags?: string[];
  robots?: Metadata['robots'];
}

/**
 * Builds complete Next.js page metadata while preserving OpenGraph siteName/locale,
 * llms.txt alternate link, optional explicit OG/Twitter images, and page-specific Twitter tags
 * (avoiding Next.js 14 shallow-merge loss).
 */
export function buildPageMetadata(options: PageMetadataOptions): Metadata {
  const {
    title,
    description,
    path,
    enPath,
    zhPath,
    koPath,
    jaPath,
    locale = 'en',
    ogType = 'website',
    ogTitle,
    ogDescription,
    ogImage,
    twitterTitle,
    twitterDescription,
    keywords,
    articleSection,
    articleTags,
    robots,
  } = options;

  const resolvedTitleText =
    typeof title === 'string'
      ? title
      : title && typeof title === 'object' && 'absolute' in title && typeof title.absolute === 'string'
        ? title.absolute
        : title && typeof title === 'object' && 'default' in title && typeof title.default === 'string'
          ? title.default
          : SITE_NAME;

  const canonical = getCanonicalPath(path);
  const resolvedOgTitle = ogTitle || resolvedTitleText;
  const resolvedOgDesc = ogDescription || description;
  const resolvedTwitterTitle = twitterTitle || resolvedOgTitle;
  const resolvedTwitterDesc = twitterDescription || resolvedOgDesc;

  const languages: Record<string, string> | undefined =
    enPath && zhPath
      ? buildHreflangAlternates({ enPath, zhPath, koPath, jaPath })
      : undefined;

  const ogLocale = OG_LOCALE_BY_SEO_LOCALE[locale];
  const alternateLocale = Object.values(OG_LOCALE_BY_SEO_LOCALE).filter(
    (code) => code !== ogLocale
  );

  const explicitImages = ogImage
    ? [
        {
          url: ogImage.url,
          width: ogImage.width ?? 1200,
          height: ogImage.height ?? 630,
          alt: ogImage.alt,
          type: 'image/png',
        },
      ]
    : undefined;

  const resolvedSiteName = SITE_NAME_BY_LOCALE[locale];

  const openGraph: Metadata['openGraph'] =
    ogType === 'article'
      ? {
          type: 'article',
          locale: ogLocale,
          alternateLocale,
          siteName: resolvedSiteName,
          title: resolvedOgTitle,
          description: resolvedOgDesc,
          url: canonical,
          publishedTime: SITE_PUBLISHED_DATE,
          modifiedTime: SITE_LAST_MODIFIED,
          ...(articleSection ? { section: articleSection } : {}),
          ...(articleTags ? { tags: articleTags } : {}),
          ...(explicitImages ? { images: explicitImages } : {}),
        }
      : {
          type: 'website',
          locale: ogLocale,
          alternateLocale,
          siteName: resolvedSiteName,
          title: resolvedOgTitle,
          description: resolvedOgDesc,
          url: canonical,
          ...(explicitImages ? { images: explicitImages } : {}),
        };

  const defaultPublicRobots: Metadata['robots'] = {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  };

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical,
      ...(languages ? { languages } : {}),
      types: {
        'text/plain': [
          {
            url: '/llms.txt',
            title: 'LLMs.txt — AI Search & Answer Engine Reference',
          },
        ],
      },
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title: resolvedTwitterTitle,
      description: resolvedTwitterDesc,
      ...(explicitImages ? { images: explicitImages } : {}),
    },
    robots: robots ?? defaultPublicRobots,
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const CORE_FAQ_ITEMS_EN: FaqItem[] = [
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
      'If your guess is correct, that opponent’s tile is revealed and you may either keep guessing another hidden tile or pass to end your turn safely. If your first guess of the turn is wrong, your newly drawn tile is forcibly revealed and your turn ends; if you miss a chained follow-up guess (or when both draw decks are empty), your leftmost remaining hidden tile is revealed instead.',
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
  {
    question: 'Is Da Vinci Code the same game as Coda and Algo?',
    answer:
      'Yes. Originally published in Japan as Algo and released internationally as Coda (by Alga / Winning Moves) and The Da Vinci Code Game, all three share the same core black-and-white ascending tile deduction rules implemented here.',
  },
];

export const CORE_FAQ_ITEMS: FaqItem[] = [
  {
    question: '《达芬奇密码》在线版支持几人游玩？需要下载客户端吗？',
    answer:
      '支持 2 至 4 名玩家实时在线同桌对战，无需下载任何客户端或插件，打开手机或电脑浏览器注册登录后即可创建或加入房间。',
  },
  {
    question: '《达芬奇密码》一共有多少张牌？同数字黑白牌怎么排序？',
    answer:
      '全套共 26 张牌：黑色 0–11（12 张）、白色 0–11（12 张），以及黑色与白色百搭牌（-）各 1 张。普通手牌从左到右按数值从小到大严格升序排列；数字相同时，黑牌永远排在白牌左侧。',
  },
  {
    question: '百搭牌（- 牌）有什么作用？可以随时移动吗？',
    answer:
      '百搭牌（-）可以打破常规升序规则，在开局私密整牌或摸到百搭牌后，玩家可自由将其插入手牌的任意缝隙（最左、任意两张之间或最右）以混淆对手推理，对局中未公开的百搭牌也支持调整位置。',
  },
  {
    question: '猜对和猜错对手的暗牌分别会怎样？',
    answer:
      '猜对时对手该张暗牌会被公开，你可以选择继续追击猜其他暗牌，或主动收手结束回合；若本轮第一猜就猜错，你刚摸到的新牌会被强制公开并立刻结束回合；若猜中后继续连猜失手（或牌堆已耗尽时猜错），系统会强制公开你自己最左侧的剩余暗牌并结束回合。',
  },
  {
    question: '开局时“私密整理手牌”阶段是做什么的？',
    answer:
      '对局开始后，每位玩家先私密确认初始手牌（若摸到百搭牌可自由安放位置）。在该阶段其他玩家收不到你的手牌数据，因此无法通过你确认的快慢来推断你是否抽中了百搭牌。',
  },
  {
    question: '怎么判定最终胜利？牌堆摸完了怎么办？',
    answer:
      '当某位玩家的所有手牌均被公开（或主动认输）即宣告出局，场上最后一名仍保留暗牌的玩家获得胜利。若黑白牌堆均已耗尽，轮到行动时将跳过摸牌直接进入猜牌阶段。',
  },
  {
    question: '《达芬奇密码》和 Coda、Algo 是同一款桌游吗？',
    answer:
      '是的。本作最早在日本以 Algo 推出，在欧美地区以 Coda 或 The Da Vinci Code Game 发行，中文圈通称为《达芬奇密码》，核心规则完全一致。',
  },
];

export const CORE_FAQ_ITEMS_KO: FaqItem[] = [
  {
    question: '다빈치 코드 온라인은 몇 명이서 플레이할 수 있나요? 앱 설치가 필요한가요?',
    answer:
      '2~4명이 PC나 모바일 웹 브라우저에서 앱 설치 없이 바로 실시간 멀티플레이로 즐길 수 있습니다. 무료 회원가입·로그인 후 공개 방에 입장하거나 비밀번호 비공개 방을 만들 수 있습니다.',
  },
  {
    question: '타일은 총 몇 개이며, 같은 숫자의 검은색·흰색 타일은 어떻게 정렬되나요?',
    answer:
      '총 26개 타일로 구성됩니다: 검은색 0–11(12개), 흰색 0–11(12개), 검은색·흰색 조커(-) 각 1개. 일반 숫자 타일은 왼쪽에서 오른쪽으로 오름차순 정렬되며, 같은 숫자일 때는 항상 검은색이 흰색 왼쪽에 놓입니다.',
  },
  {
    question: '조커(-) 타일은 어떻게 사용하나요? 위치를 바꿀 수 있나요?',
    answer:
      '조커(-) 타일은 숫자 순서 규칙을 무시하고 내 타일 줄의 어느 틈(맨 왼쪽, 타일 사이, 맨 오른쪽)에나 끼워 넣어 상대를 속일 수 있습니다. 아직 공개되지 않은 조커는 게임 도중에도 언제든 위치를 변경할 수 있습니다.',
  },
  {
    question: '상대 타일 추리에 성공하거나 실패하면 어떻게 되나요?',
    answer:
      '추리에 성공하면 상대의 해당 타일이 공개되며, 계속 연속 추리하거나 안전하게 차례를 넘길 수 있습니다. 이번 턴 첫 추리에 실패하면 방금 가져온 새 타일이 강제 공개되고 턴이 종료됩니다. 연속 추리 중 실패하거나 더미가 모두 비었을 때 실패하면 내 남은 비공개 타일 중 가장 왼쪽 타일이 공개됩니다.',
  },
  {
    question: '게임 시작 시 "비공개 초기 배치" 단계는 왜 있나요?',
    answer:
      '매 판 시작 시 모든 플레이어가 초기 패를 비공개로 확인하고 조커 위치를 먼저 확정합니다. 이 단계에서는 다른 플레이어에게 손패 정보가 전송되지 않아, 확인 속도로 조커 보유 여부를 눈치챌 수 없습니다.',
  },
  {
    question: '승리 조건은 무엇이며, 타일 더미가 모두 떨어지면 어떻게 되나요?',
    answer:
      '자신의 타일이 모두 공개되거나 기권하면 탈락하며, 끝까지 비공개 타일을 1개 이상 지킨 마지막 생존자가 승리합니다. 검은색·흰색 더미가 모두 비면 가져오기 단계를 건너뛰고 바로 추리 단계로 진행합니다.',
  },
  {
    question: '다빈치 코드, 코다(Coda), 알고(Algo)는 같은 보드게임인가요?',
    answer:
      '네. 일본에서 원작 «알고(Algo)»로 탄생해 유럽·북미에서 «코다(Coda)»와 «다빈치 코드(Da Vinci Code)»로 출시된 동일한 흑백 오름차순 숫자 추리 게임입니다.',
  },
];

export const CORE_FAQ_ITEMS_JA: FaqItem[] = [
  {
    question: 'オンライン版アルゴ（ダ・ヴィンチ・コード）は何人で遊べますか？アプリは必要？',
    answer:
      '2〜4人でのリアルタイムオンライン対戦に対応しており、スマホやPCのブラウザからアプリ不要・無料でそのまま遊べます。アカウント登録・ログイン後すぐに公開ルーム参加やパスワード付きプライベートルーム作成が可能です。',
  },
  {
    question: 'カードは全部で何枚ですか？同じ数字の黒と白はどちらが左ですか？',
    answer:
      '全26枚です（黒0〜11の12枚、白0〜11の12枚、黒・白のジョーカー「-」各1枚）。通常カードは左から右へ昇順に並べ、同じ数字の場合は必ず「黒が左・白が右」の順になります。',
  },
  {
    question: 'ジョーカー（-）カードの効果は？配置は後から動かせますか？',
    answer:
      'ジョーカー（-）は昇順ルールを無視して手札の好きな隙間（左端・カード間・右端）に差し込み、相手を惑わせることができます。まだ公開されていないジョーカーであれば対戦中でも自由に位置を変更できます。',
  },
  {
    question: 'アタック（推理）に成功・失敗するとどうなりますか？',
    answer:
      '推理が的中すると相手のそのカードが公開され、続けて連続アタックするか、安全にステイ（ターン終了）するか選べます。そのターンの最初のアタックに失敗すると引いたばかりのカードが強制公開されてターン終了、連続アタック中の失敗や山札切れ後の失敗では自分の最も左の伏せカードが強制公開されます。',
  },
  {
    question: '開始時の「非公開初期配置」フェーズは何のためですか？',
    answer:
      '対局開始時、全員が自分の初期手札を確認しジョーカーがあれば配置を決める専用フェーズです。この間は他プレイヤーへ手札データが送られないため、確定の早さでジョーカーの有無を読まれる心配がありません。',
  },
  {
    question: '勝利条件と、山札がすべて尽きた場合のルールは？',
    answer:
      '自分のカードがすべて公開される（または降参する）と脱落し、最後まで伏せカードを1枚以上残したプレイヤーが勝者となります。黒白の山札がすべて尽きた後は、ドローをスキップして直接アタックに進みます。',
  },
  {
    question: 'アルゴ（Algo）、Coda、ダ・ヴィンチ・コードは同じゲームですか？',
    answer:
      'はい。日本で誕生した名作推理ゲーム『アルゴ（Algo）』が、欧米で『Coda』『Da Vinci Code』として展開された同一の黒白昇順推理ボードゲームです。',
  },
];

export const STRATEGY_FAQ_ITEMS_EN: FaqItem[] = [
  {
    question: 'Should you draw Black or White tiles first in Da Vinci Code?',
    answer:
      'Draw the color that gives you better information density. If you already hold several Black tiles, drawing more Black tiles narrows down the remaining Black numbers in opponents’ hands—making your deductions against their Black tiles dramatically sharper, even though it reveals your color mix.',
  },
  {
    question: 'When should you keep guessing versus pass your turn?',
    answer:
      'After a correct first guess, missing a chained follow-up guess reveals your leftmost remaining hidden tile. Pass immediately whenever that leftmost hidden tile is a central anchor (4–7) or a disguised Wildcard (-), and only chain a 50/50 guess when the target is mathematically forced or exposing your leftmost hidden tile (such as 0 or 1) leaks minimal bracket info.',
  },
  {
    question: 'Where is the best place to hide a Wildcard (-) tile?',
    answer:
      'Placing a Wildcard (-) at the far left or far right looks natural until neighbors are exposed, while inserting it inside a tight gap (for example between 4 and 6) forces opponents to waste guesses on a 5 you do not hold. Avoid moving a wildcard predictably right after every draw.',
  },
  {
    question: 'How do you spot an opponent’s Wildcard (-) tile?',
    answer:
      'Look for impossible numerical brackets—such as a hidden tile sitting between Black 5 and White 5, or between White 7 and Black 8—or a slot whose value cannot exist because every valid candidate in that color is already visible in your own hand and on the board.',
  },
];

export const STRATEGY_FAQ_ITEMS_ZH: FaqItem[] = [
  {
    question: '《达芬奇密码》摸牌时应该优先摸黑牌还是白牌？',
    answer:
      '优先摸能帮自己“排除更多候选数”的颜色。如果你手里已经握有多张黑牌，继续摸黑牌能大幅压缩对手黑牌的可能数值区间，让指认对手黑牌的命中率显著提高。',
  },
  {
    question: '猜中后什么时候该继续连猜，什么时候该立刻收手？',
    answer:
      '猜中第一手后再继续连猜，若连猜失手会强制公开你自己最左侧的剩余暗牌。因此只有当下一张目标牌 100% 锁定，或你最左侧暗牌本身是 0、1 这类暴露后对区间切割很小的边缘牌时才适合追击；如果你最左侧暗牌是 4–7 枢纽牌或藏起来的百搭牌，猜中一手后立刻收手期望更高。',
  },
  {
    question: '百搭牌（-）藏在哪个位置最具迷惑性？',
    answer:
      '放在最左或最右最隐蔽，插在相邻数字之间（例如 4 和 6 之间）则最容易诱导对手白白猜错 5。关键是结合当前已公开牌面制造“合理假象”，不要每次摸牌都机械调整位置。',
  },
  {
    question: '怎么快速识破对手手里藏了百搭牌（-）？',
    answer:
      '重点盯“逻辑无解的缝隙”：比如夹在黑 5 和白 5 之间、或白 7 和黑 8 之间的暗牌，或者该区间内所有同色合法数字都已经出现在你自己手牌和场上公开牌中时，这张暗牌必然是百搭牌。',
  },
];

export const STRATEGY_FAQ_ITEMS_KO: FaqItem[] = [
  {
    question: '다빈치 코드에서 검은색 타일과 흰색 타일 중 어느 쪽을 먼저 뽑는 게 유리한가요?',
    answer:
      '정보 밀도를 높여 주는 색을 우선 선택하세요. 이미 검은색 타일을 여러 장 들고 있다면 검은색을 더 뽑아 상대 검은색 타일의 후보 숫자를 대폭 줄일 수 있습니다.',
  },
  {
    question: '추리에 성공한 뒤 언제 연속 추리하고, 언제 바로 턴을 넘겨야 하나요?',
    answer:
      '첫 추리 성공 후 연속 추리에 실패하면 내 남은 비공개 타일 중 가장 왼쪽 타일이 강제 공개됩니다. 맨 왼쪽 비공개 타일이 중앙 핵심 숫자(4–7)나 숨긴 조커(-)라면 바로 턴을 넘기고, 다음 대상이 수학적으로 확정되었거나 0·1처럼 노출 피해가 작은 경우에만 연속 추리하세요.',
  },
  {
    question: '조커(-) 타일은 어느 자리에 숨기는 것이 가장 효과적인가요?',
    answer:
      '양 끝은 가장 자연스럽고, 4와 6 사이처럼 숫자 1개가 빈 좁은 틈에 끼워 넣으면 상대가 없는 5를 부르도록 유도해 페널티 공개를 받아낼 수 있습니다. 매번 타일을 뽑을 때마다 기계적으로 이동하는 습관은 피하세요.',
  },
  {
    question: '상대의 조커(-) 타일을 빠르게 간파하는 방법은 무엇인가요?',
    answer:
      '검은색 5와 흰색 5 사이, 혹은 흰색 7과 검은색 8 사이처럼 일반 숫자가 논리적으로 들어갈 수 없는 구간을 찾으세요. 또한 가능한 같은 색 후보 숫자가 내 손패와 공개 타일에 모두 나와 있다면 그 자리는 100% 조커입니다.',
  },
];

export const STRATEGY_FAQ_ITEMS_JA: FaqItem[] = [
  {
    question: 'アルゴ（ダ・ヴィンチ・コード）では黒と白どちらの山札を優先して引くべき？',
    answer:
      '絞り込みの情報量が増える色を選ぶのが基本です。すでに黒を多く持っているならさらに黒を引くことで、相手の黒カードの候補を大幅に削れます。',
  },
  {
    question: 'アタック成功後、連続アタックすべきかステイすべきかの判断基準は？',
    answer:
      '連続アタックに失敗すると自分の最も左にある伏せカードが強制公開されます。左端の伏せカードが中央の要（4〜7）や隠したジョーカー（-）なら即ステイが安全です。次が論理的に確定している場合や、左端が0・1など情報流出が少ない端牌のときだけ追撃しましょう。',
  },
  {
    question: 'ジョーカー（-）はどこに隠すと最も相手を欺けますか？',
    answer:
      '両端は自然で読まれにくく、4と6の隙間のような1数字分の隙間に差し込むと相手に存在しない5を宣言させてペ널ティ公開を誘えます。毎ターン引いた直後に決まって位置を動かす癖は避けましょう。',
  },
  {
    question: '相手のジョーカー（-）を素早く見破るコツは？',
    answer:
      '黒5と白5の間、あるいは白7と黒8の間のように通常の数字が入り得ない矛盾区間を探します。さらに範囲内の同色候補が自分の手札と場の公開カードですべて見えている場合も100%ジョーカー確定です。',
  },
];

export const COMPARISON_FAQ_ITEMS_EN: FaqItem[] = [
  {
    question: 'Is Coda the exact same board game as Da Vinci Code?',
    answer:
      'Yes. Coda (published by Alga and Winning Moves in Europe) and The Da Vinci Code Game (published internationally) are regional editions of the same deduction game originally created in Japan as Algo.',
  },
  {
    question: 'What is the difference between the 24-tile and 26-tile editions?',
    answer:
      'The classic base edition uses 24 numbered tiles (Black 0–11 and White 0–11), while the expanded 26-tile edition adds 1 Black Wildcard (-) and 1 White Wildcard (-). Da Vinci Code Online plays the complete 26-tile wildcard ruleset.',
  },
  {
    question: 'Why does Da Vinci Code use Black-left-of-White ordering instead of White-left-of-Black?',
    answer:
      'In both the original Algo rulebook and international Coda / Da Vinci Code editions, Black always ranks strictly lower than White on equal numbers (for example, Black 4 sits left of White 4). Keeping this convention consistent makes every deduction bracket unambiguous.',
  },
  {
    question: 'Can I play Coda or Algo online for free with friends?',
    answer:
      'Yes. You can play free 2–4 player matches at davinci.brandonng.cc directly in any mobile or desktop browser with public lobby tables or password-protected private rooms.',
  },
];

export const COMPARISON_FAQ_ITEMS_ZH: FaqItem[] = [
  {
    question: 'Coda、Algo 和《达芬奇密码》是同一款桌游吗？',
    answer:
      '是的。本作最早以 Algo 之名在日本发行，随后在欧美以 Coda（Alga / Winning Moves 发行）和 The Da Vinci Code Game 推出，中文圈通称为《达芬奇密码》，核心升序与同号黑左白右规则完全一致。',
  },
  {
    question: '24 张基础版和 26 张百搭版有什么区别？',
    answer:
      '24 张基础版仅包含黑白 0–11 数字牌，推理完全确定性；26 张进阶版额外加入黑色和白色百搭牌（-）各 1 张，百搭牌可自由插在任意缝隙中制造心理陷阱。本站在线版采用完整的 26 张含双百搭规则。',
  },
  {
    question: '为什么规定同数字时“黑牌在白牌左侧”？',
    answer:
      '从最初的日本 Algo 规则到国际版 Coda / Da Vinci Code，官方均规定同数值时黑牌排在白牌左侧（如黑 4 在白 4 左边），这样任意两张牌之间的大小顺序都是严格唯一的。',
  },
  {
    question: '在线版和实体桌游版相比有哪些优势？',
    answer:
      '在线版无需洗牌摆牌、支持远程 2–4 人联机，并且独创“开局私密整牌”机制防止通过摆牌快慢泄露百搭牌，同时严格保留纯手动猜牌键盘，杜绝辅助作弊。',
  },
];

export const COMPARISON_FAQ_ITEMS_KO: FaqItem[] = [
  {
    question: '다빈치 코드, 코다(Coda), 알고(Algo)는 완전히 같은 게임인가요?',
    answer:
      '네. 일본에서 2002년 원작 «알고(Algo)»로 출시된 뒤 유럽·북미에서 «Coda»와 «The Da Vinci Code Game», 한국에서 «다빈치 코드»로 발매된 동일한 흑백 숫자 오름차순 추리 보드게임입니다.',
  },
  {
    question: '24타일 기본판과 26타일 조커판의 차이는 무엇인가요?',
    answer:
      '24타일 기본판은 흑·백 0–11 숫자만 사용해 순수 확정 추리에 집중하며, 26타일 확장판은 검은색·흰색 조커(-) 각 1개를 추가해 블러핑과 심리전을 더합니다. 본 사이트는 완전한 26타일 조커 규칙을 지원합니다.',
  },
  {
    question: '왜 같은 숫자일 때 검은색이 흰색보다 왼쪽에 놓이나요?',
    answer:
      '일본 원작 알고(Algo)부터 글로벌 Coda·다빈치 코드 공식 규칙서까지 동일하게 검은색이 같은 숫자의 흰색보다 작다고 규정합니다(예: 흑 4 < 백 4). 덕분에 모든 구간 부등식이 모호함 없이 하나로 정의됩니다.',
  },
  {
    question: '친구들과 무료로 다빈치 코드 / Coda / Algo를 온라인 플레이할 수 있나요?',
    answer:
      '네. davinci.brandonng.cc에서 앱 설치 없이 PC·모바일 브라우저로 2~4인 공개 매치나 비밀번호 비공개 방을 무료로 플레이할 수 있습니다.',
  },
];

export const COMPARISON_FAQ_ITEMS_JA: FaqItem[] = [
  {
    question: 'アルゴ（Algo）、Coda、ダ・ヴィンチ・コードは同じボードゲームですか？',
    answer:
      'はい。日本で誕生した『アルゴ（Algo）』が欧米で『Coda（Alga / Winning Moves）』や『The Da Vinci Code Game』、韓国で『다빈치 코드』として展開された同一の推理ゲームです。',
  },
  {
    question: '24枚ベーシック版と26枚ジョーカー版の違いは？',
    answer:
      '24枚版は黒白0〜11のみで純粋な論理推理を行い、26枚版は黒白ジョーカー（-）各1枚を加えてブラフや心理戦の幅を広げます。当オンライン版は完全な26枚ジョーカー入りルールを採用しています。',
  },
  {
    question: 'なぜ同じ数字では「黒が左・白が右」なのですか？',
    answer:
      '日本原版の『アルゴ』から海外版『Coda』『Da Vinci Code』まで公式に同数字は黒＜白（例：黒4は白4の左）と定められており、全カードの大小関係が一意に定まります。',
  },
  {
    question: 'オンラインで友達と無料でアルゴ（ダ・ヴィンチ・コード）を遊べますか？',
    answer:
      'はい。davinci.brandonng.ccならスマホ・PCブラウザから無料で2〜4人リアルタイム対戦でき、公開卓もパスワード付きプライベート卓もすぐ作れます。',
  },
];

export const PUZZLES_FAQ_ITEMS_EN: FaqItem[] = [
  {
    question: 'How do you solve Da Vinci Code deduction puzzles reliably?',
    answer:
      'Always follow a 3-step checklist: first read the strict left/right ascending bounds using Black-left-of-White half-steps, second cross out every same-color number already visible on the board or in your own hand, and third check whether zero standard numbers remain—which proves a Wildcard (-).',
  },
  {
    question: 'Does a hidden Black tile between White 5 and Black 6 always have to be a Wildcard (-)?',
    answer:
      'Yes. Any standard Black tile right of White 5 must be 6 or higher, while any standard tile left of Black 6 must be 5 or lower. Since no standard Black number satisfies both inequalities, that hidden Black tile is 100% forced to be the Black Wildcard (-).',
  },
  {
    question: 'Does Da Vinci Code Online show automated hints during live matches?',
    answer:
      'No. Practice puzzles on this page teach pure logical deduction, while live multiplayer rooms keep the 0–11 and (-) guess keypad 100% neutral with zero candidate highlighting or solver assistance.',
  },
];

export const PUZZLES_FAQ_ITEMS_ZH: FaqItem[] = [
  {
    question: '解《达芬奇密码》推理题最稳的三步法是什么？',
    answer:
      '第一步根据“升序 + 同号黑左白右”定出目标暗牌的最小与最大合法数值；第二步划掉自己手牌和全场已公开牌里出现过的同色数字；第三步若合法普通数字被排空为 0 个，则直接锁定该牌为同色百搭牌（-）。',
  },
  {
    question: '夹在白 5 和黑 6 之间的黑色暗牌一定是百搭牌吗？',
    answer:
      '是的。排在白 5 右侧的普通黑牌必须 ≥ 6，排在黑 6 左侧又必须 ≤ 5，没有任何普通数字同时满足这两个条件，因此它必然是黑色百搭牌（-）。',
  },
  {
    question: '正式对战房间里会提供候选数字提示吗？',
    answer:
      '不会。本页练习题仅用于教学与复盘训练，正式联机房间的猜牌键盘保持 100% 纯净中立，绝不提供任何候选高亮或辅助提示，还原纯粹的桌游推理乐趣。',
  },
];

export const PUZZLES_FAQ_ITEMS_KO: FaqItem[] = [
  {
    question: '다빈치 코드 추리 문제를 실수 없이 푸는 3단계 방법은?',
    answer:
      '1단계: 오름차순과 동수 흑좌·백우 규칙으로 최소/최대 범위를 좁힙니다. 2단계: 내 패와 보드에 공개된 같은 색 숫자를 모두 소거합니다. 3단계: 남는 일반 숫자가 0개라면 그 타일은 100% 조커(-)로 확정됩니다.',
  },
  {
    question: '흰색 5와 검은색 6 사이에 놓인 검은색 비공개 타일은 항상 조커(-)인가요?',
    answer:
      '네. 흰색 5 오른쪽의 일반 검은색 타일은 6 이상이어야 하고, 검은색 6 왼쪽의 타일은 5 이하여야 합니다. 두 조건을 동시에 만족하는 일반 숫자가 없으므로 100% 검은색 조커(-)입니다.',
  },
  {
    question: '실제 멀티플레이 대국 방에서도 후보 숫자 힌트가 표시되나요?',
    answer:
      '아니요. 이 페이지의 연습 문제는 학습 전용이며, 실제 대국 방의 0–11·조커(-) 추리 키패드는 어떠한 자동 하이라이트나 솔버 보조 없이 100% 중립을 유지합니다.',
  },
];

export const PUZZLES_FAQ_ITEMS_JA: FaqItem[] = [
  {
    question: 'アルゴ（ダ・ヴィンチ・コード）の推理問題を確実に解く3ステップは？',
    answer:
      '第1に昇順と同数字「黒左・白右」の半ステップ境界で下限・上限を絞り、第2に自分の手札と場の公開カードから同色の既出数字を除外し、第3に残る通常候補が0個ならジョーカー（-）と断定します。',
  },
  {
    question: '白5と黒6の間に挟まれた黒の伏せカードは必ずジョーカー（-）ですか？',
    answer:
      'はい。白5の右にある通常黒カードは6以上、黒6の左にあるカードは5以下である必要があり、両方を満たす通常数字は存在しないため100%黒ジョーカー（-）確定です。',
  },
  {
    question: '本番のオンライン対戦ルームでは候補ヒントが表示されますか？',
    answer:
      'いいえ。本ページの詰み問題は学習用であり、本番ルームの0〜11および（-）入力キーパッドは自動ハイライトや補助機能一切なしの100%純粋な推理仕様です。',
  },
];

export function buildOrganizationEntity(siteUrl = getSiteUrl()) {
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    alternateName: SITE_BILINGUAL_NAME,
    url: `${siteUrl}/`,
    email: SITE_CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE_CONTACT_EMAIL,
      url: `${siteUrl}/support`,
      availableLanguage: ['English', 'Chinese', 'Korean', 'Japanese'],
    },
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/icon-512x512.png`,
      width: 512,
      height: 512,
    },
  };
}

export function buildHomeJsonLd() {
  const siteUrl = getSiteUrl();
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: SITE_NAME,
      alternateName: [
        'Da Vinci Code Game Online',
        'Davinci Code Game',
        'Da Vinci Code Board Game Online',
        'Coda Board Game Online',
        'Algo Board Game',
        '达芬奇密码在线版',
        '达芬奇密码桌游',
        '다빈치코드 온라인',
        '다빈치코드',
        '다빈치 코드',
        '다빈치 코드 온라인',
        'アルゴ',
        'アルゴ オンライン',
        'ダ・ヴィンチ・コード',
      ],
      url: `${siteUrl}/`,
      inLanguage: ['en', 'zh-CN', 'ko', 'ja'],
      description: SITE_DEFAULT_DESCRIPTION,
      about: {
        '@id': `${siteUrl}/#game`,
      },
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
    },
    {
      '@context': 'https://schema.org',
      ...org,
    },
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      '@id': `${siteUrl}/#game`,
      name: SITE_NAME,
      alternateName: [
        'Da Vinci Code',
        'Da Vinci Code Game Online',
        'Davinci Code Game',
        'Coda',
        'Alga Coda',
        'Algo',
        '达芬奇密码',
        '다빈치코드',
        '다빈치코드 온라인',
        '다빈치 코드',
        'アルゴ',
        'ダ・ヴィンチ・コード',
      ],
      url: `${siteUrl}/`,
      installUrl: `${siteUrl}/`,
      image: buildImageObject(
        `${siteUrl}/opengraph-image`,
        'Da Vinci Code Online Multiplayer Deduction Board Game — Black & White 0-11 Tiles'
      ),
      screenshot: buildImageObject(
        `${siteUrl}/opengraph-image`,
        'Da Vinci Code Online 3D Black & White Tile Rack Showcase'
      ),
      description: SITE_DEFAULT_DESCRIPTION,
      inLanguage: ['en', 'zh-CN', 'ko', 'ja'],
      isAccessibleForFree: true,
      genre: ['Board Game', 'Deduction Game', 'Logic Puzzle', 'Strategy', 'Tabletop'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      applicationSubCategory: 'BoardGame',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      browserRequirements: 'Requires JavaScript and modern web browser',
      permissions: 'No app download or special device permissions required',
      gamePlatform: ['Web Browser', 'Mobile Web', 'Desktop Web'],
      author: { '@id': `${siteUrl}/#organization` },
      publisher: { '@id': `${siteUrl}/#organization` },
      mainEntityOfPage: { '@id': `${siteUrl}/#website` },
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 4,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      featureList: [
        '2 to 4 player real-time online multiplayer with Server-Sent Events (SSE) live sync',
        'Authentic 26-tile deck: Black 0–11, White 0–11, and dual Black & White wildcards (-)',
        'Private opening setup phase preventing timing-based wildcard leaks',
        'Strict pure manual deduction with zero automated guessing hints',
        'Interactive rules, hypergeometric odds strategy guide, edition comparison, and worked puzzles',
        'Multilingual English, Chinese, Korean & Japanese interface, light & dark tabletop themes, and mobile-first layout',
      ],
      gameTip: [
        'Use Black-left-of-White half-step bounds to collapse opponent hidden tile brackets.',
        'Before chaining a second guess, check your leftmost hidden tile — pass if exposing it reveals a central anchor (4–7) or hidden wildcard.',
        'Spot guaranteed Wildcard (-) tiles whenever zero standard numbers fit between two revealed neighbors.',
      ],
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      inLanguage: 'en',
      mainEntity: CORE_FAQ_ITEMS_EN.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildZhHomeJsonLd() {
  const siteUrl = getSiteUrl();
  const zhUrl = `${siteUrl}/zh`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${zhUrl}#webpage`,
      name: '《达芬奇密码》免费在线多人桌游（Coda / Algo）',
      url: zhUrl,
      inLanguage: 'zh-CN',
      description: SITE_ZH_DESCRIPTION,
      isPartOf: { '@id': `${siteUrl}/#website` },
      publisher: org,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#zh-home-summary'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Da Vinci Code Online',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '中文首页（达芬奇密码）',
          item: zhUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: '达芬奇密码在线版（Da Vinci Code Online）',
      alternateName: ['达芬奇密码桌游', 'Coda 桌游', 'Algo 桌游', 'Da Vinci Code'],
      url: zhUrl,
      image: buildImageObject(
        `${siteUrl}/og/home-zh.png`,
        '《达芬奇密码》免费在线多人黑白数字推理桌游（Da Vinci Code Online）'
      ),
      description: SITE_ZH_DESCRIPTION,
      inLanguage: 'zh-CN',
      isAccessibleForFree: true,
      genre: ['桌游', '逻辑推理', '数字解谜', '多人策略'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      publisher: org,
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 4,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'zh-CN',
      mainEntity: CORE_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildKoHomeJsonLd() {
  const siteUrl = getSiteUrl();
  const koUrl = `${siteUrl}/ko`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${koUrl}#webpage`,
      name: '다빈치코드 온라인 — 무료 2~4인 실시간 흑백 숫자 추리 보드게임 (다빈치 코드)',
      url: koUrl,
      inLanguage: 'ko',
      description: SITE_KO_DESCRIPTION,
      isPartOf: { '@id': `${siteUrl}/#website` },
      publisher: org,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#ko-home-summary'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Da Vinci Code Online',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '한국어 홈 (다빈치 코드)',
          item: koUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: '다빈치코드 온라인 (다빈치 코드 / Da Vinci Code Online)',
      alternateName: [
        '다빈치코드',
        '다빈치코드 보드게임',
        '다빈치 코드 온라인',
        '다빈치 코드 보드게임',
        '코다(Coda)',
        '알고(Algo)',
        'Da Vinci Code',
      ],
      url: koUrl,
      image: buildImageObject(
        `${siteUrl}/og/home-ko.png`,
        '다빈치 코드 온라인 2~4인 무료 멀티플레이 흑백 숫자 추리 보드게임'
      ),
      description: SITE_KO_DESCRIPTION,
      inLanguage: 'ko',
      isAccessibleForFree: true,
      genre: ['보드게임', '추리 게임', '논리 퍼즐', '멀티플레이 전략'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      publisher: org,
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 4,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ko',
      mainEntity: CORE_FAQ_ITEMS_KO.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildJaHomeJsonLd() {
  const siteUrl = getSiteUrl();
  const jaUrl = `${siteUrl}/ja`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${jaUrl}#webpage`,
      name: 'アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦 — 2〜4人リアルタイム白黒数字推理',
      url: jaUrl,
      inLanguage: 'ja',
      description: SITE_JA_DESCRIPTION,
      isPartOf: { '@id': `${siteUrl}/#website` },
      publisher: org,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#ja-home-summary'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Da Vinci Code Online',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '日本語トップ（アルゴ / ダ・ヴィンチ・コード）',
          item: jaUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: 'アルゴ オンライン（ダ・ヴィンチ・コード / Da Vinci Code Online）',
      alternateName: ['アルゴ ボードゲーム', 'Algo', 'Coda', 'ダ・ヴィンチ・コード'],
      url: jaUrl,
      image: buildImageObject(
        `${siteUrl}/og/home-ja.png`,
        'アルゴ（ダ・ヴィンチ・コード）無料オンライン対戦 2〜4人白黒数字推理ゲーム'
      ),
      description: SITE_JA_DESCRIPTION,
      inLanguage: 'ja',
      isAccessibleForFree: true,
      genre: ['ボードゲーム', '論理推理ゲーム', '数字パズル', 'マルチプレイ戦略'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      publisher: org,
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 4,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ja',
      mainEntity: CORE_FAQ_ITEMS_JA.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildRulesJsonLd() {
  const siteUrl = getSiteUrl();
  const rulesUrl = `${siteUrl}/rules`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Lobby',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Rules & FAQ',
          item: rulesUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to Play Da Vinci Code (Coda) Board Game',
      description:
        'Learn the official 2–4 player Da Vinci Code (Coda / Algo) tile deduction board game in 3 minutes: 26 Black & White 0–11 tiles, Black-left-of-White ordering, wildcards (-), and full turn flow.',
      totalTime: 'PT10M',
      inLanguage: 'en',
      image: buildImageObject(
        `${siteUrl}/rules/opengraph-image`,
        'Da Vinci Code (Coda) Official 26-Tile Rules & Black-Left-of-White Ordering Guide'
      ),
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      estimatedCost: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: '0',
      },
      author: org,
      publisher: org,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#rules-summary'],
      },
      tool: [
        { '@type': 'HowToTool', name: 'Modern desktop or mobile web browser (no download)' },
      ],
      supply: [
        { '@type': 'HowToSupply', name: '12 Black number tiles (0–11)' },
        { '@type': 'HowToSupply', name: '12 White number tiles (0–11)' },
        { '@type': 'HowToSupply', name: '2 Wildcard Joker tiles (1 Black -, 1 White -)' },
      ],
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Dealing & Private Opening Setup',
          text: 'Each player starts with 4 tiles in a 2–3 player game or 3 tiles in a 4-player game. Standard numbers sort left-to-right in ascending order with Black left of White on equal numbers; place any Wildcard (-) privately in any gap and confirm.',
          url: `${rulesUrl}#step-1`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Draw from the Black or White Deck',
          text: 'On your turn, draw 1 hidden tile from either the Black or White pile. Standard tiles insert automatically into ascending order, while wildcards can be placed in any slot. If both decks are empty, skip straight to guessing.',
          url: `${rulesUrl}#step-2`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Target and Guess an Opponent’s Hidden Tile',
          text: 'Use revealed tiles, ascending brackets, and the Black-left-of-White tiebreaker to click any opponent’s hidden tile and call out its value (0–11 or Wildcard -).',
          url: `${rulesUrl}#step-3`,
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Chain Guesses or Pass Safely',
          text: 'A correct guess flips the opponent’s tile face-up and lets you either chain another guess or pass to end your turn safely. Missing your first guess reveals the tile you just drew; missing a chained guess (or when both decks are empty) reveals your leftmost remaining hidden tile and ends your turn.',
          url: `${rulesUrl}#step-4`,
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'Elimination & Victory',
          text: 'Once all of a player’s tiles are revealed (or they surrender), they are eliminated. The last survivor holding at least one hidden tile wins the match.',
          url: `${rulesUrl}#step-5`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'en',
      mainEntity: CORE_FAQ_ITEMS_EN.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildZhRulesJsonLd() {
  const siteUrl = getSiteUrl();
  const rulesUrl = `${siteUrl}/zh/rules`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: '中文首页',
          item: `${siteUrl}/zh`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '完整规则与 FAQ',
          item: rulesUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: '《达芬奇密码》（Coda / Algo）完整游戏规则与 5 步上手教程',
      description:
        '3 分钟掌握 2–4 人《达芬奇密码》黑白暗牌推理桌游规则：26 张牌（黑 0–11、白 0–11、双百搭 -）、同数字黑左白右排序、开局私密整牌与完整回合流程。',
      totalTime: 'PT10M',
      inLanguage: 'zh-CN',
      image: buildImageObject(
        `${siteUrl}/og/rules-zh.png`,
        '《达芬奇密码》完整 26 张牌排序规则与百搭牌图解'
      ),
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      estimatedCost: {
        '@type': 'MonetaryAmount',
        currency: 'USD',
        value: '0',
      },
      author: org,
      publisher: org,
      tool: [
        { '@type': 'HowToTool', name: '现代手机或电脑浏览器（无需下载客户端）' },
      ],
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#rules-summary'],
      },
      supply: [
        { '@type': 'HowToSupply', name: '黑色数字牌 0–11（共 12 张）' },
        { '@type': 'HowToSupply', name: '白色数字牌 0–11（共 12 张）' },
        { '@type': 'HowToSupply', name: '黑白百搭牌 -（黑 1 张、白 1 张）' },
      ],
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: '发牌与私密整牌',
          text: '2–3 人局每人起手 4 张牌，4 人局每人起手 3 张牌。普通数字牌按升序排好且同数字黑在白左；百搭牌（-）可私密放入任意缝隙后点击确认。',
          url: `${rulesUrl}#step-1`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: '选择黑白牌堆摸牌',
          text: '轮到行动时从黑色或白色公共牌堆摸 1 张暗牌。普通牌自动插入升序位置，百搭牌可任意插槽；牌堆耗尽后跳过摸牌直接猜牌。',
          url: `${rulesUrl}#step-2`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: '指认对手暗牌并猜测数字',
          text: '结合场上已公开牌面、左右升序边界与同号黑左白右规则，点击对手任意一张暗牌并指认其数值（0–11 或百搭 -）。',
          url: `${rulesUrl}#step-3`,
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: '猜中连击或猜错受罚',
          text: '猜中则对手该牌公开，可选择继续连猜或主动收手结束回合；若本轮第一猜失手，强制公开刚摸的新牌；若连猜失手或牌堆已耗尽，强制公开自己最左侧的剩余暗牌并结束回合。',
          url: `${rulesUrl}#step-4`,
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: '淘汰出局与最终胜利',
          text: '手牌全部公开或主动认输即出局，场上最后一名仍保留暗牌的玩家赢得胜利。',
          url: `${rulesUrl}#step-5`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'zh-CN',
      mainEntity: CORE_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildKoRulesJsonLd() {
  const siteUrl = getSiteUrl();
  const rulesUrl = `${siteUrl}/ko/rules`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '한국어 홈', item: `${siteUrl}/ko` },
        { '@type': 'ListItem', position: 2, name: '공식 규칙 & FAQ', item: rulesUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: '다빈치코드(다빈치 코드 / Coda / Algo) 공식 게임 규칙 & 5단계 입문 가이드',
      description:
        '3분 만에 익히는 2~4인 다빈치 코드 보드게임 규칙: 26개 타일(흑·백 0–11 + 쌍조커 -), 동수 흑좌·백우 정렬, 비공개 초기 배치, 추리와 페널티 흐름.',
      totalTime: 'PT10M',
      inLanguage: 'ko',
      image: buildImageObject(
        `${siteUrl}/og/rules-ko.png`,
        '다빈치 코드 공식 26타일 정렬 규칙과 조커 배치 가이드'
      ),
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' },
      author: org,
      publisher: org,
      tool: [{ '@type': 'HowToTool', name: 'PC 또는 모바일 웹 브라우저 (앱 설치 불필요)' }],
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#rules-summary'],
      },
      supply: [
        { '@type': 'HowToSupply', name: '검은색 숫자 타일 0–11 (12개)' },
        { '@type': 'HowToSupply', name: '흰색 숫자 타일 0–11 (12개)' },
        { '@type': 'HowToSupply', name: '흑·백 조커(-) 타일 각 1개' },
      ],
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: '타일 분배 및 비공개 초기 배치',
          text: '2~3인전은 4개, 4인전은 3개로 시작합니다. 일반 타일은 왼쪽에서 오른쪽으로 오름차순(동수 시 흑 좌·백 우) 자동 정렬되며, 조커(-)는 원하는 틈에 비공개로 배치한 뒤 확정합니다.',
          url: `${rulesUrl}#step-1`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: '검은색 또는 흰색 더미에서 1장 가져오기',
          text: '자기 차례에 검은색·흰색 더미 중 1장을 뽑습니다. 일반 타일은 오름차순으로 삽입되고 조커는 원하는 위치에 놓습니다. 더미가 모두 비면 바로 추리로 넘어갑니다.',
          url: `${rulesUrl}#step-2`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: '상대 비공개 타일 지목 및 숫자 추리',
          text: '공개된 타일, 오름차순 구간, 동수 흑좌·백우 규칙을 활용해 상대 비공개 타일 하나를 클릭하고 값(0–11 또는 조커 -)을 선언합니다.',
          url: `${rulesUrl}#step-3`,
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: '연속 추리 또는 안전하게 차례 넘기기',
          text: '적중하면 상대 타일이 공개되며 계속 추리하거나 차례를 넘길 수 있습니다. 첫 추리에 실패하면 방금 뽑은 타일이 공개되고, 연속 추리 실패나 더미 소진 후 실패 시 내 가장 왼쪽 남은 비공개 타일이 공개됩니다.',
          url: `${rulesUrl}#step-4`,
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: '탈락 및 최종 승리',
          text: '모든 타일이 공개되거나 기권하면 탈락합니다. 비공개 타일을 1개 이상 지켜낸 마지막 생존자가 승리합니다.',
          url: `${rulesUrl}#step-5`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ko',
      mainEntity: CORE_FAQ_ITEMS_KO.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

export function buildJaRulesJsonLd() {
  const siteUrl = getSiteUrl();
  const rulesUrl = `${siteUrl}/ja/rules`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '日本語トップ', item: `${siteUrl}/ja` },
        { '@type': 'ListItem', position: 2, name: '公式ルール & FAQ', item: rulesUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'アルゴ（ダ・ヴィンチ・コード）公式ルールと5ステップ入門ガイド',
      description:
        '3分でわかる2〜4人対戦アルゴ（Algo / Coda / ダ・ヴィンチ・コード）の遊び方：全26枚（黒白0〜11＋両ジョーカー-）、同数字は黒が左・白が右、非公開初期配置とアタック手順。',
      totalTime: 'PT10M',
      inLanguage: 'ja',
      image: buildImageObject(
        `${siteUrl}/og/rules-ja.png`,
        'アルゴ（ダ・ヴィンチ・コード）26枚公式ルール・昇順とジョーカー図解'
      ),
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      estimatedCost: { '@type': 'MonetaryAmount', currency: 'USD', value: '0' },
      author: org,
      publisher: org,
      tool: [{ '@type': 'HowToTool', name: 'スマホ・PCのWebブラウザ（インストール不要）' }],
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#rules-summary'],
      },
      supply: [
        { '@type': 'HowToSupply', name: '黒の数字カード 0〜11（12枚）' },
        { '@type': 'HowToSupply', name: '白の数字カード 0〜11（12枚）' },
        { '@type': 'HowToSupply', name: '黒・白のジョーカー「-」各1枚' },
      ],
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: '配牌と非公開初期配置',
          text: '2〜3人戦は各4枚、4人戦は各3枚で開始。通常カードは昇順・同数字は黒左白右に自動整列し、ジョーカー（-）は好きな隙間に非公開で差し込んで確定します。',
          url: `${rulesUrl}#step-1`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: '黒または白の山札から1枚引く',
          text: '自分の手番に黒か白の山札から1枚引きます。通常カードは昇順位置へ自動挿入、ジョーカーは任意の位置へ配置。山札が尽きたら直接アタックへ進みます。',
          url: `${rulesUrl}#step-2`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: '相手の伏せカードを指名してアタック（推理）',
          text: '場の公開情報、左右の昇順範囲、同数字の黒左・白右ルールから相手の伏せカードを選び、数字（0〜11）またはジョーカー（-）を宣言します。',
          url: `${rulesUrl}#step-3`,
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: '連続アタックまたはステイ（パス）',
          text: '的中すると相手カードが公開され、連続アタックか安全なステイを選択可能。最初のアタック失敗時は引いたばかりのカードを公開、連続アタック失敗・山札切れ後の失敗時は自分の最も左の伏せカードを公開して手番終了します。',
          url: `${rulesUrl}#step-4`,
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: '脱落と最終勝利',
          text: '手札がすべて公開されるか降参すると脱落。伏せカードを1枚以上守り抜いた最後のプレイヤーが勝者となります。',
          url: `${rulesUrl}#step-5`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ja',
      mainEntity: CORE_FAQ_ITEMS_JA.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
}

export const STRATEGY_GLOSSARY_EN: GlossaryEntry[] = [
  {
    id: 'half-step-tiebreaker',
    term: 'Half-Step Tiebreaker',
    definition:
      'Because Black ranks strictly lower than White on equal numbers, the gap between White N and Black N+1 has zero standard Black values, whereas Black N to White N+1 still allows White N and Black N+1.',
  },
  {
    id: 'bracket-squeeze',
    term: 'Bracket Squeeze',
    definition:
      'Narrowing a hidden tile’s legal values using its nearest revealed neighbors to the left and right, then subtracting every same-color tile visible in your own hand and across the board.',
  },
  {
    id: 'central-pivot-tile',
    term: 'Central Pivot Tile',
    definition:
      'Middle numbers (4, 5, 6, 7) that bisect your hand into low and high halves if revealed, dramatically reducing uncertainty for every opponent.',
  },
  {
    id: 'negative-deduction',
    term: 'Negative Deduction',
    definition:
      'Extracting information from what opponents guess and miss — players almost never call a number in a color they already hold hidden in their own rack.',
  },
  {
    id: 'wildcard-trap',
    term: 'Wildcard Trap',
    definition:
      'Placing a Wildcard (-) inside a plausible 1-value gap (such as between 3 and 5) to bait an opponent into guessing 4 and forcing them to reveal a penalty tile.',
  },
];

export const STRATEGY_GLOSSARY_ZH: GlossaryEntry[] = [
  {
    id: 'half-step-tiebreaker',
    term: '半格边界（同号黑左白右）',
    definition:
      '由于同数字黑牌严格排在白牌左侧，相邻不同色牌的上下界会差出“半格”——例如白 5 右侧的普通黑牌最小就是 6，而黑 5 右侧的普通白牌最小可以是 5。',
  },
  {
    id: 'bracket-squeeze',
    term: '区间压缩（Bracket Squeeze）',
    definition:
      '先用目标暗牌左右两侧最近的已公开牌定出上下界，再划去自己手牌与全场公开牌里出现过的同色数字，将候选空间压至唯一解或必中百搭。',
  },
  {
    id: 'central-pivot-tile',
    term: '中间枢纽牌（4–7）',
    definition:
      '位于 0–11 正中央的数字牌。一旦被公开，会把你整手牌的左右区间直接腰斩，因此应优先保护避免暴露。',
  },
  {
    id: 'negative-deduction',
    term: '负信息反推（Negative Deduction）',
    definition:
      '从对手“猜了什么却猜错”反推其手牌缺失信息——玩家通常不会去猜自己手里已经握着的同色数字。',
  },
  {
    id: 'wildcard-trap',
    term: '百搭陷阱（Wildcard Trap）',
    definition:
      '将百搭牌（-）藏进看似只缺一个数字的缝隙（如 3 与 5 之间），诱导对手错猜 4 并被迫亮出惩罚暗牌。',
  },
];

export const STRATEGY_GLOSSARY_KO: GlossaryEntry[] = [
  {
    id: 'half-step-tiebreaker',
    term: '반 칸 경계 (동수 흑좌·백우)',
    definition:
      '같은 숫자에서 검은색이 흰색보다 항상 왼쪽에 위치하므로, 흰색 N과 검은색 N+1 사이에는 일반 검은색 숫자가 들어갈 수 없지만 검은색 N과 흰색 N+1 사이에는 흰색 N과 검은색 N+1이 모두 가능합니다.',
  },
  {
    id: 'bracket-squeeze',
    term: '구간 압축 (Bracket Squeeze)',
    definition:
      '목표 비공개 타일의 좌우 최근접 공개 타일로 최소·최대 범위를 좁힌 뒤, 내 패와 보드 전체에 공개된 같은 색 숫자를 제외해 유일해나 확정 조커를 도출하는 핵심 기법입니다.',
  },
  {
    id: 'central-pivot-tile',
    term: '중앙 핵심 타일 (4–7)',
    definition:
      '0–11 한가운데 놓인 숫자 타일로, 공개되는 순간 내 전체 손패의 좌우 추리 범위를 절반으로 갈라 버리므로 최우선으로 보호해야 합니다.',
  },
  {
    id: 'negative-deduction',
    term: '역추론 (Negative Deduction)',
    definition:
      '상대가 어떤 숫자를 불러서 틀렸는지 기록해 상대 손패를 역산하는 기법입니다. 합리적인 플레이어는 이미 자신이 숨겨 둔 같은 색 숫자를 거의 부르지 않습니다.',
  },
  {
    id: 'wildcard-trap',
    term: '조커 함정 (Wildcard Trap)',
    definition:
      '3과 5 사이처럼 숫자 하나만 비어 보이는 틈에 조커(-)를 숨겨, 상대가 4를 오답 추리하고 페널티 타일을 공개하도록 유도하는 심리전입니다.',
  },
];

export const STRATEGY_GLOSSARY_JA: GlossaryEntry[] = [
  {
    id: 'half-step-tiebreaker',
    term: '半ステップ境界（同数字は黒左・白右）',
    definition:
      '同じ数字では黒が必ず白の左に並ぶため、白Nと黒N+1の間には通常黒カードが一切入らず、逆に黒Nと白N+1の間には白N・黒N+1が入るという非対称な境界法則です。',
  },
  {
    id: 'bracket-squeeze',
    term: 'レンジ絞り込み（Bracket Squeeze）',
    definition:
      '対象の伏せカードの左右最も近い公開カードで下限・上限を定め、さらに自分の手札と場の公開同色カードを消去して一意確定やジョーカー断定へ導く基本手順です。',
  },
  {
    id: 'central-pivot-tile',
    term: '中央アンカー（4〜7）',
    definition:
      '0〜11の中央帯に位置する重要カード。公開されると手札全体の左右範囲が一気に半分へ割られるため、最優先で守るべき要です。',
  },
  {
    id: 'negative-deduction',
    term: '外れ宣言からの逆推論',
    definition:
      '相手がどの数字をアタックして外したかから手札を逆算する技術。プレイヤーは原則として自分の手札に持つ同色数字を宣言しないため、外れ情報から所持候補を絞れます。',
  },
  {
    id: 'wildcard-trap',
    term: 'ジョーカー・トラップ',
    definition:
      '3と5の間のように1数字だけ空いて見える隙間にジョーカー（-）を潜ませ、相手に4を誤宣言させてペナルティ公開を狙うブラフ戦術です。',
  },
];

export function buildStrategyJsonLd() {
  const siteUrl = getSiteUrl();
  const strategyUrl = `${siteUrl}/strategy`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Lobby',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Rules & FAQ',
          item: `${siteUrl}/rules`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Strategy & Probabilities',
          item: strategyUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'How to Win Da Vinci Code (Coda): Strategy Guide, Tile Odds & Wildcard Tactics',
      description:
        'Master Da Vinci Code (Coda / Algo) with exact hypergeometric tile odds (28.9% / 22.2% / 72.0%), Black vs White draw heuristics, guess-vs-pass expected value, and wildcard tactics.',
      url: strategyUrl,
      image: buildImageObject(
        `${siteUrl}/strategy/opengraph-image`,
        'Da Vinci Code Strategy Guide, Exact Hypergeometric Odds & Wildcard Tactics'
      ),
      inLanguage: 'en',
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: strategyUrl,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#strategy-summary', '#wildcard-example'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      '@id': `${strategyUrl}#glossary`,
      name: 'Da Vinci Code (Coda / Algo) Deduction Terminology Glossary',
      url: `${strategyUrl}#glossary-heading`,
      inLanguage: 'en',
      hasDefinedTerm: STRATEGY_GLOSSARY_EN.map((entry) => ({
        '@type': 'DefinedTerm',
        '@id': `${strategyUrl}#term-${entry.id}`,
        name: entry.term,
        description: entry.definition,
        inDefinedTermSet: `${strategyUrl}#glossary`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'en',
      mainEntity: STRATEGY_FAQ_ITEMS_EN.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildZhStrategyJsonLd() {
  const siteUrl = getSiteUrl();
  const strategyUrl = `${siteUrl}/zh/strategy`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: '中文首页',
          item: `${siteUrl}/zh`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '完整规则',
          item: `${siteUrl}/zh/rules`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: '进阶策略与概率',
          item: strategyUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '《达芬奇密码》高胜率进阶策略、精确概率表与百搭心理战',
      description:
        '掌握《达芬奇密码》（Coda / Algo）精确超几何起手概率（28.9% / 22.2% / 72.0%）、黑白摸牌策略、连猜与收手期望决策以及百搭牌（-）伪装与识破技巧。',
      url: strategyUrl,
      image: buildImageObject(
        `${siteUrl}/og/strategy-zh.png`,
        '《达芬奇密码》精确超几何概率表与百搭心理战攻略'
      ),
      inLanguage: 'zh-CN',
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: strategyUrl,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#strategy-summary', '#wildcard-example'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      '@id': `${strategyUrl}#glossary`,
      name: '《达芬奇密码》进阶推理核心术语表',
      url: `${strategyUrl}#glossary-heading`,
      inLanguage: 'zh-CN',
      hasDefinedTerm: STRATEGY_GLOSSARY_ZH.map((entry) => ({
        '@type': 'DefinedTerm',
        '@id': `${strategyUrl}#term-${entry.id}`,
        name: entry.term,
        description: entry.definition,
        inDefinedTermSet: `${strategyUrl}#glossary`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'zh-CN',
      mainEntity: STRATEGY_FAQ_ITEMS_ZH.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildKoStrategyJsonLd() {
  const siteUrl = getSiteUrl();
  const strategyUrl = `${siteUrl}/ko/strategy`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '한국어 홈', item: `${siteUrl}/ko` },
        { '@type': 'ListItem', position: 2, name: '공식 규칙', item: `${siteUrl}/ko/rules` },
        { '@type': 'ListItem', position: 3, name: '필승 전략 & 확률', item: strategyUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '다빈치코드 공략 · 필승 전략, 정확한 초기 확률표(28.9% / 72.0%) 및 조커 심리전',
      description:
        '다빈치 코드(Coda / Algo) 정확한 초기 조커 확률(28.9% / 22.2% / 72.0%), 흑·백 드로우 기준, 연속 추리 vs 패스 기대값, 조커(-) 함정 공략을 마스터하세요.',
      url: strategyUrl,
      image: buildImageObject(
        `${siteUrl}/og/strategy-ko.png`,
        '다빈치 코드 필승 전략과 정확한 초기 확률표·조커 심리전'
      ),
      inLanguage: 'ko',
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: strategyUrl,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#strategy-summary', '#wildcard-example'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      '@id': `${strategyUrl}#glossary`,
      name: '다빈치 코드 핵심 추리 용어 사전',
      url: `${strategyUrl}#glossary-heading`,
      inLanguage: 'ko',
      hasDefinedTerm: STRATEGY_GLOSSARY_KO.map((entry) => ({
        '@type': 'DefinedTerm',
        '@id': `${strategyUrl}#term-${entry.id}`,
        name: entry.term,
        description: entry.definition,
        inDefinedTermSet: `${strategyUrl}#glossary`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ko',
      mainEntity: STRATEGY_FAQ_ITEMS_KO.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

export function buildJaStrategyJsonLd() {
  const siteUrl = getSiteUrl();
  const strategyUrl = `${siteUrl}/ja/strategy`;
  const org = buildOrganizationEntity(siteUrl);

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '日本語トップ', item: `${siteUrl}/ja` },
        { '@type': 'ListItem', position: 2, name: '公式ルール', item: `${siteUrl}/ja/rules` },
        { '@type': 'ListItem', position: 3, name: '必勝戦略・確率', item: strategyUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'アルゴ（ダ・ヴィンチ・コード）必勝戦略・厳密確率表とジョーカー心理戦',
      description:
        'アルゴ（Algo / Coda / ダ・ヴィンチ・コード）の超幾何初期確率（28.9% / 22.2% / 72.0%）、黒白ドロー選択、連続アタックvsステイ期待値、ジョーカー(-)戦術を徹底解説。',
      url: strategyUrl,
      image: buildImageObject(
        `${siteUrl}/og/strategy-ja.png`,
        'アルゴ（ダ・ヴィンチ・コード）必勝戦略と厳密確率表・ジョーカー戦術'
      ),
      inLanguage: 'ja',
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: strategyUrl,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#strategy-summary', '#wildcard-example'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      '@id': `${strategyUrl}#glossary`,
      name: 'アルゴ（ダ・ヴィンチ・コード）推理用語辞典',
      url: `${strategyUrl}#glossary-heading`,
      inLanguage: 'ja',
      hasDefinedTerm: STRATEGY_GLOSSARY_JA.map((entry) => ({
        '@type': 'DefinedTerm',
        '@id': `${strategyUrl}#term-${entry.id}`,
        name: entry.term,
        description: entry.definition,
        inDefinedTermSet: `${strategyUrl}#glossary`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: 'ja',
      mainEntity: STRATEGY_FAQ_ITEMS_JA.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

export function buildComparisonJsonLd(locale: SeoLocale = 'en') {
  const siteUrl = getSiteUrl();
  const org = buildOrganizationEntity(siteUrl);

  const metaByLocale: Record<
    SeoLocale,
    {
      url: string;
      inLanguage: string;
      homeLabel: string;
      homeUrl: string;
      rulesLabel: string;
      rulesUrl: string;
      headline: string;
      description: string;
      imageCaption: string;
      faqs: FaqItem[];
    }
  > = {
    en: {
      url: `${siteUrl}/coda-vs-algo`,
      inLanguage: 'en',
      homeLabel: 'Lobby',
      homeUrl: `${siteUrl}/`,
      rulesLabel: 'Rules & FAQ',
      rulesUrl: `${siteUrl}/rules`,
      headline: 'Da Vinci Code vs Coda vs Algo: Editions, Wildcard Rules & Online Comparison',
      description:
        'Are Da Vinci Code, Coda, and Algo the same board game? Compare all editions, 24-tile vs 26-tile wildcard decks, tiebreaker conventions, and online multiplayer.',
      imageCaption: 'Da Vinci Code vs Coda vs Algo — Editions, 24 vs 26 Tiles & Online Comparison',
      faqs: COMPARISON_FAQ_ITEMS_EN,
    },
    zh: {
      url: `${siteUrl}/zh/coda-vs-algo`,
      inLanguage: 'zh-CN',
      homeLabel: '中文首页',
      homeUrl: `${siteUrl}/zh`,
      rulesLabel: '完整规则',
      rulesUrl: `${siteUrl}/zh/rules`,
      headline: '《达芬奇密码》与 Coda、Algo 版本全对比：牌组差异与在线版规则说明',
      description:
        '一文看懂《达芬奇密码》、欧美 Coda 与日本原版 Algo 的关系、24 张与 26 张双百搭规则差异，以及在线版私密整牌优势。',
      imageCaption: '《达芬奇密码》、Coda 与 Algo 版本与 26 张百搭规则对比',
      faqs: COMPARISON_FAQ_ITEMS_ZH,
    },
    ko: {
      url: `${siteUrl}/ko/coda-vs-algo`,
      inLanguage: 'ko',
      homeLabel: '한국어 홈',
      homeUrl: `${siteUrl}/ko`,
      rulesLabel: '공식 규칙',
      rulesUrl: `${siteUrl}/ko/rules`,
      headline: '다빈치코드 vs 코다(Coda) vs 알고(Algo): 에디션·26타일 조커·온라인 버전 비교',
      description:
        '다빈치 코드, 유럽판 Coda, 일본 원작 Algo의 차이점, 24타일 vs 26타일 조커 규칙, 온라인 비공개 초기 배치 장점을 한눈에 비교합니다.',
      imageCaption: '다빈치 코드, Coda, Algo 에디션 및 26타일 조커 규칙 비교',
      faqs: COMPARISON_FAQ_ITEMS_KO,
    },
    ja: {
      url: `${siteUrl}/ja/coda-vs-algo`,
      inLanguage: 'ja',
      homeLabel: '日本語トップ',
      homeUrl: `${siteUrl}/ja`,
      rulesLabel: '公式ルール',
      rulesUrl: `${siteUrl}/ja/rules`,
      headline: 'アルゴ（Algo）vs Coda vs ダ・ヴィンチ・コード徹底比較：24枚・26枚版とオンライン版の違い',
      description:
        '日本発の『アルゴ（Algo）』と海外版『Coda』『ダ・ヴィンチ・コード』の関係、24枚通常版と26枚ジョーカー版の違い、オンライン対戦の利点を詳しく比較。',
      imageCaption: 'アルゴ（Algo）・Coda・ダ・ヴィンチ・コード 24枚/26枚版比較',
      faqs: COMPARISON_FAQ_ITEMS_JA,
    },
  };

  const m = metaByLocale[locale];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: m.homeLabel, item: m.homeUrl },
        { '@type': 'ListItem', position: 2, name: m.rulesLabel, item: m.rulesUrl },
        { '@type': 'ListItem', position: 3, name: 'Da Vinci Code vs Coda vs Algo', item: m.url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: m.headline,
      description: m.description,
      url: m.url,
      image: buildImageObject(
        locale === 'en' ? `${siteUrl}/coda-vs-algo/opengraph-image` : `${siteUrl}/og/coda-vs-algo-${locale}.png`,
        m.imageCaption
      ),
      inLanguage: m.inLanguage,
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: m.url,
      about: [
        {
          '@type': 'Game',
          name: 'The Da Vinci Code Game',
          alternateName: ['Da Vinci Code Board Game', '达芬奇密码桌游', '다빈치 코드', 'ダ・ヴィンチ・コード'],
        },
        {
          '@type': 'Game',
          name: 'Coda',
          alternateName: ['Alga Coda', 'Winning Moves Coda'],
        },
        {
          '@type': 'Game',
          name: 'Algo',
          alternateName: ['Algo Board Game', 'アルゴ', '알고'],
        },
      ],
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#comparison-summary'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: m.inLanguage,
      mainEntity: m.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export function buildPuzzlesJsonLd(locale: SeoLocale = 'en') {
  const siteUrl = getSiteUrl();
  const org = buildOrganizationEntity(siteUrl);

  const puzzleMeta: Record<
    SeoLocale,
    {
      url: string;
      inLanguage: string;
      homeLabel: string;
      homeUrl: string;
      strategyLabel: string;
      strategyUrl: string;
      pageLabel: string;
      quizName: string;
      quizDescription: string;
      imageCaption: string;
      faqs: FaqItem[];
      questions: Array<{ name: string; answer: string }>;
    }
  > = {
    en: {
      url: `${siteUrl}/puzzles`,
      inLanguage: 'en',
      homeLabel: 'Lobby',
      homeUrl: `${siteUrl}/`,
      strategyLabel: 'Strategy',
      strategyUrl: `${siteUrl}/strategy`,
      pageLabel: 'Deduction Puzzles',
      quizName: '5 Da Vinci Code (Coda) Deduction Puzzles & Worked Logic Proofs',
      quizDescription:
        'Sharpen your Da Vinci Code (Coda / Algo) logic with 5 worked deduction scenarios: half-step tiebreakers, forced wildcards, cross-hand elimination, guess-vs-pass EV, and endgame missed-guess reads.',
      imageCaption: '5 Da Vinci Code Deduction Puzzles & Worked Logic Proofs',
      faqs: PUZZLES_FAQ_ITEMS_EN,
      questions: [
        {
          name: 'Puzzle 1 (Half-Step Tiebreaker): An opponent’s hidden Black tile sits between revealed Black 3 and revealed White 4, and you hold Black 4 in your own hand. What is it?',
          answer:
            'Between Black 3 and White 4, the only valid standard Black tile is Black 4 (since Black sits left of White on ties). Because you already hold Black 4, zero standard Black numbers fit — proving it is 100% the Black Wildcard (-).',
        },
        {
          name: 'Puzzle 2 (Impossible Bracket): An opponent’s hidden Black tile sits between revealed White 5 and revealed Black 6. What must it be?',
          answer:
            'Any standard Black tile right of White 5 must be 6 or higher, while any standard Black tile left of Black 6 must be 5 or lower. Zero standard numbers satisfy both bounds, so it is guaranteed to be the Black Wildcard (-).',
        },
        {
          name: 'Puzzle 3 (Single-Candidate Elimination): An opponent’s hidden White tile sits between revealed Black 7 and revealed White 9. You hold White 7, and both Wildcards (-) are already revealed. What is the hidden tile?',
          answer:
            'Standard White tiles between Black 7 and White 9 can only be White 7 or White 8. Since White 7 is in your hand and both wildcards are already revealed, the hidden tile is 100% White 8.',
        },
        {
          name: 'Puzzle 4 (Pass vs. Chain EV): After hitting 1 guess this turn, an opponent’s hidden White tile between White 2 and White 5 is a 50/50 between White 3 and White 4 (White Wildcard is already revealed), and your leftmost remaining hidden tile is central pivot Black 6. Should you chain or pass?',
          answer:
            'Pass immediately. Missing a chained follow-up guess reveals your leftmost remaining hidden tile; risking a central pivot like Black 6 on a 50/50 coin flip has negative expected value compared to locking in your lead.',
        },
        {
          name: 'Puzzle 5 (Negative Deduction): In a 2-player duel with both Wildcards (-) revealed, an opponent’s hidden Black tile sits between Black 1 and Black 4. You hold neither Black 2 nor Black 3, and last turn your opponent guessed your hidden Black tile as Black 2 and missed. Which tile should you call?',
          answer:
            'Call Black 3. Only Black 2 and Black 3 fit between Black 1 and Black 4, and rational players do not guess a same-color number they already hold — strongly indicating Black 2 is in the draw pile and the opponent’s slot is Black 3.',
        },
      ],
    },
    zh: {
      url: `${siteUrl}/zh/puzzles`,
      inLanguage: 'zh-CN',
      homeLabel: '中文首页',
      homeUrl: `${siteUrl}/zh`,
      strategyLabel: '进阶策略',
      strategyUrl: `${siteUrl}/zh/strategy`,
      pageLabel: '推理谜题练习',
      quizName: '《达芬奇密码》5 道实战推理练习题与逻辑证明',
      quizDescription:
        '精选 5 道数学严格唯一的《达芬奇密码》实战暗牌推理例题：涵盖同号黑左白右半格压缩、必中百搭识破、跨牌面排除法、连猜与收手期望以及残局负信息反推。',
      imageCaption: '《达芬奇密码》5 道实战逻辑推理谜题与证明',
      faqs: PUZZLES_FAQ_ITEMS_ZH,
      questions: [
        {
          name: '谜题 1（同号黑左白右半格压缩）：对手的暗黑牌夹在已公开的黑 3 与白 4 之间，且你手里握有黑 4，这张黑色暗牌是什么？',
          answer:
            '在黑 3 右侧且在白 4 左侧的普通黑牌只能是黑 4（同号黑在白左）。但因为黑 4 已在你自己手里，合法普通数字为 0 个，因此这张暗牌 100% 是黑色百搭牌（-）。',
        },
        {
          name: '谜题 2（不可能区间锁百搭）：对手的黑色暗牌位于已公开的白 5 与黑 6 之间，它一定是什么牌？',
          answer:
            '排在白 5 右侧的普通黑牌必须 ≥ 6，排在黑 6 左侧的普通黑牌必须 ≤ 5，二者矛盾，因此它必然是黑色百搭牌（-）。',
        },
        {
          name: '谜题 3（跨牌面排除法锁定唯一数）：对手的白色暗牌夹在黑 7 和白 9 之间，你手里握有白 7，且黑白两张百搭牌均已公开，这张白色暗牌是什么？',
          answer:
            '排在黑 7 右侧且在白 9 左侧的普通白牌只能是白 7 或白 8。由于白 7 已在你自己手里，且场上两张百搭牌均已公开，因此这张暗牌 100% 锁定为白 8。',
        },
        {
          name: '谜题 4（连猜与收手期望决策）：你本轮已猜中 1 张牌，对手白 2 与白 5 之间的白暗牌在白 3 与白 4 之间五五开（白百搭已公开），而你自己最左侧的剩余暗牌是中间枢纽牌黑 6，该继续连猜还是收手？',
          answer:
            '立刻收手。在在线版规则中，猜中第一手后继续连猜若失手会强制公开自己最左侧的剩余暗牌；为了五五开机会冒着公开中间枢纽牌黑 6、暴露整手牌结构的风险期望为负，果断收手锁定领先优势才是最优解。',
        },
        {
          name: '谜题 5（负信息反推）：2 人局残局，黑白百搭均已公开，对手暗黑牌夹在黑 1 与黑 4 之间，你手里没有黑 2 和黑 3，且对手上回合猜你的黑暗牌是黑 2 却猜错了，应该优先指认什么？',
          answer:
            '优先指认黑 3。黑 1 与黑 4 之间的普通黑牌只能是黑 2 或黑 3；理性玩家不会猜自己手里已经持有的同色数字，对手上回合猜你手里有黑 2，大概率说明黑 2 留在剩余牌堆中，因此对手该格极大概率是黑 3。',
        },
      ],
    },
    ko: {
      url: `${siteUrl}/ko/puzzles`,
      inLanguage: 'ko',
      homeLabel: '한국어 홈',
      homeUrl: `${siteUrl}/ko`,
      strategyLabel: '필승 전략',
      strategyUrl: `${siteUrl}/ko/strategy`,
      pageLabel: '추리 연습 문제',
      quizName: '다빈치코드 실전 추리 연습 문제 5선 & 논리 증명',
      quizDescription:
        '동수 흑좌·백우 반 칸 압축, 불가능 구간 조커 확정, 소거법 단일 해, 연속 추리 vs 패스 기대값, 역추론까지 5가지 다빈치 코드 실전 퍼즐을 직접 풀어 보세요.',
      imageCaption: '다빈치 코드 실전 추리 퍼즐 5선 및 논리 해설',
      faqs: PUZZLES_FAQ_ITEMS_KO,
      questions: [
        {
          name: '문제 1 (반 칸 경계 소거): 상대의 검은색 비공개 타일이 공개된 흑 3과 백 4 사이에 있고, 내 패에 흑 4가 있다면 이 타일은 무엇인가요?',
          answer:
            '흑 3 오른쪽이자 백 4 왼쪽에 들어갈 수 있는 일반 검은색 숫자는 동수 흑좌 규칙상 흑 4뿐입니다. 하지만 흑 4는 이미 내 패에 있으므로 가능한 일반 숫자가 0개이며, 100% 검은색 조커(-)입니다.',
        },
        {
          name: '문제 2 (불가능 구간 조커 확정): 상대의 검은색 비공개 타일이 공개된 백 5와 흑 6 사이에 놓여 있다면 반드시 무엇인가요?',
          answer:
            '백 5 오른쪽의 일반 검은색 타일은 6 이상이어야 하고, 흑 6 왼쪽의 타일은 5 이하여야 합니다. 두 조건을 동시에 만족하는 일반 숫자가 없으므로 100% 검은색 조커(-)입니다.',
        },
        {
          name: '문제 3 (단일 후보 소거): 상대의 흰색 비공개 타일이 흑 7과 백 9 사이에 있고, 내 패에 백 7이 있으며 양쪽 조커(-)가 모두 공개되었다면 정답은?',
          answer:
            '흑 7과 백 9 사이의 일반 흰색 숫자는 백 7 또는 백 8뿐입니다. 백 7은 내 손패에 있고 조커도 모두 공개되었으므로 100% 백 8입니다.',
        },
        {
          name: '문제 4 (연속 추리 vs 패스 기대값): 이번 턴에 1장을 맞힌 상태에서 상대의 백 2~백 5 사이 비공개 백 타일이 백 3/백 4 50:50이고(백 조커 공개 완료), 내 가장 왼쪽 남은 비공개 타일이 중앙 핵심 흑 6이라면 계속 추리해야 할까요?',
          answer:
            '즉시 패스해야 합니다. 연속 추리 실패 시 내 가장 왼쪽 비공개 타일이 강제 공개되므로, 50% 도박에 중앙 핵심 흑 6을 거는 것은 기대값이 마이너스입니다.',
        },
        {
          name: '문제 5 (역추론): 2인전 후반(양 조커 공개 완료), 상대의 검은색 비공개 타일이 흑 1과 흑 4 사이에 있고 내 패에는 흑 2·흑 3이 없으며, 상대가 지난 턴 내 검은색 타일을 흑 2로 불렀다 틀렸다면 무엇을 지목해야 할까요?',
          answer:
            '흑 3을 우선 지목하세요. 후보는 흑 2와 흑 3뿐이며 합리적 플레이어는 자기 패의 같은 색 숫자를 거의 부르지 않으므로, 흑 2는 더미에 남아 있고 상대 자리는 흑 3일 가능성이 압도적으로 높습니다.',
        },
      ],
    },
    ja: {
      url: `${siteUrl}/ja/puzzles`,
      inLanguage: 'ja',
      homeLabel: '日本語トップ',
      homeUrl: `${siteUrl}/ja`,
      strategyLabel: '必勝戦略',
      strategyUrl: `${siteUrl}/ja/strategy`,
      pageLabel: '推理パズル練習',
      quizName: 'アルゴ（ダ・ヴィンチ・コード）実戦推理パズル5問と論理証明',
      quizDescription:
        '同数字黒左・白右の半ステップ絞り込み、矛盾区間のジョーカー断定、既出消去、連続アタックvsステイ期待値、外れ宣言の逆推論を5問の詰み問題で実践学習。',
      imageCaption: 'アルゴ（ダ・ヴィンチ・コード）実戦推理パズル5問と解答証明',
      faqs: PUZZLES_FAQ_ITEMS_JA,
      questions: [
        {
          name: '問題1（半ステップ消去）：相手の黒の伏せカードが公開済みの黒3と白4の間にあり、自分の手札に黒4がある場合、この黒カードは何？',
          answer:
            '黒3の右かつ白4の左に入る通常黒カードは同数字黒左ルールにより黒4のみです。その黒4を自分が持っているため通常候補は0個となり、100%黒ジョーカー（-）と確定します。',
        },
        {
          name: '問題2（矛盾区間のジョーカー確定）：相手の黒の伏せカードが公開済みの白5と黒6の間に挟まれている場合、必ず何になる？',
          answer:
            '白5の右の通常黒カードは6以上、黒6の左のカードは5以下が必要で矛盾するため、100%黒ジョーカー（-）です。',
        },
        {
          name: '問題3（単一候補の消去法）：相手の白の伏せカードが黒7と白9の間にあり、自分が白7を持っていて両ジョーカー（-）も公開済みなら正解は？',
          answer:
            '黒7と白9の間に入る通常白カードは白7か白8のみ。白7は自分の手札にありジョーカーも出尽くしているため、100%白8と確定します。',
        },
        {
          name: '問題4（連続アタック vs ステイ期待値）：このターン1枚的中後、相手の白2〜白5の間の白伏せカードが白3・白4の二択（白ジョーカー公開済み）で、自分の最も左の伏せカードが中央アンカー黒6ならどうすべき？',
          answer:
            '即座にステイ（ターン終了）すべきです。連続アタック失敗時は自分の最も左の伏せカードが強制公開されるため、50%の賭けで中央要の黒6を晒すのは期待値がマイナスです。',
        },
        {
          name: '問題5（外れ宣言の逆推論）：2人戦終盤（両ジョーカー公開済み）、相手の黒伏せカードが黒1と黒4の間にあり自分は黒2・黒3を持たず、相手が前ターンこちらの黒を「黒2」と宣言して外した場合、何を狙うべき？',
          answer:
            '黒3を優先してアタックします。候補は黒2・黒3のみで、相手は自分の手札にある同色数字をまず宣言しないため、黒2は山札に残り相手スロットは黒3である確率が極めて高いからです。',
        },
      ],
    },
  };

  const p = puzzleMeta[locale];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: p.homeLabel, item: p.homeUrl },
        { '@type': 'ListItem', position: 2, name: p.strategyLabel, item: p.strategyUrl },
        { '@type': 'ListItem', position: 3, name: p.pageLabel, item: p.url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Quiz',
      name: p.quizName,
      description: p.quizDescription,
      url: p.url,
      image: buildImageObject(
        locale === 'en' ? `${siteUrl}/puzzles/opengraph-image` : `${siteUrl}/og/puzzles-${locale}.png`,
        p.imageCaption
      ),
      inLanguage: p.inLanguage,
      educationalLevel: 'Beginner to Advanced',
      about: {
        '@type': 'Thing',
        name: 'Da Vinci Code Board Game Deduction',
      },
      author: org,
      publisher: org,
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', '#puzzles-summary'],
      },
      hasPart: p.questions.map((q) => ({
        '@type': 'Question',
        eduQuestionType: 'Open',
        name: q.name,
        acceptedAnswer: {
          '@type': 'Answer',
          text: q.answer,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: p.inLanguage,
      mainEntity: p.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ];
}

export const SOLO_FAQ_ITEMS: Record<SeoLocale, FaqItem[]> = {
  en: [
    {
      question: 'Does the AI bot cheat or peek at my hidden tiles?',
      answer:
        'Never. The AI bot only sees its own hand, face-up tiles on the table, and public missed guesses. It solves brackets using the exact same ascending, Black-left-of-White, and elimination logic a human player uses.',
    },
    {
      question: 'Do I need an account to play Da Vinci Code single player vs AI?',
      answer:
        'No. Solo vs AI runs directly in your browser with zero sign-up or download. You can play 1v1, 1v2, or 1v3 immediately against Easy, Normal, or Hard bots.',
    },
    {
      question: 'Do solo practice matches count toward the global leaderboard?',
      answer:
        'No. Solo AI matches are strictly for practice and instant fun, keeping the /stats global leaderboard 100% pure for registered player-vs-player matches.',
    },
  ],
  zh: [
    {
      question: 'AI 机器人会作弊或偷看我的暗牌吗？',
      answer:
        '绝对不会。AI 只能读取自己的手牌、场上已公开的牌以及历史猜错记录，完全按照升序、同号黑左白右和排除法与你公平博弈。',
    },
    {
      question: '玩单人 AI 陪练需要注册账号吗？',
      answer:
        '完全不需要。单人模式在浏览器本地秒开，支持 1v1、1v2、1v3 与入门/标准/大师三档 AI 难度，无需登录即可直接开局。',
    },
    {
      question: '人机对战会影响全服胜率榜吗？',
      answer:
        '不会。单人 AI 陪练仅用于练手和随时开玩，不计入 /stats 全服胜率榜，保证排行榜 100% 为真人对局战绩。',
    },
  ],
  ko: [
    {
      question: 'AI 봇이 내 비공개 타일을 훔쳐보거나 치트를 쓰나요?',
      answer:
        '절대 아닙니다. AI는 자기 패, 공개된 타일, 과거 오답 기록만 보고 오름차순·동수 흑좌백우·소거법으로 인간과 똑같이 공정하게 추리합니다.',
    },
    {
      question: '다빈치코드 혼자하기(AI 대전)는 회원가입이 필요한가요?',
      answer:
        '아니요. 로그인이나 설치 없이 브라우저에서 즉시 1v1·1v2·1v3 및 초급/중급/고급 난이도로 플레이할 수 있습니다.',
    },
    {
      question: 'AI 연습 대국이 전체 승률 랭킹에 반영되나요?',
      answer:
        '아니요. 솔로 AI 모드는 연습 및 즉시 플레이 전용이며, /stats 전체 랭킹에는 정식 회원 간의 실시간 멀티플레이 전적만 집계됩니다.',
    },
  ],
  ja: [
    {
      question: 'AI（CPU）はプレイヤーの伏せカードを覗き見しますか？',
      answer:
        '一切しません。AIは自分の手札・場の公開カード・過去の外れ宣言のみを参照し、昇順・同数字の黒左白右・消去法だけで公平に推理します。',
    },
    {
      question: 'アルゴの一人プレイ（AI対戦）にアカウント登録は必要ですか？',
      answer:
        '不要です。登録もインストールもなしで、ブラウザからすぐに1対1・1対2・1対3および初級／中級／上級のCPU対戦を楽しめます。',
    },
    {
      question: 'AI対戦の勝敗はオンラインランキングに反映されますか？',
      answer:
        'いいえ。ソロAI対戦は練習・即プレイ専用で、/statsのランキングは登録プレイヤー同士の対人戦のみを集計します。',
    },
  ],
};

export function buildSoloJsonLd(locale: SeoLocale = 'en') {
  const siteUrl = getSiteUrl();
  const org = buildOrganizationEntity(siteUrl);

  const metaByLocale: Record<
    SeoLocale,
    {
      url: string;
      inLanguage: string;
      homeLabel: string;
      homeUrl: string;
      pageLabel: string;
      name: string;
      description: string;
    }
  > = {
    en: {
      url: `${siteUrl}/solo`,
      inLanguage: 'en',
      homeLabel: 'Lobby',
      homeUrl: `${siteUrl}/`,
      pageLabel: 'Solo vs AI',
      name: 'Da Vinci Code Single Player vs AI Bot (Free, No Sign-In)',
      description:
        'Play Da Vinci Code (Coda / Algo) single player online free against 1–3 fair logic AI bots in Easy, Normal, or Hard mode — 26 tiles with wildcards (-), instant start.',
    },
    zh: {
      url: `${siteUrl}/zh/solo`,
      inLanguage: 'zh-CN',
      homeLabel: '中文首页',
      homeUrl: `${siteUrl}/zh`,
      pageLabel: '单人 AI 陪练',
      name: '《达芬奇密码》单机人机对战（免登录免费玩）',
      description:
        '无需注册，3 秒开启《达芬奇密码》（Coda / Algo）单人 AI 陪练：1v1/1v2/1v3 与三档公平不作弊推理机器人，完整 26 张双百搭规则。',
    },
    ko: {
      url: `${siteUrl}/ko/solo`,
      inLanguage: 'ko',
      homeLabel: '한국어 홈',
      homeUrl: `${siteUrl}/ko`,
      pageLabel: '혼자하기 (AI 대전)',
      name: '다빈치코드 혼자하기 — 무료 AI 봇 대전 (로그인 불필요)',
      description:
        '회원가입 없이 바로 즐기는 다빈치코드(다빈치 코드 / Coda / Algo) 솔로 AI 대전: 1v1~1v3, 초급·중급·고급 공정 추리 봇과 26타일 조커 규칙 완벽 지원.',
    },
    ja: {
      url: `${siteUrl}/ja/solo`,
      inLanguage: 'ja',
      homeLabel: '日本語トップ',
      homeUrl: `${siteUrl}/ja`,
      pageLabel: '一人プレイ（AI対戦）',
      name: 'アルゴ（ダ・ヴィンチ・コード）一人プレイ無料AI対戦',
      description:
        '登録不要ですぐ遊べるアルゴ（Algo / ダ・ヴィンチ・コード）の一人用CPU対戦：1対1〜1対3・初級/中級/上級の公平な推理AI、全26枚ジョーカー対応。',
    },
  };

  const m = metaByLocale[locale];
  const faqs = SOLO_FAQ_ITEMS[locale];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: m.homeLabel, item: m.homeUrl },
        { '@type': 'ListItem', position: 2, name: m.pageLabel, item: m.url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'WebApplication'],
      name: m.name,
      url: m.url,
      description: m.description,
      inLanguage: m.inLanguage,
      isAccessibleForFree: true,
      playMode: 'SinglePlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      image: buildImageObject(`${siteUrl}/og/solo-${locale}.png`, m.name),
      publisher: org,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: m.inLanguage,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  ];
}

export function buildDailyJsonLd(locale: SeoLocale = 'en') {
  const siteUrl = getSiteUrl();
  const org = buildOrganizationEntity(siteUrl);

  const metaByLocale: Record<
    SeoLocale,
    {
      url: string;
      homeUrl: string;
      homeLabel: string;
      pageLabel: string;
      name: string;
      description: string;
      inLanguage: string;
    }
  > = {
    en: {
      url: `${siteUrl}/daily`,
      homeUrl: `${siteUrl}/`,
      homeLabel: 'Lobby',
      pageLabel: 'Daily Puzzle',
      name: 'Daily Da Vinci Code Deduction Puzzle',
      description:
        'A solver-verified 26-tile Da Vinci Code (Coda / Algo) logic puzzle refreshed daily at 00:00 UTC with one guaranteed unique solution, 3 tries, and streak tracking.',
      inLanguage: 'en',
    },
    zh: {
      url: `${siteUrl}/zh/daily`,
      homeUrl: `${siteUrl}/zh`,
      homeLabel: '中文首页',
      pageLabel: '每日一题',
      name: '《达芬奇密码》每日一题（唯一解推理挑战）',
      description:
        '每日 UTC 00:00 更新一道经 26 张双百搭穷举校验的唯一解推理题，3 次机会破译并分享连胜战绩。',
      inLanguage: 'zh-CN',
    },
    ko: {
      url: `${siteUrl}/ko/daily`,
      homeUrl: `${siteUrl}/ko`,
      homeLabel: '한국어 홈',
      pageLabel: '데일리 퍼즐',
      name: '다빈치코드 데일리 퍼즐 — 오늘의 유일해 추리',
      description:
        '매일 UTC 00:00 업데이트되는 26타일 쌍조커(-) 유일해 검증 추리 퍼즐. 3번의 기회와 연속 성공 기록 공유.',
      inLanguage: 'ko',
    },
    ja: {
      url: `${siteUrl}/ja/daily`,
      homeUrl: `${siteUrl}/ja`,
      homeLabel: '日本語トップ',
      pageLabel: 'デイリーパズル',
      name: 'アルゴ デイリーパズル — 今日の論理推理・一意解',
      description:
        '毎日UTC 00:00更新の全26枚ジョーカー(-)対応・一意解検証済み推理パズル。チャンス3回・連続達成記録シェア。',
      inLanguage: 'ja',
    },
  };

  const m = metaByLocale[locale];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: m.homeLabel, item: m.homeUrl },
        { '@type': 'ListItem', position: 2, name: m.pageLabel, item: m.url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': ['WebApplication', 'Game'],
      name: m.name,
      url: m.url,
      description: m.description,
      inLanguage: m.inLanguage,
      isAccessibleForFree: true,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      image: buildImageObject(`${siteUrl}/og/daily-${locale}.png`, m.name),
      publisher: org,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
    },
  ];
}

export function buildStatsJsonLd() {
  const siteUrl = getSiteUrl();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Lobby',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Stats & Leaderboard',
          item: `${siteUrl}/stats`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Da Vinci Code Online Global Win Rate Leaderboard & Player Stats',
      url: `${siteUrl}/stats`,
      description:
        'Explore live win-rate rankings, championship podium, recent match form, and personal match history on Da Vinci Code Online.',
      inLanguage: 'en',
    },
  ];
}

export const PUBLIC_INDEXABLE_ROUTE_PAIRS: Array<{
  enPath: string;
  zhPath: string;
  koPath: string;
  jaPath: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  enPriority: number;
  zhPriority: number;
  koPriority: number;
  jaPriority: number;
}> = [
  {
    enPath: '/',
    zhPath: '/zh',
    koPath: '/ko',
    jaPath: '/ja',
    changeFrequency: 'weekly',
    enPriority: 1.0,
    zhPriority: 0.95,
    koPriority: 0.95,
    jaPriority: 0.95,
  },
  {
    enPath: '/solo',
    zhPath: '/zh/solo',
    koPath: '/ko/solo',
    jaPath: '/ja/solo',
    changeFrequency: 'weekly',
    enPriority: 0.95,
    zhPriority: 0.9,
    koPriority: 0.9,
    jaPriority: 0.9,
  },
  {
    enPath: '/daily',
    zhPath: '/zh/daily',
    koPath: '/ko/daily',
    jaPath: '/ja/daily',
    changeFrequency: 'daily',
    enPriority: 0.9,
    zhPriority: 0.85,
    koPriority: 0.85,
    jaPriority: 0.85,
  },
  {
    enPath: '/rules',
    zhPath: '/zh/rules',
    koPath: '/ko/rules',
    jaPath: '/ja/rules',
    changeFrequency: 'monthly',
    enPriority: 0.9,
    zhPriority: 0.85,
    koPriority: 0.85,
    jaPriority: 0.85,
  },
  {
    enPath: '/strategy',
    zhPath: '/zh/strategy',
    koPath: '/ko/strategy',
    jaPath: '/ja/strategy',
    changeFrequency: 'monthly',
    enPriority: 0.9,
    zhPriority: 0.85,
    koPriority: 0.85,
    jaPriority: 0.85,
  },
  {
    enPath: '/coda-vs-algo',
    zhPath: '/zh/coda-vs-algo',
    koPath: '/ko/coda-vs-algo',
    jaPath: '/ja/coda-vs-algo',
    changeFrequency: 'monthly',
    enPriority: 0.85,
    zhPriority: 0.8,
    koPriority: 0.8,
    jaPriority: 0.8,
  },
  {
    enPath: '/puzzles',
    zhPath: '/zh/puzzles',
    koPath: '/ko/puzzles',
    jaPath: '/ja/puzzles',
    changeFrequency: 'monthly',
    enPriority: 0.85,
    zhPriority: 0.8,
    koPriority: 0.8,
    jaPriority: 0.8,
  },
];

export function buildSitemapEntries(siteUrl = getSiteUrl()): MetadataRoute.Sitemap {
  const contentLastMod = new Date(SITE_LAST_MODIFIED);
  const entries: MetadataRoute.Sitemap = [];

  for (const pair of PUBLIC_INDEXABLE_ROUTE_PAIRS) {
    const languages = buildHreflangAlternates(
      {
        enPath: pair.enPath,
        zhPath: pair.zhPath,
        koPath: pair.koPath,
        jaPath: pair.jaPath,
      },
      siteUrl
    );
    entries.push({
      url: languages.en,
      lastModified: contentLastMod,
      changeFrequency: pair.changeFrequency,
      priority: pair.enPriority,
      alternates: { languages },
    });
    entries.push({
      url: languages['zh-Hans'],
      lastModified: contentLastMod,
      changeFrequency: pair.changeFrequency,
      priority: pair.zhPriority,
      alternates: { languages },
    });
    entries.push({
      url: languages.ko,
      lastModified: contentLastMod,
      changeFrequency: pair.changeFrequency,
      priority: pair.koPriority,
      alternates: { languages },
    });
    entries.push({
      url: languages.ja,
      lastModified: contentLastMod,
      changeFrequency: pair.changeFrequency,
      priority: pair.jaPriority,
      alternates: { languages },
    });
  }

  return entries;
}

export function buildRobotsConfig(siteUrl = getSiteUrl()): MetadataRoute.Robots {
  const publicPaths = [
    ...PUBLIC_INDEXABLE_ROUTE_PAIRS.flatMap((p) => [p.enPath, p.zhPath, p.koPath, p.jaPath]),
    '/support',
    '/privacy',
    '/terms',
    '/copyright',
    '/llms.txt',
    '/llms-full.txt',
  ];
  const privatePaths = ['/api/', '/admin', '/room/'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: publicPaths,
        disallow: privatePaths,
      },
      // Explicitly welcome major global/CN/KR/JP search & AI answer/generative engines (SEO / GEO / AEO)
      {
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Bingbot',
          'DuckDuckBot',
          'DuckAssistBot',
          'Yeti',
          'Daum',
          'Daumoa',
          'Y!J-BRW',
          'Baiduspider',
          'Sogou web spider',
          '360Spider',
          'YisouSpider',
          'YandexBot',
          'Applebot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'GPTBot',
          'ClaudeBot',
          'Claude-SearchBot',
          'Claude-User',
          'Claude-Web',
          'PerplexityBot',
          'Perplexity-User',
          'Google-Extended',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'Meta-ExternalFetcher',
          'Amazonbot',
          'MistralAI-User',
          'Bytespider',
          'DeepSeekBot',
          'Kagibot',
          'YouBot',
          'cohere-ai',
          'AI2Bot',
          'CCBot',
          'ExaBot',
        ],
        allow: publicPaths,
        disallow: privatePaths,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
