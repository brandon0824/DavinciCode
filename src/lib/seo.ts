export const SITE_NAME = '达芬奇密码 · Da Vinci Code';
export const SITE_SHORT_NAME = '达芬奇密码';
export const SITE_DEFAULT_DESCRIPTION =
  '免费在线多人《达芬奇密码》（Da Vinci Code / Coda）数字暗牌推理桌游。支持 2-4 人实时同桌竞技，完整还原黑白 0-11 数字牌与双百搭牌（-）规则、私密开局整牌、全服胜率排行与移动端适配。';

export const SITE_KEYWORDS = [
  '达芬奇密码',
  '达芬奇密码在线玩',
  '达芬奇密码桌游',
  '达芬奇密码网页版',
  '达芬奇密码规则',
  '达芬奇密码百搭牌',
  'Da Vinci Code board game',
  'Da Vinci Code online',
  'Coda board game',
  '数字推理桌游',
  '多人在线桌游',
  '黑白密码桌游',
];

const FALLBACK_SITE_URL = 'http://localhost:60824';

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
];

export function buildHomeJsonLd() {
  const siteUrl = getSiteUrl();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: SITE_NAME,
      alternateName: ['达芬奇密码在线版', 'Da Vinci Code Online', 'Coda Board Game Online'],
      url: `${siteUrl}/`,
      inLanguage: ['zh-CN', 'en'],
      description: SITE_DEFAULT_DESCRIPTION,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      '@id': `${siteUrl}/#game`,
      name: SITE_NAME,
      alternateName: ['达芬奇密码桌游', 'Da Vinci Code', 'Coda'],
      url: `${siteUrl}/`,
      description: SITE_DEFAULT_DESCRIPTION,
      inLanguage: ['zh-CN', 'en'],
      genre: ['Board Game', 'Deduction Game', 'Puzzle', 'Strategy', '逻辑推理桌游'],
      playMode: 'MultiPlayer',
      applicationCategory: 'GameApplication',
      operatingSystem: 'Web Browser (iOS, Android, macOS, Windows)',
      gamePlatform: ['Web Browser', 'Mobile Web', 'Desktop Web'],
      numberOfPlayers: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 4,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CNY',
        availability: 'https://schema.org/InStock',
      },
      featureList: [
        '2至4人实时在线多人对战（SSE即时同步）',
        '完整26张牌组：黑白0-11与黑白双百搭牌（-）',
        '开局私密整牌防信息泄露机制',
        '个人对战历史与全服胜率排行榜',
        '深浅双主题物理3D立牌与移动端适配',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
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

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: '首页大厅',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '游戏规则与常见问题',
          item: rulesUrl,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: '如何玩《达芬奇密码》（Da Vinci Code）桌游',
      description:
        '3 分钟掌握经典 2-4 人黑白数字暗牌推理桌游《达芬奇密码》的完整开局、排序、摸牌、猜牌与百搭牌规则。',
      totalTime: 'PT10M',
      inLanguage: 'zh-CN',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: '发牌与私密整牌',
          text: '2-3 人局每人起手 4 张牌，4 人局每人起手 3 张牌。普通数字牌按 0-11 升序由左至右排列，同数字黑牌在白牌左侧；若抽中百搭牌（-），私密插入任意缝隙后确认就绪。',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: '选择黑白牌堆摸牌',
          text: '轮到你的回合时，先从黑色或白色公共牌堆任选摸取 1 张暗牌并自动归位（百搭牌可自由选位）。若牌堆已空则直接进入猜牌阶段。',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: '指认对手暗牌并猜测数字',
          text: '结合场上已公开的牌面、左右顺序与黑左白右规则，点击任意对手的 1 张暗牌，猜测其数值（0-11 或百搭牌 -）。',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: '连猜追击或主动收手',
          text: '猜中后对手该牌立即公开，你可选择继续猜下一张暗牌扩大战果，或点击收手结束回合保住新牌；若猜错，则强制公开自己本轮刚摸的牌并结束回合。',
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: '淘汰与决出胜者',
          text: '手牌全部被公开或主动认输的玩家出局。最后唯一仍保有暗牌的玩家赢得本局胜利，结算弹窗将全量揭晓所有人的底牌与击杀统计。',
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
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
          name: '首页大厅',
          item: `${siteUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '战绩与全服胜率排行榜',
          item: `${siteUrl}/stats`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '达芬奇密码全服胜率排行榜与个人战绩',
      url: `${siteUrl}/stats`,
      description: '查看《达芬奇密码》在线版全服玩家胜率排名、三阶冠军领奖台与个人历史对战明细。',
      inLanguage: 'zh-CN',
    },
  ];
}
