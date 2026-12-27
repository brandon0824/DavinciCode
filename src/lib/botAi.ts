import type { Card } from './gameLogic';

export type BotDifficulty = 'easy' | 'normal' | 'hard';

export interface VisibleOpponentTile {
  token: string;
  color: 'black' | 'white';
  value: number | null; // ALWAYS null when hidden — AI never sees secret values
  isRevealed: boolean;
}

export interface MissedGuessRecord {
  guesser: string;
  targetUsername: string;
  tileToken: string;
  guessedValue: number; // 0..11 or -1
  color: 'black' | 'white';
}

export interface BotPublicView {
  botUsername: string;
  botHand: Card[];
  opponents: Array<{
    username: string;
    hand: VisibleOpponentTile[];
  }>;
  deckBlackCount: number;
  deckWhiteCount: number;
  turnStatus: 'drawing' | 'guessing' | 'guessing_again';
  lastDrawnCard: Card | null;
  missedGuesses: MissedGuessRecord[];
}

export interface BotGuessDecision {
  targetUsername: string;
  tileToken: string;
  slotIndex: number;
  guessValue: number; // 0..11 or -1
  confidence: number; // 0..1
}

function tileRank(value: number, color: 'black' | 'white'): number {
  return value * 2 + (color === 'white' ? 1 : 0);
}

interface KnownKnowledge {
  takenStandard: Record<'black' | 'white', Set<number>>;
  wildcardSeen: Record<'black' | 'white', boolean>;
}

function collectPublicKnowledge(view: BotPublicView): KnownKnowledge {
  const takenStandard: Record<'black' | 'white', Set<number>> = {
    black: new Set<number>(),
    white: new Set<number>(),
  };
  const wildcardSeen: Record<'black' | 'white', boolean> = {
    black: false,
    white: false,
  };

  for (const card of view.botHand) {
    if (card.value === -1) wildcardSeen[card.color] = true;
    else if (card.value >= 0 && card.value <= 11) takenStandard[card.color].add(card.value);
  }

  for (const opp of view.opponents) {
    for (const tile of opp.hand) {
      if (!tile.isRevealed || tile.value === null) continue;
      if (tile.value === -1) wildcardSeen[tile.color] = true;
      else if (tile.value >= 0 && tile.value <= 11) takenStandard[tile.color].add(tile.value);
    }
  }

  return { takenStandard, wildcardSeen };
}

interface SlotAnalysis {
  targetUsername: string;
  tileToken: string;
  slotIndex: number;
  color: 'black' | 'white';
  opponentHiddenCount: number;
  standardCandidates: number[];
  wildcardCandidate: boolean;
  weightedCandidates: Array<{ value: number; weight: number }>;
  bestValue: number;
  confidence: number;
}

/**
 * Computes strictly legal deduction candidates for one hidden opponent tile using ONLY
 * publicly visible tiles, the bot's own hand, and prior missed guesses.
 */
export function analyzeOpponentSlot(
  view: BotPublicView,
  oppIndex: number,
  slotIndex: number,
  difficulty: BotDifficulty
): SlotAnalysis | null {
  const opp = view.opponents[oppIndex];
  const tile = opp?.hand[slotIndex];
  if (!opp || !tile || tile.isRevealed) return null;

  const { takenStandard, wildcardSeen } = collectPublicKnowledge(view);
  const color = tile.color;
  const wildAvailable = !wildcardSeen[color];

  // Nearest revealed standard (non-wildcard) neighbor on the left
  let leftRank = -1;
  let sameColorHiddenLeft = 0;
  for (let i = slotIndex - 1; i >= 0; i--) {
    const neighbor = opp.hand[i];
    if (neighbor.isRevealed && neighbor.value !== null && neighbor.value !== -1) {
      leftRank = tileRank(neighbor.value, neighbor.color);
      break;
    }
    if (!neighbor.isRevealed && neighbor.color === color) {
      sameColorHiddenLeft += 1;
    }
  }

  // Nearest revealed standard (non-wildcard) neighbor on the right
  let rightRank = 24;
  let sameColorHiddenRight = 0;
  for (let i = slotIndex + 1; i < opp.hand.length; i++) {
    const neighbor = opp.hand[i];
    if (neighbor.isRevealed && neighbor.value !== null && neighbor.value !== -1) {
      rightRank = tileRank(neighbor.value, neighbor.color);
      break;
    }
    if (!neighbor.isRevealed && neighbor.color === color) {
      sameColorHiddenRight += 1;
    }
  }

  // Collect exact missed guesses previously made against this specific tile token
  const missedOnThisSlot = new Set<number>();
  for (const rec of view.missedGuesses) {
    if (rec.targetUsername === opp.username && rec.tileToken === tile.token) {
      missedOnThisSlot.add(rec.guessedValue);
    }
  }

  // Standard 0..11 values strictly between leftRank and rightRank & not already seen
  let standardCandidates: number[] = [];
  for (let v = 0; v <= 11; v++) {
    const r = tileRank(v, color);
    if (r <= leftRank || r >= rightRank) continue;
    if (takenStandard[color].has(v)) continue;
    if (missedOnThisSlot.has(v)) continue;
    standardCandidates.push(v);
  }

  // Tightening: if this color's wildcard is ALREADY revealed/held by bot,
  // every hidden same-color tile between leftAnchor and this slot MUST be a distinct standard number < v,
  // and every hidden same-color tile between this slot and rightAnchor MUST be > v.
  if (!wildAvailable && difficulty !== 'easy' && standardCandidates.length > 1) {
    const allBetweenValid: number[] = [];
    for (let v = 0; v <= 11; v++) {
      const r = tileRank(v, color);
      if (r <= leftRank || r >= rightRank) continue;
      if (!takenStandard[color].has(v)) allBetweenValid.push(v);
    }
    if (allBetweenValid.length > sameColorHiddenLeft + sameColorHiddenRight) {
      const minAllowed = allBetweenValid[sameColorHiddenLeft];
      const maxAllowed = allBetweenValid[allBetweenValid.length - 1 - sameColorHiddenRight];
      const tightened = standardCandidates.filter((v) => v >= minAllowed && v <= maxAllowed);
      if (tightened.length > 0) {
        standardCandidates = tightened;
      }
    }
  }

  const wildcardCandidate = wildAvailable && !missedOnThisSlot.has(-1);

  // Hard mode negative deduction: opponents rarely guess a same-color number they already hold
  const opponentMissedOwnColor = new Set<number>();
  if (difficulty === 'hard') {
    for (const rec of view.missedGuesses) {
      if (rec.guesser === opp.username && rec.color === color && rec.guessedValue >= 0) {
        opponentMissedOwnColor.add(rec.guessedValue);
      }
    }
  }

  const weightedCandidates: Array<{ value: number; weight: number }> = [];

  for (const v of standardCandidates) {
    let weight = 1.0;
    if (difficulty === 'hard' && opponentMissedOwnColor.has(v)) {
      weight = 0.25;
    }
    weightedCandidates.push({ value: v, weight });
  }

  if (wildcardCandidate) {
    if (standardCandidates.length === 0) {
      // Mathematically forced wildcard!
      weightedCandidates.push({ value: -1, weight: 10.0 });
    } else {
      // Wildcard exists somewhere in hidden cards; modest prior compared to valid standard numbers
      const wildPrior = difficulty === 'hard' ? 0.22 : 0.18;
      weightedCandidates.push({ value: -1, weight: wildPrior });
    }
  }

  // Edge fallback (should almost never trigger unless an unrevealed wildcard broke bounds)
  if (weightedCandidates.length === 0) {
    for (let v = 0; v <= 11; v++) {
      if (!takenStandard[color].has(v) && !missedOnThisSlot.has(v)) {
        weightedCandidates.push({ value: v, weight: 0.5 });
      }
    }
    if (wildAvailable && !missedOnThisSlot.has(-1)) {
      weightedCandidates.push({ value: -1, weight: 0.5 });
    }
    if (weightedCandidates.length === 0) {
      weightedCandidates.push({ value: 0, weight: 0.1 });
    }
  }

  const totalWeight = weightedCandidates.reduce((sum, item) => sum + item.weight, 0);
  weightedCandidates.sort((a, b) => b.weight - a.weight);

  // Among tied top weights, pick a consistent-or-varied top option
  const topWeight = weightedCandidates[0].weight;
  const tiedTop = weightedCandidates.filter((item) => Math.abs(item.weight - topWeight) < 1e-6);
  const chosenTop = tiedTop[Math.floor(Math.random() * tiedTop.length)];
  const confidence = totalWeight > 0 ? topWeight / totalWeight : 0;
  const opponentHiddenCount = opp.hand.filter((t) => !t.isRevealed).length;

  return {
    targetUsername: opp.username,
    tileToken: tile.token,
    slotIndex,
    color,
    opponentHiddenCount,
    standardCandidates,
    wildcardCandidate,
    weightedCandidates,
    bestValue: chosenTop.value,
    confidence,
  };
}

/**
 * Selects Black or White draw pile cleanly based on difficulty.
 */
export function chooseBotDrawColor(
  view: BotPublicView,
  difficulty: BotDifficulty
): 'black' | 'white' | null {
  if (view.deckBlackCount <= 0 && view.deckWhiteCount <= 0) return null;
  if (view.deckBlackCount <= 0) return 'white';
  if (view.deckWhiteCount <= 0) return 'black';

  if (difficulty === 'easy') {
    return Math.random() < 0.5 ? 'black' : 'white';
  }

  const botBlack = view.botHand.filter((c) => c.color === 'black').length;
  const botWhite = view.botHand.filter((c) => c.color === 'white').length;

  if (difficulty === 'hard') {
    // Prefer color with higher information density (more tiles already held + opponents still hiding that color)
    let oppHiddenBlack = 0;
    let oppHiddenWhite = 0;
    for (const opp of view.opponents) {
      for (const tile of opp.hand) {
        if (!tile.isRevealed) {
          if (tile.color === 'black') oppHiddenBlack += 1;
          else oppHiddenWhite += 1;
        }
      }
    }
    const blackScore = botBlack * 1.4 + oppHiddenBlack * 0.9 + (Math.random() * 0.5);
    const whiteScore = botWhite * 1.4 + oppHiddenWhite * 0.9 + (Math.random() * 0.5);
    return blackScore >= whiteScore ? 'black' : 'white';
  }

  // Normal: gentle tilt toward color with more remaining deck tiles or own color
  const blackScore = view.deckBlackCount * 0.4 + botBlack * 0.6 + Math.random() * 2;
  const whiteScore = view.deckWhiteCount * 0.4 + botWhite * 0.6 + Math.random() * 2;
  return blackScore >= whiteScore ? 'black' : 'white';
}

/**
 * Chooses a realistic slot index when placing a Wildcard (-) tile.
 */
export function chooseBotJokerSlot(handWithoutJoker: Card[], difficulty: BotDifficulty): number {
  const maxIndex = handWithoutJoker.length;
  if (maxIndex === 0) return 0;

  if (difficulty === 'easy') {
    return Math.floor(Math.random() * (maxIndex + 1));
  }

  if (difficulty === 'hard') {
    // Look for plausible 1-to-2 number gaps (Wildcard Trap!) between standard tiles
    const trapSlots: number[] = [];
    for (let i = 1; i < handWithoutJoker.length; i++) {
      const left = handWithoutJoker[i - 1];
      const right = handWithoutJoker[i];
      if (left.value >= 0 && right.value >= 0) {
        const diff = right.value - left.value;
        if (diff === 2 || diff === 3) {
          trapSlots.push(i);
        }
      }
    }
    if (trapSlots.length > 0 && Math.random() < 0.72) {
      return trapSlots[Math.floor(Math.random() * trapSlots.length)];
    }
    // Otherwise blend naturally at far-left or far-right edge
    return Math.random() < 0.5 ? 0 : maxIndex;
  }

  // Normal: mix of edges and middle
  return Math.random() < 0.55
    ? Math.random() < 0.5
      ? 0
      : maxIndex
    : Math.floor(Math.random() * (maxIndex + 1));
}

/**
 * Selects which opponent tile and value the bot will guess.
 */
export function chooseBotGuess(
  view: BotPublicView,
  difficulty: BotDifficulty
): BotGuessDecision | null {
  const analyses: SlotAnalysis[] = [];

  for (let oi = 0; oi < view.opponents.length; oi++) {
    const opp = view.opponents[oi];
    for (let si = 0; si < opp.hand.length; si++) {
      const analysis = analyzeOpponentSlot(view, oi, si, difficulty);
      if (analysis) analyses.push(analysis);
    }
  }

  if (analyses.length === 0) return null;

  analyses.sort((a, b) => {
    if (Math.abs(b.confidence - a.confidence) > 0.04) {
      return b.confidence - a.confidence;
    }
    // Hard mode breaks near-ties by finishing off the opponent closest to elimination
    if (difficulty === 'hard' && a.opponentHiddenCount !== b.opponentHiddenCount) {
      return a.opponentHiddenCount - b.opponentHiddenCount;
    }
    return 0;
  });

  if (difficulty === 'easy') {
    const pool = analyses.slice(0, Math.min(3, analyses.length));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    // Occasionally pick a secondary legal candidate to feel approachable for beginners
    let guessValue = chosen.bestValue;
    if (chosen.weightedCandidates.length > 1 && Math.random() < 0.32) {
      const alt = chosen.weightedCandidates[Math.min(1, chosen.weightedCandidates.length - 1)];
      guessValue = alt.value;
    }
    return {
      targetUsername: chosen.targetUsername,
      tileToken: chosen.tileToken,
      slotIndex: chosen.slotIndex,
      guessValue,
      confidence: chosen.confidence,
    };
  }

  const best = analyses[0];
  return {
    targetUsername: best.targetUsername,
    tileToken: best.tileToken,
    slotIndex: best.slotIndex,
    guessValue: best.bestValue,
    confidence: best.confidence,
  };
}

/**
 * Decides whether the bot should chain another guess or pass safely after a correct hit.
 * Respects the real engine penalty rule: missing a chained guess reveals the bot's leftmost hidden tile.
 */
export function shouldBotContinueGuessing(
  view: BotPublicView,
  difficulty: BotDifficulty
): boolean {
  const nextGuess = chooseBotGuess(view, difficulty);
  if (!nextGuess) return false;

  // Check risk of exposing bot's leftmost remaining hidden tile
  const leftmostHidden = view.botHand.find((c) => !c.isRevealed);
  const isHighRiskPenalty =
    !leftmostHidden ||
    leftmostHidden.value === -1 ||
    (leftmostHidden.value >= 4 && leftmostHidden.value <= 7);

  // Check if targeting an opponent with only 1 hidden tile left (elimination / win shot)
  const targetOpp = view.opponents.find((o) => o.username === nextGuess.targetUsername);
  const targetRemaining = targetOpp ? targetOpp.hand.filter((t) => !t.isRevealed).length : 2;
  const isKnockoutShot = targetRemaining === 1;

  if (difficulty === 'easy') {
    return nextGuess.confidence >= 0.9;
  }

  if (difficulty === 'normal') {
    if (nextGuess.confidence >= 0.72) return true;
    if (isKnockoutShot && nextGuess.confidence >= 0.5 && !isHighRiskPenalty) return true;
    return false;
  }

  // Hard mode EV decision
  if (nextGuess.confidence >= 0.85) return true;
  if (isKnockoutShot && nextGuess.confidence >= 0.5) return true;
  if (!isHighRiskPenalty && nextGuess.confidence >= 0.55) return true;
  return false;
}
