import type { Metadata, MetadataRoute } from 'next';

export const SITE_NAME = 'Da Vinci Code Online';
export const SITE_BILINGUAL_NAME = 'Da Vinci Code Online · 达芬奇密码';
export const SITE_SHORT_NAME = 'Da Vinci Code';
export const SITE_PUBLISHED_DATE = '2026-12-24T00:00:00.000Z';
export const SITE_LAST_MODIFIED = '2026-12-25T12:00:00.000Z';
export const SITE_UPDATED_ISO_DATE = '2026-12-25';

export const SITE_DEFAULT_DESCRIPTION =
  'Play Da Vinci Code (Coda / Algo) online free — a 2–4 player black & white number deduction board game with 26 tiles, dual wildcards (-), and private setup.';

export const SITE_ZH_DESCRIPTION =
  '免费在线玩《达芬奇密码》（Da Vinci Code / Coda / Algo）2–4 人黑白数字推理桌游：完整 26 张双百搭牌、私密整牌、图解规则与攻略。';

export const SITE_KEYWORDS = [
  'Da Vinci Code board game',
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

export function buildHreflangAlternates(
  enPath: string,
  zhPath: string,
  origin?: string
): Record<'en' | 'zh-Hans' | 'zh-CN' | 'x-default', string> {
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
    'x-default': format(enPath),
  };
}

export interface PageMetadataOptions {
  title: Metadata['title'];
  description: string;
  path: string;
  enPath?: string;
  zhPath?: string;
  locale?: 'en' | 'zh';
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
    enPath && zhPath ? buildHreflangAlternates(enPath, zhPath) : undefined;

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

  const openGraph: Metadata['openGraph'] =
    ogType === 'article'
      ? {
          type: 'article',
          locale: locale === 'zh' ? 'zh_CN' : 'en_US',
          alternateLocale: locale === 'zh' ? ['en_US'] : ['zh_CN'],
          siteName: SITE_BILINGUAL_NAME,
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
          locale: locale === 'zh' ? 'zh_CN' : 'en_US',
          alternateLocale: locale === 'zh' ? ['en_US'] : ['zh_CN'],
          siteName: SITE_BILINGUAL_NAME,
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

export function buildOrganizationEntity(siteUrl = getSiteUrl()) {
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    alternateName: SITE_BILINGUAL_NAME,
    url: `${siteUrl}/`,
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
        'Davinci Code Game',
        'Da Vinci Code Board Game Online',
        'Coda Board Game Online',
        'Algo Board Game',
        '达芬奇密码在线版',
        '达芬奇密码桌游',
      ],
      url: `${siteUrl}/`,
      inLanguage: ['en', 'zh-CN'],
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
        'Davinci Code Game',
        'Coda',
        'Alga Coda',
        'Algo',
        '达芬奇密码',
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
      inLanguage: ['en', 'zh-CN'],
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
        'Bilingual English & Chinese interface, light & dark tabletop themes, and mobile-first layout',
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
        `${siteUrl}/opengraph-image`,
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
        `${siteUrl}/rules/opengraph-image`,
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
        `${siteUrl}/strategy/opengraph-image`,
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

export function buildComparisonJsonLd(locale: 'en' | 'zh' = 'en') {
  const siteUrl = getSiteUrl();
  const isZh = locale === 'zh';
  const url = isZh ? `${siteUrl}/zh/coda-vs-algo` : `${siteUrl}/coda-vs-algo`;
  const org = buildOrganizationEntity(siteUrl);
  const faqs = isZh ? COMPARISON_FAQ_ITEMS_ZH : COMPARISON_FAQ_ITEMS_EN;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '中文首页' : 'Lobby',
          item: isZh ? `${siteUrl}/zh` : `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: isZh ? '完整规则' : 'Rules & FAQ',
          item: isZh ? `${siteUrl}/zh/rules` : `${siteUrl}/rules`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Da Vinci Code vs Coda vs Algo',
          item: url,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: isZh
        ? '《达芬奇密码》与 Coda、Algo 版本全对比：牌组差异与在线版规则说明'
        : 'Da Vinci Code vs Coda vs Algo: Editions, Wildcard Rules & Online Comparison',
      description: isZh
        ? '一文看懂《达芬奇密码》、欧美 Coda 与日本原版 Algo 的关系、24 张与 26 张双百搭规则差异，以及在线版私密整牌优势。'
        : 'Are Da Vinci Code, Coda, and Algo the same board game? Compare all editions, 24-tile vs 26-tile wildcard decks, tiebreaker conventions, and online multiplayer.',
      url,
      image: buildImageObject(
        `${siteUrl}/coda-vs-algo/opengraph-image`,
        isZh
          ? '《达芬奇密码》、Coda 与 Algo 版本与 26 张百搭规则对比'
          : 'Da Vinci Code vs Coda vs Algo — Editions, 24 vs 26 Tiles & Online Comparison'
      ),
      inLanguage: isZh ? 'zh-CN' : 'en',
      datePublished: SITE_PUBLISHED_DATE,
      dateModified: SITE_LAST_MODIFIED,
      author: org,
      publisher: org,
      mainEntityOfPage: url,
      about: [
        {
          '@type': 'Game',
          name: 'The Da Vinci Code Game',
          alternateName: ['Da Vinci Code Board Game', '达芬奇密码桌游'],
        },
        {
          '@type': 'Game',
          name: 'Coda',
          alternateName: ['Alga Coda', 'Winning Moves Coda'],
        },
        {
          '@type': 'Game',
          name: 'Algo',
          alternateName: ['Algo Board Game', 'アルゴ'],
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
      inLanguage: isZh ? 'zh-CN' : 'en',
      mainEntity: faqs.map((item) => ({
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

export function buildPuzzlesJsonLd(locale: 'en' | 'zh' = 'en') {
  const siteUrl = getSiteUrl();
  const isZh = locale === 'zh';
  const url = isZh ? `${siteUrl}/zh/puzzles` : `${siteUrl}/puzzles`;
  const org = buildOrganizationEntity(siteUrl);
  const faqs = isZh ? PUZZLES_FAQ_ITEMS_ZH : PUZZLES_FAQ_ITEMS_EN;

  const quizQuestions = isZh
    ? [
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
      ]
    : [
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
      ];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '中文首页' : 'Lobby',
          item: isZh ? `${siteUrl}/zh` : `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: isZh ? '进阶策略' : 'Strategy',
          item: isZh ? `${siteUrl}/zh/strategy` : `${siteUrl}/strategy`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: isZh ? '推理谜题练习' : 'Deduction Puzzles',
          item: url,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Quiz',
      name: isZh
        ? '《达芬奇密码》5 道实战推理练习题与逻辑证明'
        : '5 Da Vinci Code (Coda) Deduction Puzzles & Worked Logic Proofs',
      description: isZh
        ? '精选 5 道数学严格唯一的《达芬奇密码》实战暗牌推理例题：涵盖同号黑左白右半格压缩、必中百搭识破、跨牌面排除法、连猜与收手期望以及残局负信息反推。'
        : 'Sharpen your Da Vinci Code (Coda / Algo) logic with 5 worked deduction scenarios: half-step tiebreakers, forced wildcards, cross-hand elimination, guess-vs-pass EV, and endgame missed-guess reads.',
      url,
      image: buildImageObject(
        `${siteUrl}/puzzles/opengraph-image`,
        isZh
          ? '《达芬奇密码》5 道实战逻辑推理谜题与证明'
          : '5 Da Vinci Code Deduction Puzzles & Worked Logic Proofs'
      ),
      inLanguage: isZh ? 'zh-CN' : 'en',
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
      hasPart: quizQuestions.map((q) => ({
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
      inLanguage: isZh ? 'zh-CN' : 'en',
      mainEntity: faqs.map((item) => ({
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
  changeFrequency: 'weekly' | 'monthly';
  enPriority: number;
  zhPriority: number;
}> = [
  {
    enPath: '/',
    zhPath: '/zh',
    changeFrequency: 'weekly',
    enPriority: 1.0,
    zhPriority: 0.95,
  },
  {
    enPath: '/rules',
    zhPath: '/zh/rules',
    changeFrequency: 'monthly',
    enPriority: 0.9,
    zhPriority: 0.85,
  },
  {
    enPath: '/strategy',
    zhPath: '/zh/strategy',
    changeFrequency: 'monthly',
    enPriority: 0.9,
    zhPriority: 0.85,
  },
  {
    enPath: '/coda-vs-algo',
    zhPath: '/zh/coda-vs-algo',
    changeFrequency: 'monthly',
    enPriority: 0.85,
    zhPriority: 0.8,
  },
  {
    enPath: '/puzzles',
    zhPath: '/zh/puzzles',
    changeFrequency: 'monthly',
    enPriority: 0.85,
    zhPriority: 0.8,
  },
];

export function buildSitemapEntries(siteUrl = getSiteUrl()): MetadataRoute.Sitemap {
  const contentLastMod = new Date(SITE_LAST_MODIFIED);
  const entries: MetadataRoute.Sitemap = [];

  for (const pair of PUBLIC_INDEXABLE_ROUTE_PAIRS) {
    const languages = buildHreflangAlternates(pair.enPath, pair.zhPath, siteUrl);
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
  }

  return entries;
}

export function buildRobotsConfig(siteUrl = getSiteUrl()): MetadataRoute.Robots {
  const publicPaths = [
    ...PUBLIC_INDEXABLE_ROUTE_PAIRS.flatMap((p) => [p.enPath, p.zhPath]),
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
      // Explicitly welcome major global/Chinese search & AI answer/generative engines (SEO / GEO / AEO)
      {
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Bingbot',
          'DuckDuckBot',
          'DuckAssistBot',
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
