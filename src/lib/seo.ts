export const SITE_NAME = 'Da Vinci Code Online';
export const SITE_BILINGUAL_NAME = 'Da Vinci Code Online · 达芬奇密码';
export const SITE_SHORT_NAME = 'Da Vinci Code';
export const SITE_LAST_MODIFIED = '2026-12-25T00:00:00.000Z';

export const SITE_DEFAULT_DESCRIPTION =
  'Play Da Vinci Code (Coda / Algo) online free — a real-time 2–4 player black & white number deduction board game with 0–11 tiles, dual wildcards (-), private setup, strategy guides, and global rankings.';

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
  '达芬奇密码',
  '达芬奇密码在线玩',
  '达芬奇密码桌游',
  '达芬奇密码规则',
  '达芬奇密码技巧',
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
  return normalized === '/' ? `${base}/` : `${base}${normalized}`;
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
      '猜对时对手该张暗牌会被公开，你可以选择继续追击猜其他暗牌，或主动收手结束回合；猜错时作为惩罚，你本轮刚摸到的新牌必须强制公开并立即结束回合。',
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
      'Keep guessing only when the target tile has a 100% forced value (or at least 50%+ confidence when you just drew an extreme tile like 0 or 11 whose reveal gives opponents little bracket leverage). Pass immediately when your newly drawn tile is a high-value middle number (like 5, 6, or 7) that would split your own hand wide open if exposed.',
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
      '只有当下一张目标牌几乎 100% 锁定（或你本轮刚摸的牌是 0、11 这类即使公开也不太影响区间切割的边缘牌）时才建议追击；如果你刚摸的是 5、6、7 这类一旦暴露就会把你整手牌腰斩的中间牌，猜中一手后立刻收手往往期望更高。',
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

export function buildHomeJsonLd() {
  const siteUrl = getSiteUrl();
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
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: SITE_NAME,
      url: `${siteUrl}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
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
      image: `${siteUrl}/opengraph-image`,
      description: SITE_DEFAULT_DESCRIPTION,
      inLanguage: ['en', 'zh-CN'],
      isAccessibleForFree: true,
      genre: ['Board Game', 'Deduction Game', 'Logic Puzzle', 'Strategy', 'Tabletop'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any (iOS, Android, macOS, Windows Web Browser)',
      browserRequirements: 'Requires JavaScript and modern web browser',
      gamePlatform: ['Web Browser', 'Mobile Web', 'Desktop Web'],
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
        'Global win-rate leaderboard, championship podium, and personal match history',
        'Bilingual English & Chinese interface, light & dark tabletop themes, and mobile-first layout',
      ],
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

export function buildRulesJsonLd() {
  const siteUrl = getSiteUrl();
  const rulesUrl = `${siteUrl}/rules`;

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
      image: `${siteUrl}/opengraph-image`,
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
          url: `${rulesUrl}#steps-heading`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Draw from the Black or White Deck',
          text: 'On your turn, draw 1 hidden tile from either the Black or White pile. Standard tiles insert automatically into ascending order, while wildcards can be placed in any slot. If both decks are empty, skip straight to guessing.',
          url: `${rulesUrl}#steps-heading`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Target and Guess an Opponent’s Hidden Tile',
          text: 'Use revealed tiles, ascending brackets, and the Black-left-of-White tiebreaker to click any opponent’s hidden tile and call out its value (0–11 or Wildcard -).',
          url: `${rulesUrl}#steps-heading`,
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Chain Guesses or Pass Safely',
          text: 'A correct guess flips the opponent’s tile face-up and lets you either chain another guess or pass to end your turn safely. A wrong guess forces you to reveal the tile you just drew and ends your turn immediately.',
          url: `${rulesUrl}#steps-heading`,
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'Elimination & Victory',
          text: 'Once all of a player’s tiles are revealed (or they surrender), they are eliminated. The last survivor holding at least one hidden tile wins the match.',
          url: `${rulesUrl}#steps-heading`,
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

export function buildStrategyJsonLd() {
  const siteUrl = getSiteUrl();
  const strategyUrl = `${siteUrl}/strategy`;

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
        'Master Da Vinci Code (Coda / Algo) with practical opening heuristics, Black vs White draw math, when to chain guesses or pass, and wildcard bluffing & detection.',
      url: strategyUrl,
      image: `${siteUrl}/opengraph-image`,
      inLanguage: 'en',
      datePublished: SITE_LAST_MODIFIED,
      dateModified: SITE_LAST_MODIFIED,
      author: {
        '@id': `${siteUrl}/#organization`,
      },
      publisher: {
        '@id': `${siteUrl}/#organization`,
      },
      mainEntityOfPage: strategyUrl,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['article h1', 'article p', '#tactics-heading'],
      },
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
