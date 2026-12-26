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
  PUZZLES_FAQ_ITEMS_ZH,
  SITE_UPDATED_ISO_DATE,
} from '@/lib/seo';
import { type Locale, useLanguage } from '@/lib/i18n';

interface PuzzlesClientProps {
  forcedLocale?: Locale;
}

interface PuzzleTileSpec {
  color: 'black' | 'white';
  value: number;
  hidden?: boolean;
  highlight?: boolean;
}

interface DeductionPuzzle {
  id: string;
  difficultyEn: string;
  difficultyZh: string;
  titleEn: string;
  titleZh: string;
  rack: PuzzleTileSpec[];
  clueEn: string;
  clueZh: string;
  questionEn: string;
  questionZh: string;
  answerEn: string;
  answerZh: string;
  proofEn: string;
  proofZh: string;
}

const PUZZLES: DeductionPuzzle[] = [
  {
    id: 'puzzle-1',
    difficultyEn: 'Beginner · Half-Step Tiebreaker',
    difficultyZh: '入门 · 同号黑左白右半格压缩',
    titleEn: 'Puzzle 1: The Vanishing Black 4',
    titleZh: '谜题 1：消失的黑 4',
    rack: [
      { color: 'black', value: 3 },
      { color: 'black', value: -1, hidden: true, highlight: true },
      { color: 'white', value: 4 },
      { color: 'white', value: 8 },
    ],
    clueEn: 'Known fact: You already hold Black 4 in your own hidden hand.',
    clueZh: '已知条件：你自己的手牌里已经握着「黑 4」。',
    questionEn: 'What is the highlighted hidden Black tile in Slot #2?',
    questionZh: '对手第 2 格高亮的黑色暗牌究竟是什么？',
    answerEn: '100% Black Wildcard (-)',
    answerZh: '100% 是黑色百搭牌（-）',
    proofEn:
      'Any standard Black tile to the right of Black 3 must be ≥ 4. Any standard Black tile to the left of White 4 must be ≤ 4 (because Black sits left of White on equal numbers). Therefore Black 4 is the ONLY legal standard number in that bracket. Since you already hold Black 4 in your hand, zero standard numbers fit — proving Slot #2 is guaranteed to be the Black Wildcard (-).',
    proofZh:
      '排在黑 3 右侧的普通黑牌必须 ≥ 4；排在白 4 左侧的普通黑牌必须 ≤ 4（因同数字黑在白左）。所以这个缝隙里唯一合法的普通黑牌就是「黑 4」。但黑 4 已经在你自己手里，合法普通数归零——因此第 2 格 100% 是黑色百搭牌（-）！',
  },
  {
    id: 'puzzle-2',
    difficultyEn: 'Intermediate · Zero-Candidate Bracket',
    difficultyZh: '进阶 · 不可能区间锁百搭',
    titleEn: 'Puzzle 2: The Impossible Gap Between White 5 and Black 6',
    titleZh: '谜题 2：白 5 与黑 6 之间的不可能缝隙',
    rack: [
      { color: 'black', value: 5 },
      { color: 'white', value: 5 },
      { color: 'black', value: -1, hidden: true, highlight: true },
      { color: 'black', value: 6 },
    ],
    clueEn: 'Known fact: You do not need to see any other tiles on the table.',
    clueZh: '已知条件：甚至不需要看自己手牌或场上其他任何牌。',
    questionEn: 'What must the hidden Black tile in Slot #3 be?',
    questionZh: '第 3 格这张黑色暗牌必然是什么牌？',
    answerEn: '100% Black Wildcard (-)',
    answerZh: '100% 是黑色百搭牌（-）',
    proofEn:
      'Because Black ranks strictly lower than White on ties, Black 5 must sit left of White 5 — meaning any standard Black tile to the right of White 5 must be ≥ 6. Meanwhile, sitting to the left of Black 6 requires a standard Black tile to be ≤ 5. No standard integer is both ≥ 6 and ≤ 5, so Slot #3 is mathematically forced to be the Black Wildcard (-).',
    proofZh:
      '由于同号黑左白右，黑 5 只能排在白 5 左侧，所以排在白 5 右侧的普通黑牌必须 ≥ 6；但它同时又位于黑 6 左侧，要求普通黑牌必须 ≤ 5。没有任何普通数字能同时满足这两个不等式，因此第 3 格必然是黑色百搭牌（-）。',
  },
  {
    id: 'puzzle-3',
    difficultyEn: 'Intermediate · Cross-Hand Elimination',
    difficultyZh: '进阶 · 跨手牌排除锁定唯一数',
    titleEn: 'Puzzle 3: Collapsing a 2-Number White Bracket',
    titleZh: '谜题 3：排除法锁定唯一白牌',
    rack: [
      { color: 'black', value: 7 },
      { color: 'white', value: 8, hidden: true, highlight: true },
      { color: 'white', value: 9 },
    ],
    clueEn: 'Known facts: You hold White 7 in your hand, and both Wildcards (Black - and White -) are already revealed on the board.',
    clueZh: '已知条件：你手里握有「白 7」，且场上黑白两张百搭牌（-）均已公开。',
    questionEn: 'What is the hidden White tile in Slot #2?',
    questionZh: '第 2 格这张白色暗牌可以 100% 锁定为哪张牌？',
    answerEn: '100% White 8',
    answerZh: '100% 锁定为白 8',
    proofEn:
      'A standard White tile to the right of Black 7 can be ≥ 7 (since Black 7 < White 7), and sitting left of White 9 forces it to be ≤ 8. That leaves only two candidates: White 7 or White 8. Because you hold White 7 and both wildcards are already revealed, Slot #2 is 100% White 8.',
    proofZh:
      '排在黑 7 右侧的普通白牌可以是 ≥ 7（同号黑左白右，白 7 允许在黑 7 右侧），且位于白 9 左侧必须 ≤ 8，因此候选仅剩「白 7」与「白 8」。由于白 7 在你手里且两张百搭牌都已公开，第 2 格 100% 是白 8。',
  },
  {
    id: 'puzzle-4',
    difficultyEn: 'Strategy · Expected Value (EV)',
    difficultyZh: '策略 · 连猜与收手期望决策',
    titleEn: 'Puzzle 4: Chain a 50/50 Guess or Pass?',
    titleZh: '谜题 4：五五开机会，该追击连猜还是立刻收手？',
    rack: [
      { color: 'white', value: 2 },
      { color: 'white', value: 3, hidden: true, highlight: true },
      { color: 'white', value: 5 },
    ],
    clueEn:
      'Situation: You already hit 1 guess this turn. The White Wildcard (-) is already revealed, leaving White 3 and White 4 as a pure 50/50 coin flip. Your own leftmost remaining hidden tile is central pivot Black 6.',
    clueZh:
      '局势：你本轮已经猜中 1 张牌。白色百搭牌（-）已公开，因此白 3 与白 4 是纯 50% 对 50% 猜测；而你自己最左侧的剩余暗牌正是中间枢纽牌「黑 6」。',
    questionEn: 'Should you chain a guess on Slot #2 or pass to end your turn?',
    questionZh: '此时应该继续连猜第 2 格，还是立刻点击「收手结束回合」？',
    answerEn: 'Pass immediately — protect your leftmost hidden Black 6',
    answerZh: '立刻收手——保护最左侧剩余暗牌「黑 6」',
    proofEn:
      'In Da Vinci Code Online, missing a chained follow-up guess after an earlier hit forces you to reveal your leftmost remaining hidden tile. Middle numbers (4, 5, 6, 7) are high-leverage anchors: exposing Black 6 splits your remaining hand for every rival at the table. Risking a central pivot on a 50% coin flip has negative expected value — pass safely and lock in your lead; only chase 50/50 chains when your leftmost hidden tile is a low-risk edge (0 or 1).',
    proofZh:
      '在在线版规则中，猜中第一手后继续连猜若失手，会强制公开你自己最左侧的剩余暗牌。4、5、6、7 是高价值中间枢纽：一旦暴露「黑 6」，你的整排暗牌区间会被立刻腰斩。为了一次五五开连猜冒暴露黑 6 的风险期望为负，果断收手锁定胜果才是最优解；只有当你最左侧暗牌是 0、1 这类低风险边缘牌时，才值得适度博高风险连猜。',
  },
  {
    id: 'puzzle-5',
    difficultyEn: 'Advanced · Negative Deduction',
    difficultyZh: '高阶 · 从对手猜错记录反向读牌',
    titleEn: 'Puzzle 5: Reading an Opponent’s Missed Guess',
    titleZh: '谜题 5：利用对手猜错记录反推最优选',
    rack: [
      { color: 'black', value: 1 },
      { color: 'black', value: 3, hidden: true, highlight: true },
      { color: 'black', value: 4 },
    ],
    clueEn:
      'Situation: 2-player duel with 2 tiles left in the Black draw pile and both Wildcards (-) already revealed. Neither Black 2 nor Black 3 is in your hand. One turn ago, your opponent guessed YOUR hidden Black tile as Black 2 — and missed.',
    clueZh:
      '局势：2 人对局，黑牌堆还余 2 张，两张百搭牌（-）均已公开。你手里既没有黑 2 也没有黑 3。上一回合，对手猜你的某张黑色暗牌是「黑 2」却猜错了。',
    questionEn: 'Between Black 2 and Black 3, which tile should you call on Slot #2?',
    questionZh: '在黑 2 和黑 3 之间，你应该优先指认对手第 2 格是什么？',
    answerEn: 'Call Black 3 (Black 2 is in the draw pile)',
    answerZh: '果断指认「黑 3」（黑 2 在牌堆里）',
    proofEn:
      'Between Black 1 and Black 4, the only standard Black candidates are Black 2 and Black 3. Players almost never guess a same-color number they already hold in their own rack: if your opponent held Black 2, they would know you could not have Black 2 and would never waste a guess calling it. Therefore your opponent does not hold Black 2 (it remains in the draw pile), leaving Black 3 as the overwhelmingly favored call.',
    proofZh:
      '夹在黑 1 与黑 4 之间的普通黑牌只能是黑 2 或黑 3。理性玩家绝不会去猜自己手里已经握着的同色数字——对手上回合敢猜你手里有「黑 2」，几乎直接排除了对手自己持有黑 2 的可能（黑 2 留在剩余牌堆中），因此对手第 2 格极大概率就是「黑 3」。',
  },
];

export default function PuzzlesClient({ forcedLocale }: PuzzlesClientProps) {
  const { isEn: contextIsEn, setLang } = useLanguage();
  const isEn = forcedLocale ? forcedLocale === 'en' : contextIsEn;
  const isZhRoute = forcedLocale === 'zh';
  const prefix = isZhRoute ? '/zh' : '';

  useEffect(() => {
    if (forcedLocale) {
      document.documentElement.lang = forcedLocale === 'zh' ? 'zh-CN' : 'en';
    }
  }, [forcedLocale]);

  const faqs = isEn ? PUZZLES_FAQ_ITEMS_EN : PUZZLES_FAQ_ITEMS_ZH;

  return (
    <div
      lang={isEn ? 'en' : 'zh-CN'}
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href={isZhRoute ? '/zh' : '/'}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors shrink-0"
              aria-label={isEn ? 'Back to Lobby' : '返回首页'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Lobby' : isZhRoute ? '中文首页' : '返回大厅'}</span>
            </Link>
            <div className="flex items-center gap-2 min-w-0">
              <BrandMark className="w-7 h-7 shrink-0" />
              <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-foreground truncate">
                {isEn ? 'Da Vinci Code Puzzles' : '达芬奇密码推理题库'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href={`${prefix}/rules`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <BookOpen className="w-4 h-4 text-jade" />
              <span>{isEn ? 'Rules' : '规则'}</span>
            </Link>
            <Link
              href={`${prefix}/strategy`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-foreground transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Strategy' : '攻略'}</span>
            </Link>
            <LanguageToggleButton
              compact
              forcedLocale={forcedLocale}
              switchHref={isZhRoute ? '/puzzles' : '/zh/puzzles'}
            />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Visible Breadcrumb */}
        <nav aria-label={isEn ? 'Breadcrumb' : '面包屑导航'} className="text-xs sm:text-[13px] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={isZhRoute ? '/zh' : '/'} className="hover:text-foreground transition-colors">
                {isEn ? 'Lobby' : '中文首页'}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <Link href={`${prefix}/strategy`} className="hover:text-foreground transition-colors">
                {isEn ? 'Strategy' : '进阶策略'}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li aria-current="page" className="font-semibold text-foreground">
              {isEn ? 'Deduction Puzzles' : '推理谜题练习'}
            </li>
          </ol>
        </nav>

        {/* Direct-Answer Hero */}
        <article className="space-y-4 border-b border-border/70 pb-7">
          <div className="text-xs text-muted-foreground">
            <time dateTime={SITE_UPDATED_ISO_DATE}>
              {isEn ? 'Updated Dec 25, 2026 · 5 Worked Logic Scenarios' : '更新于 2026 年 12 月 25 日 · 5 道实战推演例题'}
            </time>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-foreground leading-[1.14]">
            {isEn
              ? '5 Da Vinci Code (Coda) Deduction Puzzles & Logic Proofs'
              : '《达芬奇密码》5 道实战推理练习题与严谨逻辑证明'}
          </h1>
          <p id="puzzles-summary" className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-[65ch]">
            {isEn ? (
              <>
                Test your real-match reading speed across 5 realistic{' '}
                <strong className="text-foreground">Da Vinci Code (Coda / Algo)</strong> tile
                racks — covering half-step Black/White tiebreakers, guaranteed Wildcard (-) proofs,
                cross-hand elimination, pass-vs-chain expected value, and negative deduction. Expand
                any card to check the exact step-by-step proof.
              </>
            ) : (
              <>
                通过 5 道贴近真实对局的《达芬奇密码》（Coda / Algo）推理谜题，系统训练半格边界压缩、必中百搭牌识破、跨手牌排除、连猜与收手期望以及负信息反推。点击每道题下方的答案栏即可展开完整逻辑证明。
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/"
              onClick={isZhRoute ? () => setLang('zh') : undefined}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
            >
              <span>{isEn ? 'Apply These Skills Live' : '去实战房间检验水平'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`${prefix}/strategy`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Compass className="w-4 h-4 text-brass" />
              <span>{isEn ? 'Read Full Strategy Guide' : '查看完整策略攻略'}</span>
            </Link>
            <Link
              href={`${prefix}/coda-vs-algo`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
            >
              <Scale className="w-4 h-4 text-muted-foreground" />
              <span>{isEn ? 'Coda vs Algo' : '版本对比'}</span>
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
            <span>{isEn ? 'Worked Deduction Scenarios' : '5 道实战牌面推演'}</span>
          </h2>

          <div className="space-y-5">
            {PUZZLES.map((puzzle, index) => (
              <article
                key={puzzle.id}
                id={puzzle.id}
                className="salon-panel rounded-2xl overflow-hidden scroll-mt-20"
              >
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base sm:text-lg font-bold text-foreground">
                      {isEn ? puzzle.titleEn : puzzle.titleZh}
                    </h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-jade-soft text-jade">
                      {isEn ? puzzle.difficultyEn : puzzle.difficultyZh}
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
                            forcedLocale={forcedLocale}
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
                    <p className="text-muted-foreground leading-relaxed">
                      {isEn ? puzzle.clueEn : puzzle.clueZh}
                    </p>
                    <p className="font-semibold text-foreground">
                      {isEn ? puzzle.questionEn : puzzle.questionZh}
                    </p>
                  </div>

                  {/* Expandable Proof (first 2 open by default for fast reading & snippet visibility) */}
                  <details
                    open={index < 2}
                    className="group rounded-xl border border-border/75 bg-surface-subtle/45 px-4 py-3"
                  >
                    <summary className="cursor-pointer list-none font-bold text-sm text-jade flex items-center justify-between gap-2 select-none">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {isEn ? 'Reveal Answer & Step-by-Step Proof' : '展开答案与逻辑证明'}
                        </span>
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
                        {isEn ? 'Answer: ' : '答案：'}
                        <span className="text-brass">{isEn ? puzzle.answerEn : puzzle.answerZh}</span>
                      </p>
                      <p className="text-muted-foreground leading-relaxed max-w-[65ch]">
                        {isEn ? puzzle.proofEn : puzzle.proofZh}
                      </p>
                    </div>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Puzzles FAQ */}
        <section aria-labelledby="puzzles-faq-heading" className="space-y-4">
          <h2
            id="puzzles-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2"
          >
            <HelpCircle className="w-5 h-5 text-brass shrink-0" />
            <span>{isEn ? 'Deduction Puzzle FAQ' : '推理练习常见问答'}</span>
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

      <Footer
        compact
        forcedLocale={forcedLocale}
        alternateHref={isZhRoute ? '/puzzles' : '/zh/puzzles'}
      />
    </div>
  );
}
