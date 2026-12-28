import type { Locale } from './i18n';

export type TileColor = 'black' | 'white';

export interface DailyTileSpec {
  color: TileColor;
  value: number; // -1 for wildcard (-), 0..11 for standard tiles
  hidden?: boolean;
  isTarget?: boolean;
}

export interface KnownTileSpec {
  color: TileColor;
  value: number;
}

export interface DailyPuzzleCopy {
  difficulty: string;
  title: string;
  clue: string;
  proof: string;
}

export interface DailyPuzzleItem {
  id: string;
  rack: DailyTileSpec[];
  targetIndex: number;
  knownTaken: KnownTileSpec[];
  missedOnTarget: number[];
  answer: number; // -1 or 0..11
  copy: Record<Locale, DailyPuzzleCopy>;
}

export const DAILY_MAX_ATTEMPTS = 3;
// Epoch: 2026-12-28 00:00:00 UTC -> Day #1
export const DAILY_EPOCH_UTC_MS = Date.UTC(2026, 11, 27, 0, 0, 0);

function standardSortRank(color: TileColor, value: number): number {
  return value * 2 + (color === 'black' ? 0 : 1);
}

/**
 * Checks whether a rack obeys Da Vinci Code ordering:
 * standard tiles (0..11) must strictly ascend left-to-right (Black < White on ties);
 * wildcards (-1) may occupy any slot.
 */
export function isRackOrderingValid(tiles: Array<{ color: TileColor; value: number }>): boolean {
  let prevRank = -1;
  for (const tile of tiles) {
    if (tile.value === -1) continue;
    const rank = standardSortRank(tile.color, tile.value);
    if (rank <= prevRank) return false;
    prevRank = rank;
  }
  return true;
}

/**
 * Checks that no physical tile from the 26-tile deck appears twice across rack and knownTaken.
 */
export function hasNoDuplicateTiles(puzzle: DailyPuzzleItem): boolean {
  const seen = new Set<string>();
  for (let i = 0; i < puzzle.rack.length; i++) {
    if (i === puzzle.targetIndex) continue;
    const t = puzzle.rack[i];
    const key = `${t.color}:${t.value}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  for (const t of puzzle.knownTaken) {
    const key = `${t.color}:${t.value}`;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

/**
 * Exhaustively tests all 13 possible values (-1, 0..11) for the target slot
 * under the real 26-tile dual-wildcard rules, returning every logically legal value.
 */
export function findPossibleValuesForTarget(puzzle: DailyPuzzleItem): number[] {
  const targetTile = puzzle.rack[puzzle.targetIndex];
  if (!targetTile) return [];

  const taken = new Set<string>();
  for (let i = 0; i < puzzle.rack.length; i++) {
    if (i === puzzle.targetIndex) continue;
    const t = puzzle.rack[i];
    taken.add(`${t.color}:${t.value}`);
  }
  for (const t of puzzle.knownTaken) {
    taken.add(`${t.color}:${t.value}`);
  }

  const missed = new Set(puzzle.missedOnTarget);
  const candidates = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const valid: number[] = [];

  for (const candidate of candidates) {
    if (missed.has(candidate)) continue;
    if (taken.has(`${targetTile.color}:${candidate}`)) continue;

    const testRack = puzzle.rack.map((tile, idx) =>
      idx === puzzle.targetIndex ? { color: targetTile.color, value: candidate } : { color: tile.color, value: tile.value }
    );
    if (isRackOrderingValid(testRack)) {
      valid.push(candidate);
    }
  }

  return valid;
}

export const DAILY_PUZZLE_BANK: DailyPuzzleItem[] = [
  {
    id: 'daily-01',
    rack: [
      { color: 'black', value: 3 },
      { color: 'black', value: -1, hidden: true, isTarget: true },
      { color: 'white', value: 4 },
      { color: 'white', value: 8 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'black', value: 4 }],
    missedOnTarget: [],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Beginner · Half-Step Tiebreaker',
        title: 'The Vanishing Black 4',
        clue: 'You already hold Black 4 in your own hand.',
        proof:
          'Between Black 3 and White 4, the only legal standard Black tile is Black 4 (since Black precedes White on ties). Because Black 4 is already in your hand, zero standard numbers fit — Slot #2 must be the Black Wildcard (-).',
      },
      zh: {
        difficulty: '入门 · 同号半格挟逼',
        title: '消失的黑 4',
        clue: '你自己的手牌中已经握着「黑 4」。',
        proof:
          '排在黑 3 与白 4 之间的普通黑牌只有「黑 4」（同号黑左白右）。既然黑 4 已在你手里，普通候选归零，因此第 2 格必然是黑色百搭牌（-）。',
      },
      ko: {
        difficulty: '입문 · 반 칸 경계 소거',
        title: '사라진 검은색 4',
        clue: '내 손패에 이미 「검은색 4」가 있습니다.',
        proof:
          '검은색 3과 흰색 4 사이에 들어갈 수 있는 일반 검은색 타일은 「검은색 4」뿐입니다. 이미 내 손패에 있으므로 일반 후보가 사라져 2번 자리는 반드시 검은색 조커(-)입니다.',
      },
      ja: {
        difficulty: '初級 · 半ステップ絞り込み',
        title: '消えた黒4',
        clue: '自分の手札にすでに「黒4」があります。',
        proof:
          '黒3と白4の間に入り得る通常の黒カードは「黒4」だけです（同数字は黒が左）。黒4を自分が持っているため候補が0になり、2番目は黒ジョーカー(-)で確定します。',
      },
    },
  },
  {
    id: 'daily-02',
    rack: [
      { color: 'black', value: 5 },
      { color: 'white', value: 5 },
      { color: 'black', value: -1, hidden: true, isTarget: true },
      { color: 'black', value: 6 },
    ],
    targetIndex: 2,
    knownTaken: [],
    missedOnTarget: [],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Beginner · Impossible Bracket',
        title: 'Zero Room Between 5 and 6',
        clue: 'No extra clue needed — look strictly at the revealed neighbors.',
        proof:
          'Any standard Black tile right of White 5 must be ≥ 6, yet any standard Black tile left of Black 6 must be ≤ 5. No standard integer satisfies both inequalities, forcing Slot #3 to be the Black Wildcard (-).',
      },
      zh: {
        difficulty: '入门 · 不可能区间',
        title: '5 与 6 之间的零号缝隙',
        clue: '无需额外情报，只看左右相邻的明牌即可确定。',
        proof:
          '位于白 5 右侧的普通黑牌必须 ≥ 6；位于黑 6 左侧的普通黑牌必须 ≤ 5。没有任何普通数字能同时满足，因此第 3 格必然是黑色百搭牌（-）。',
      },
      ko: {
        difficulty: '입문 · 불가능 구간 확정',
        title: '5와 6 사이의 불가능한 틈',
        clue: '추가 단서 없이 양옆의 공개된 타일만 확인하세요.',
        proof:
          '흰색 5 오른쪽의 일반 검은색 타일은 6 이상이어야 하지만 검은색 6 왼쪽에서는 5 이하여야 합니다. 조건을 만족하는 일반 숫자가 없으므로 3번 자리는 검은색 조커(-)입니다.',
      },
      ja: {
        difficulty: '初級 · 矛盾区間の確定',
        title: '5と6の間のあり得ない隙間',
        clue: '追加情報なし。両隣の公開カードだけを見てみましょう。',
        proof:
          '白5の右にある通常の黒カードは6以上、黒6の左にある通常の黒カードは5以下でなければなりません。両方を満たす通常数字は存在しないため、3番目は黒ジョーカー(-)です。',
      },
    },
  },
  {
    id: 'daily-03',
    rack: [
      { color: 'white', value: -1, hidden: true, isTarget: true },
      { color: 'black', value: 0 },
      { color: 'white', value: 2 },
      { color: 'black', value: 6 },
    ],
    targetIndex: 0,
    knownTaken: [],
    missedOnTarget: [],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Beginner · Edge Anchor',
        title: 'Left of Zero',
        clue: 'Black 0 is already revealed immediately to the right.',
        proof:
          'Black 0 is the single lowest standard tile in the entire 26-tile deck. Because no standard White tile can sit to the left of Black 0, Slot #1 must be the White Wildcard (-).',
      },
      zh: {
        difficulty: '入门 · 边缘锚点',
        title: '黑 0 左边的神秘白牌',
        clue: '右侧紧挨着已经翻开的「黑 0」。',
        proof:
          '黑 0 是整副 26 张牌里最小的普通牌。没有任何普通白牌能排在黑 0 左边，所以第 1 格必然是白色百搭牌（-）。',
      },
      ko: {
        difficulty: '입문 · 양끝 경계 규칙',
        title: '검은색 0의 왼쪽',
        clue: '바로 오른쪽에 「검은색 0」이 공개되어 있습니다.',
        proof:
          '검은색 0은 26타일 중 가장 작은 일반 타일입니다. 일반 흰색 타일은 절대 검은색 0 왼쪽에 올 수 없으므로 1번 자리는 흰색 조커(-)입니다.',
      },
      ja: {
        difficulty: '初級 · 端の絶対条件',
        title: '黒0の左に置かれた白',
        clue: 'すぐ右に「黒0」が公開されています。',
        proof:
          '黒0は全26枚の中で最小の通常カードです。通常の白カードは黒0の左に置けないため、1番目は白ジョーカー(-)で確定します。',
      },
    },
  },
  {
    id: 'daily-04',
    rack: [
      { color: 'black', value: 4 },
      { color: 'white', value: 7 },
      { color: 'white', value: 11 },
      { color: 'black', value: -1, hidden: true, isTarget: true },
    ],
    targetIndex: 3,
    knownTaken: [],
    missedOnTarget: [],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Beginner · Edge Anchor',
        title: 'Beyond White 11',
        clue: 'White 11 is revealed immediately to the left.',
        proof:
          'White 11 is the highest standard tile in the deck (Black 11 must sit to its left). No standard Black tile can sit to the right of White 11, proving Slot #4 is the Black Wildcard (-).',
      },
      zh: {
        difficulty: '入门 · 边缘锚点',
        title: '白 11 右侧的越界牌',
        clue: '左侧紧挨着已经翻开的「白 11」。',
        proof:
          '白 11 是整副牌中最大的普通牌（黑 11 必须排在它左边）。没有任何普通黑牌能排在白 11 右侧，因此第 4 格只能是黑色百搭牌（-）。',
      },
      ko: {
        difficulty: '입문 · 양끝 경계 규칙',
        title: '흰색 11 너머의 타일',
        clue: '바로 왼쪽에 「흰색 11」이 공개되어 있습니다.',
        proof:
          '흰색 11은 덱에서 가장 큰 일반 타일입니다(검은색 11은 왼쪽). 어떤 일반 검은색 타일도 오른쪽에 놓일 수 없으므로 4번 자리는 검은색 조커(-)입니다.',
      },
      ja: {
        difficulty: '初級 · 端の絶対条件',
        title: '白11の右のカード',
        clue: 'すぐ左に「白11」が公開されています。',
        proof:
          '白11は通常の最大カードです（黒11はその左）。白11の右に置ける通常の黒カードは存在しないため、4番目は黒ジョーカー(-)です。',
      },
    },
  },
  {
    id: 'daily-05',
    rack: [
      { color: 'black', value: 3 },
      { color: 'white', value: 3, hidden: true, isTarget: true },
      { color: 'black', value: 4 },
      { color: 'white', value: 9 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'white', value: -1 }],
    missedOnTarget: [],
    answer: 3,
    copy: {
      en: {
        difficulty: 'Standard · Wildcard Accounted For',
        title: 'Pinning White 3',
        clue: 'The White Wildcard (-) is already revealed elsewhere on the table.',
        proof:
          'With White (-) out of play, the hidden White tile must be a standard number strictly between Black 3 and Black 4. By Black-left-of-White ordering, only White 3 fits.',
      },
      zh: {
        difficulty: '标准 · 百搭已现身',
        title: '锁定白 3',
        clue: '场上其他位置已经翻开了「白色百搭牌（-）」。',
        proof:
          '排除百搭牌后，第 2 格白牌必须是严格夹在黑 3 与黑 4 之间的普通牌。依据同号黑左白右规则，唯一合法数值是「白 3」。',
      },
      ko: {
        difficulty: '중급 · 조커 소거 완료',
        title: '흰색 3 확정하기',
        clue: '「흰색 조커(-)」는 이미 다른 곳에 공개되어 있습니다.',
        proof:
          '조커가 제외되면 2번 흰색 타일은 검은색 3과 검은색 4 사이의 일반 숫자여야 합니다. 동수 흑좌·백우 규칙상 유일한 답은 「흰색 3」입니다.',
      },
      ja: {
        difficulty: '中級 · ジョーカー既出',
        title: '白3の確定',
        clue: '「白ジョーカー(-)」はすでに場の別の場所で公開されています。',
        proof:
          'ジョーカーを除けば、黒3と黒4の間に入る通常の白カードは「白3」だけです（黒3 < 白3 < 黒4）。',
      },
    },
  },
  {
    id: 'daily-06',
    rack: [
      { color: 'white', value: 2 },
      { color: 'black', value: 4, hidden: true, isTarget: true },
      { color: 'white', value: 4 },
      { color: 'white', value: 9 },
    ],
    targetIndex: 1,
    knownTaken: [
      { color: 'black', value: -1 },
      { color: 'black', value: 3 },
    ],
    missedOnTarget: [],
    answer: 4,
    copy: {
      en: {
        difficulty: 'Standard · Cross-Hand Elimination',
        title: 'Two Legal Black Tiles, One Left',
        clue: 'Black Wildcard (-) and Black 3 are already visible/in your hand.',
        proof:
          'Standard Black tiles strictly between White 2 and White 4 are Black 3 and Black 4 (Black 2 falls left of White 2). Eliminating Black (-) and Black 3 leaves Black 4 as the unique solution.',
      },
      zh: {
        difficulty: '标准 · 跨手牌排除',
        title: '二选一中的唯一真身',
        clue: '已知「黑色百搭牌（-）」与「黑 3」均已现身或在你手中。',
        proof:
          '严格夹在白 2 与白 4 之间的普通黑牌只有黑 3 和黑 4（黑 2 必须排在白 2 左边）。排除黑 (-) 与黑 3 后，仅剩「黑 4」。',
      },
      ko: {
        difficulty: '중급 · 교차 소거',
        title: '남은 검은색 숫자 하나',
        clue: '「검은색 조커(-)」와 「검은색 3」은 이미 공개되었거나 내 손패에 있습니다.',
        proof:
          '흰색 2와 흰색 4 사이의 일반 검은색 타일은 3과 4뿐입니다(검은색 2는 흰색 2 왼쪽). 조커와 3을 소거하면 「검은색 4」만 남습니다.',
      },
      ja: {
        difficulty: '中級 · 手札消去',
        title: '二択から絞られる1枚',
        clue: '「黒ジョーカー(-)」と「黒3」はすでに既出（または自分の手札）です。',
        proof:
          '白2と白4の間に入る通常の黒カードは黒3と黒4の2枚のみ（黒2は白2の左）。ジョーカーと黒3を除くと「黒4」一択になります。',
      },
    },
  },
  {
    id: 'daily-07',
    rack: [
      { color: 'white', value: 2 },
      { color: 'black', value: 3, hidden: true, isTarget: true },
      { color: 'white', value: 4 },
      { color: 'black', value: 7 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'black', value: -1 }],
    missedOnTarget: [4],
    answer: 3,
    copy: {
      en: {
        difficulty: 'Standard · Negative Deduction',
        title: 'Reading a Missed Guess',
        clue: 'Black (-) is already accounted for. Someone just guessed [4] on Slot #2 and missed.',
        proof:
          'Between White 2 and White 4, only Black 3 and Black 4 fit (without Black -). Ruling out 4 from the missed guess leaves Black 3 with 100% certainty.',
      },
      zh: {
        difficulty: '标准 · 失误逆推',
        title: '借对手的猜错一击必杀',
        clue: '黑 (-) 已现身；且刚有玩家猜第 2 格是 [4]，结果猜错了。',
        proof:
          '在白 2 和白 4 之间排除黑 (-) 后只剩黑 3 与黑 4。已知不是 4，直接锁定「黑 3」。',
      },
      ko: {
        difficulty: '중급 · 오답 역추론',
        title: '실패한 추리에서 얻은 답',
        clue: '검은색 (-)는 이미 제외되었으며, 2번 자리에 [4]를 추리했다가 실패했습니다.',
        proof:
          '흰색 2와 흰색 4 사이의 후보는 검은색 3과 4뿐입니다. 4가 아님이 확인되었으므로 「검은색 3」이 확정됩니다.',
      },
      ja: {
        difficulty: '中級 · 外れ宣言からの逆推論',
        title: '相手のミスで確定する1枚',
        clue: '黒(-)は既出で、2番目に[4]と宣言して外れました。',
        proof:
          '白2と白4の間の通常黒候補は黒3と黒4だけです。4が否定されたため「黒3」が100%確定します。',
      },
    },
  },
  {
    id: 'daily-08',
    rack: [
      { color: 'white', value: 6 },
      { color: 'black', value: 7, hidden: true, isTarget: true },
      { color: 'white', value: 7 },
      { color: 'white', value: 10 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'black', value: -1 }],
    missedOnTarget: [],
    answer: 7,
    copy: {
      en: {
        difficulty: 'Standard · Half-Step Rule',
        title: 'Right of White 6, Left of White 7',
        clue: 'Black Wildcard (-) is already revealed on another rack.',
        proof:
          'Because Black 6 sits to the left of White 6, any standard Black tile right of White 6 must be ≥ 7. Staying left of White 7 caps it at ≤ 7 — forcing Black 7.',
      },
      zh: {
        difficulty: '标准 · 半步夹逼',
        title: '白 6 与白 7 之间的黑牌',
        clue: '「黑色百搭牌（-）」已在其他玩家牌架上翻开。',
        proof:
          '黑 6 必须排在白 6 左边，因此白 6 右侧的普通黑牌必须 ≥ 7；同时它又在白 7 左边，必须 ≤ 7。唯一解为「黑 7」。',
      },
      ko: {
        difficulty: '중급 · 반 칸 규칙',
        title: '흰색 6과 흰색 7 사이',
        clue: '「검은색 조커(-)」는 이미 다른 곳에 공개되어 있습니다.',
        proof:
          '검은색 6은 흰색 6 왼쪽에 있어야 하므로 오른쪽 일반 검은색은 7 이상입니다. 동시에 흰색 7 왼쪽이므로 7 이하, 즉 「검은색 7」입니다.',
      },
      ja: {
        difficulty: '中級 · 半ステップルール',
        title: '白6と白7の間の黒カード',
        clue: '「黒ジョーカー(-)」はすでに他プレイヤーの手札で公開済みです。',
        proof:
          '黒6は白6の左にあるため右側の通常黒カードは7以上、白7の左にあるため7以下。よって「黒7」しか入りません。',
      },
    },
  },
  {
    id: 'daily-09',
    rack: [
      { color: 'white', value: 0, hidden: true, isTarget: true },
      { color: 'black', value: 1 },
      { color: 'white', value: 2 },
      { color: 'black', value: 5 },
    ],
    targetIndex: 0,
    knownTaken: [{ color: 'white', value: -1 }],
    missedOnTarget: [],
    answer: 0,
    copy: {
      en: {
        difficulty: 'Standard · Boundary Elimination',
        title: 'Beneath Black 1',
        clue: 'The White Wildcard (-) is already revealed elsewhere on the table.',
        proof:
          'Because Black sits to the left of White on equal numbers, White 1 belongs strictly to the right of Black 1. With White (-) out of play, White 0 is the only standard White tile that can sit to the left of Black 1.',
      },
      zh: {
        difficulty: '标准 · 边缘排除',
        title: '黑 1 左侧的唯一白牌',
        clue: '「白色百搭牌（-）」已在场上其他位置翻开。',
        proof:
          '因同号黑左白右，白 1 必须排在黑 1 右侧；排除百搭牌后，能排在黑 1 左边的普通白牌只有「白 0」。',
      },
      ko: {
        difficulty: '중급 · 경계 소거',
        title: '검은색 1 왼쪽의 유일한 흰색',
        clue: '「흰색 조커(-)」는 이미 다른 곳에 공개되어 있습니다.',
        proof:
          '동수 흑좌·백우 규칙상 흰색 1은 검은색 1 오른쪽에 놓입니다. 조커가 제외되면 왼쪽 일반 흰색 타일은 「흰색 0」뿐입니다.',
      },
      ja: {
        difficulty: '中級 · 境界消去',
        title: '黒1の左にある唯一の白',
        clue: '「白ジョーカー(-)」はすでに場の別の場所で公開済みです。',
        proof:
          '同数字は黒左・白右のため白1は黒1の右側です。ジョーカーを除くと黒1の左に置ける白カードは「白0」ただ1枚だけです。',
      },
    },
  },
  {
    id: 'daily-10',
    rack: [
      { color: 'black', value: 8 },
      { color: 'white', value: 9 },
      { color: 'white', value: 10, hidden: true, isTarget: true },
      { color: 'white', value: 11 },
    ],
    targetIndex: 2,
    knownTaken: [{ color: 'white', value: -1 }],
    missedOnTarget: [],
    answer: 10,
    copy: {
      en: {
        difficulty: 'Beginner · High-End Squeeze',
        title: 'Caught Between White 9 and 11',
        clue: 'White Wildcard (-) is already revealed elsewhere.',
        proof:
          'With White (-) removed, a standard White tile between White 9 and White 11 can only be White 10.',
      },
      zh: {
        difficulty: '入门 · 高位夹逼',
        title: '白 9 与白 11 的夹心',
        clue: '「白色百搭牌（-）」已在场上其他位置翻开。',
        proof:
          '排除白色百搭牌后，夹在白 9 与白 11 之间的普通白牌只有「白 10」。',
      },
      ko: {
        difficulty: '입문 · 상단 구간 압축',
        title: '흰색 9와 11 사이',
        clue: '「흰색 조커(-)」는 이미 공개되어 있습니다.',
        proof:
          '조커가 제외되면 흰색 9와 흰색 11 사이에 들어갈 수 있는 흰색 타일은 「흰색 10」뿐입니다.',
      },
      ja: {
        difficulty: '初級 · 高位絞り込み',
        title: '白9と白11の間',
        clue: '「白ジョーカー(-)」はすでに公開済みです。',
        proof:
          'ジョーカーを除いた状態で白9と白11の間に入る白カードは「白10」のみです。',
      },
    },
  },
  {
    id: 'daily-11',
    rack: [
      { color: 'black', value: 1 },
      { color: 'white', value: 1 },
      { color: 'white', value: -1, hidden: true, isTarget: true },
      { color: 'white', value: 2 },
    ],
    targetIndex: 2,
    knownTaken: [],
    missedOnTarget: [],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Intermediate · Tight Wildcard Trap',
        title: 'No White Between 1 and 2',
        clue: 'Look strictly at White 1 and White 2 flanking Slot #3.',
        proof:
          'No standard White tile exists strictly between White 1 and White 2 (Black 2 belongs left of White 2, and it is the wrong color anyway). Therefore Slot #3 must be the White Wildcard (-).',
      },
      zh: {
        difficulty: '进阶 · 无声百搭陷阱',
        title: '白 1 与白 2 之间藏着谁？',
        clue: '只看第 3 格左右紧贴的白 1 与白 2。',
        proof:
          '白 1 和白 2 之间没有任何普通白牌可以插入（黑 2 颜色不符），因此第 3 格必然是白色百搭牌（-）。',
      },
      ko: {
        difficulty: '고급 · 조커 함정 간파',
        title: '흰색 1과 2 사이의 비밀',
        clue: '3번 자리 양옆의 흰색 1과 흰색 2만 보세요.',
        proof:
          '흰색 1과 흰색 2 사이에 들어갈 수 있는 일반 흰색 타일은 없습니다. 따라서 3번 자리는 100% 흰색 조커(-)입니다.',
      },
      ja: {
        difficulty: '上級 · ジョーカー確定の罠',
        title: '白1と白2の間の正体',
        clue: '3番目の両隣にある白1と白2だけを見てみましょう。',
        proof:
          '白1と白2の間に入り得る通常の白カードは存在しないため、3番目は100%白ジョーカー(-)です。',
      },
    },
  },
  {
    id: 'daily-12',
    rack: [
      { color: 'black', value: 7 },
      { color: 'white', value: 7, hidden: true, isTarget: true },
      { color: 'black', value: 8 },
      { color: 'white', value: 10 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'white', value: -1 }],
    missedOnTarget: [],
    answer: 7,
    copy: {
      en: {
        difficulty: 'Intermediate · Tiebreaker Lock',
        title: 'Twin-Gap White Tile',
        clue: 'White Wildcard (-) is already revealed elsewhere.',
        proof:
          'Between Black 7 and Black 8, the only legal standard White tile is White 7 (since Black 7 < White 7 < Black 8, while White 8 would sit right of Black 8).',
      },
      zh: {
        difficulty: '进阶 · 同号锁位',
        title: '黑 7 与黑 8 之间的白牌',
        clue: '「白色百搭牌（-）」已在其他位置翻开。',
        proof:
          '严格夹在黑 7 与黑 8 之间的普通白牌只有「白 7」（白 8 必须排在黑 8 右边）。排除百搭后锁定白 7。',
      },
      ko: {
        difficulty: '고급 · 동수 잠금',
        title: '검은색 7과 8 사이의 흰색',
        clue: '「흰색 조커(-)」는 이미 공개되어 있습니다.',
        proof:
          '검은색 7과 검은색 8 사이에 들어갈 수 있는 일반 흰색 타일은 「흰색 7」뿐입니다(흰색 8은 검은색 8 오른쪽).',
      },
      ja: {
        difficulty: '上級 · 同数字ロック',
        title: '黒7と黒8の間の白',
        clue: '「白ジョーカー(-)」はすでに公開済みです。',
        proof:
          '黒7と黒8の間に置ける通常の白カードは「白7」だけです（白8は黒8の右側）。',
      },
    },
  },
  {
    id: 'daily-13',
    rack: [
      { color: 'black', value: 6 },
      { color: 'black', value: 8, hidden: true, isTarget: true },
      { color: 'white', value: 8 },
      { color: 'black', value: 11 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'black', value: -1 }],
    missedOnTarget: [7],
    answer: 8,
    copy: {
      en: {
        difficulty: 'Intermediate · Tiebreaker + Miss',
        title: 'The Hidden Same-Number 8',
        clue: 'Black Wildcard (-) is already revealed. A player just guessed [7] on Slot #2 and missed.',
        proof:
          'Between Black 6 and White 8, standard Black tiles are Black 7 and Black 8 (yes, Black 8 sits LEFT of White 8!). Crossing out 7 leaves Black 8.',
      },
      zh: {
        difficulty: '进阶 · 半步规则 + 逆推',
        title: '藏在白 8 左边的同号黑 8',
        clue: '黑 (-) 已翻开；且刚有人猜第 2 格是 [7] 猜错了。',
        proof:
          '在黑 6 与白 8 之间，合法的普通黑牌其实是「黑 7」和「黑 8」（因黑 8 在白 8 左边！）。排除 7 后，唯一解是「黑 8」。',
      },
      ko: {
        difficulty: '고급 · 반 칸 규칙 + 역추론',
        title: '흰색 8 왼쪽에 숨은 검은색 8',
        clue: '검은색 (-)는 이미 공개되었고, 2번 자리에 [7]을 추리해 실패했습니다.',
        proof:
          '검은색 6과 흰색 8 사이의 일반 검은색 후보는 7과 8입니다(검은색 8은 흰색 8 왼쪽). 7이 제외되었으므로 「검은색 8」입니다.',
      },
      ja: {
        difficulty: '上級 · 半ステップ＋逆推論',
        title: '白8の左に潜む黒8',
        clue: '黒(-)は既出で、2番目に[7]と宣言して外れました。',
        proof:
          '黒6と白8の間に入る通常の黒候補は黒7と黒8（黒8は白8の左！）。7が否定されたため「黒8」が確定します。',
      },
    },
  },
  {
    id: 'daily-14',
    rack: [
      { color: 'black', value: 2 },
      { color: 'white', value: -1, hidden: true, isTarget: true },
      { color: 'white', value: 4 },
      { color: 'black', value: 7 },
    ],
    targetIndex: 1,
    knownTaken: [{ color: 'white', value: 2 }],
    missedOnTarget: [3],
    answer: -1,
    copy: {
      en: {
        difficulty: 'Expert · Forced Wildcard Proof',
        title: 'When Every Number Dies',
        clue: 'White 2 is already in your hand. Another player guessed [3] on Slot #2 and missed.',
        proof:
          'Strictly between Black 2 and White 4, the only standard White tiles are White 2 and White 3. With White 2 held and 3 eliminated by the missed guess, zero standard numbers survive — proving Slot #2 is the White Wildcard (-).',
      },
      zh: {
        difficulty: '大师 · 穷尽排除证百搭',
        title: '所有数字都阵亡的时候',
        clue: '你手中已持有「白 2」，且有人猜第 2 格是 [3] 失败。',
        proof:
          '严格夹在黑 2 与白 4 之间的普通白牌只有白 2 与白 3。白 2 已在你手里，3 又被失误排除——所有普通数字阵亡，第 2 格 100% 是白色百搭牌（-）！',
      },
      ko: {
        difficulty: '마스터 · 완전 소거 조커 증명',
        title: '모든 일반 숫자가 사라질 때',
        clue: '내 손패에 「흰색 2」가 있으며, 2번 자리에 [3]을 추리했다가 실패했습니다.',
        proof:
          '검은색 2와 흰색 4 사이의 일반 흰색 후보는 2와 3뿐입니다. 둘 다 소거되었으므로 2번 자리는 100% 흰색 조커(-)로 확정됩니다.',
      },
      ja: {
        difficulty: '達人 · 全消去ジョーカー証明',
        title: '通常数字がすべて消えた瞬間',
        clue: '自分の手札に「白2」があり、2番目に[3]と宣言して外れました。',
        proof:
          '黒2と白4の間の通常白候補は白2と白3だけです。どちらも消去されたため、2番目は100%白ジョーカー(-)と証明されます。',
      },
    },
  },
];

export interface DailyPuzzleSelection {
  dayNumber: number;
  dayKey: string; // YYYY-MM-DD in UTC
  puzzle: DailyPuzzleItem;
}

export function getDailyDayKey(dateMs = Date.now()): string {
  const d = new Date(dateMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailyPuzzleForDate(dateMs = Date.now()): DailyPuzzleSelection {
  const dayOffset = Math.floor((dateMs - DAILY_EPOCH_UTC_MS) / 86_400_000);
  const dayNumber = Math.max(1, dayOffset + 1);
  const len = DAILY_PUZZLE_BANK.length;
  const idx = ((dayNumber - 1) % len + len) % len;
  return {
    dayNumber,
    dayKey: getDailyDayKey(dateMs),
    puzzle: DAILY_PUZZLE_BANK[idx],
  };
}

export interface DailyStorageState {
  solvedDays: Record<string, { attempts: number; won: boolean; trail: Array<'hit' | 'miss'> }>;
  streak: number;
  bestStreak: number;
  lastSolvedDay: string | null;
}

export const DEFAULT_DAILY_STORAGE: DailyStorageState = {
  solvedDays: {},
  streak: 0,
  bestStreak: 0,
  lastSolvedDay: null,
};

function isPreviousUtcDay(prevDayKey: string, currentDayKey: string): boolean {
  const [py, pm, pd] = prevDayKey.split('-').map(Number);
  const [cy, cm, cd] = currentDayKey.split('-').map(Number);
  if (!py || !pm || !pd || !cy || !cm || !cd) return false;
  const prevMs = Date.UTC(py, pm - 1, pd);
  const currMs = Date.UTC(cy, cm - 1, cd);
  return currMs - prevMs === 86_400_000;
}

export function recordDailyCompletion(
  prev: DailyStorageState,
  dayKey: string,
  won: boolean,
  trail: Array<'hit' | 'miss'>
): DailyStorageState {
  const nextSolvedDays = {
    ...prev.solvedDays,
    [dayKey]: { attempts: trail.length, won, trail },
  };

  if (!won) {
    return {
      solvedDays: nextSolvedDays,
      streak: 0,
      bestStreak: prev.bestStreak,
      lastSolvedDay: prev.lastSolvedDay,
    };
  }

  if (prev.lastSolvedDay === dayKey) {
    return {
      ...prev,
      solvedDays: nextSolvedDays,
    };
  }

  const continued = prev.lastSolvedDay ? isPreviousUtcDay(prev.lastSolvedDay, dayKey) : false;
  const nextStreak = continued ? prev.streak + 1 : 1;
  return {
    solvedDays: nextSolvedDays,
    streak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    lastSolvedDay: dayKey,
  };
}
