import {
  Card,
  GameData,
  initGame,
  repositionJokerCard,
  sortCards,
} from './gameLogic';
import {
  BotDifficulty,
  BotPublicView,
  chooseBotJokerSlot,
  MissedGuessRecord,
} from './botAi';

export interface SoloPlayerMeta {
  username: string;
  isBot: boolean;
  difficulty?: BotDifficulty;
}

export interface SoloMatchState {
  players: SoloPlayerMeta[];
  humanUsername: string;
  difficulty: BotDifficulty;
  game: GameData;
  /** Opaque per-card tokens independent of card value so AI tracks missed guesses fairly across draws. */
  cardTokens: Record<string, string>;
  missedGuesses: MissedGuessRecord[];
}

export const BOT_ROSTER = ['Ada (AI)', 'Turing (AI)', 'Euler (AI)'] as const;

function buildCardTokens(game: GameData): Record<string, string> {
  const allCards: Card[] = [
    ...game.deck,
    ...Object.values(game.hands).flat(),
  ];
  const tokens: Record<string, string> = {};
  allCards.forEach((card, idx) => {
    tokens[card.id] = `t_${idx}_${Math.random().toString(36).slice(2, 7)}`;
  });
  return tokens;
}

function activeSurvivors(hands: Record<string, Card[]>): string[] {
  return Object.keys(hands).filter((u) => (hands[u] || []).some((c) => !c.isRevealed));
}

function nextActiveTurn(usernames: string[], current: string, hands: Record<string, Card[]>): string {
  const active = activeSurvivors(hands);
  if (active.length <= 1) return current;
  const start = usernames.indexOf(current);
  for (let i = 1; i <= usernames.length; i++) {
    const candidate = usernames[(start + i) % usernames.length];
    if (active.includes(candidate)) return candidate;
  }
  return current;
}

/**
 * Starts a fresh local solo match against 1–3 AI opponents using the exact 26-tile gameLogic rules.
 */
export function createSoloMatch(options: {
  humanUsername: string;
  botCount: 1 | 2 | 3;
  difficulty: BotDifficulty;
}): SoloMatchState {
  const { humanUsername, botCount, difficulty } = options;
  const bots: SoloPlayerMeta[] = BOT_ROSTER.slice(0, botCount).map((name) => ({
    username: name,
    isBot: true,
    difficulty,
  }));
  const players: SoloPlayerMeta[] = [
    { username: humanUsername, isBot: false },
    ...bots,
  ];
  const usernames = players.map((p) => p.username);
  const game = initGame(usernames);
  const cardTokens = buildCardTokens(game);

  // Bots privately arrange any opening wildcards immediately
  for (const bot of bots) {
    let hand = game.hands[bot.username] || [];
    const jokers = hand.filter((c) => c.value === -1);
    for (const joker of jokers) {
      const others = hand.filter((c) => c.id !== joker.id);
      const targetIdx = chooseBotJokerSlot(others, difficulty);
      hand = repositionJokerCard(hand, joker.id, targetIdx);
    }
    game.hands[bot.username] = hand;
  }

  // Human participates in the same private opening setup phase (identical to live multiplayer)
  game.turnStatus = 'setup';
  game.setupPending = [humanUsername];
  game.setupArranged = [];

  return {
    players,
    humanUsername,
    difficulty,
    game,
    cardTokens,
    missedGuesses: [],
  };
}

/**
 * Builds a strictly sanitized public view for an AI bot — never exposing opponent hidden values.
 */
export function buildBotPublicView(state: SoloMatchState, botUsername: string): BotPublicView {
  const { game, cardTokens, missedGuesses } = state;
  const botHand = (game.hands[botUsername] || []).map((c) => ({ ...c }));
  const opponents = state.players
    .filter((p) => p.username !== botUsername)
    .map((p) => ({
      username: p.username,
      hand: (game.hands[p.username] || []).map((c) => ({
        token: cardTokens[c.id] || c.id,
        color: c.color,
        value: c.isRevealed ? c.value : null,
        isRevealed: Boolean(c.isRevealed),
      })),
    }));

  const deckBlackCount = game.deck.filter((c) => c.color === 'black').length;
  const deckWhiteCount = game.deck.filter((c) => c.color === 'white').length;

  return {
    botUsername,
    botHand,
    opponents,
    deckBlackCount,
    deckWhiteCount,
    turnStatus:
      game.turnStatus === 'guessing' || game.turnStatus === 'guessing_again'
        ? game.turnStatus
        : 'drawing',
    lastDrawnCard: game.lastDrawnCard ? { ...game.lastDrawnCard } : null,
    missedGuesses: [...missedGuesses],
  };
}

function cloneState(state: SoloMatchState): SoloMatchState {
  return {
    ...state,
    game: JSON.parse(JSON.stringify(state.game)) as GameData,
    missedGuesses: [...state.missedGuesses],
  };
}

export function soloRepositionJoker(
  state: SoloMatchState,
  username: string,
  cardId: string,
  targetIndex: number
): SoloMatchState {
  const next = cloneState(state);
  const hand = next.game.hands[username];
  if (!hand) return state;
  const card = hand.find((c) => c.id === cardId && c.value === -1 && !c.isRevealed);
  if (!card) return state;

  next.game.hands[username] = repositionJokerCard(hand, cardId, targetIndex);
  if (next.game.turnStatus === 'setup') {
    next.game.setupArranged = next.game.setupArranged || [];
    const key = `${username}:${cardId}`;
    if (!next.game.setupArranged.includes(key)) {
      next.game.setupArranged.push(key);
    }
  }
  return next;
}

export function soloConfirmSetup(state: SoloMatchState, username: string): SoloMatchState {
  const next = cloneState(state);
  if (next.game.turnStatus !== 'setup') return state;
  next.game.setupPending = (next.game.setupPending || []).filter((u) => u !== username);
  if (next.game.setupPending.length === 0) {
    next.game.turnStatus = next.game.deck.length === 0 ? 'guessing' : 'drawing';
    next.game.logs = [...next.game.logs, '所有玩家已完成私密手牌整理，游戏开始！'].slice(-100);
  }
  return next;
}

export function soloDraw(
  state: SoloMatchState,
  username: string,
  color: 'black' | 'white'
): SoloMatchState {
  const next = cloneState(state);
  const { game } = next;
  if (game.turnStatus !== 'drawing' || game.currentTurn !== username) return state;

  if (game.deck.length === 0) {
    game.lastDrawnCard = null;
    game.turnStatus = 'guessing';
    return next;
  }

  const idx = game.deck.findIndex((c) => c.color === color);
  if (idx < 0) return state;

  const [card] = game.deck.splice(idx, 1);
  card.owner = username;
  let updatedHand = sortCards([...(game.hands[username] || []), card]);

  // If a bot draws a Wildcard (-), place it immediately according to its difficulty strategy
  const playerMeta = next.players.find((p) => p.username === username);
  if (playerMeta?.isBot && card.value === -1) {
    const others = updatedHand.filter((c) => c.id !== card.id);
    const targetSlot = chooseBotJokerSlot(others, next.difficulty);
    updatedHand = repositionJokerCard(updatedHand, card.id, targetSlot);
  }

  game.hands[username] = updatedHand;
  game.lastDrawnCard = card;
  game.turnStatus = 'guessing';
  game.logs = [
    ...game.logs,
    `${username} 摸了一张${color === 'black' ? '黑色' : '白色'}牌。`,
  ].slice(-100);

  return next;
}

export function soloGuess(
  state: SoloMatchState,
  guesser: string,
  targetUsername: string,
  cardIdOrToken: string,
  guessValue: number
): { nextState: SoloMatchState; outcome: 'hit' | 'miss'; revealedCardId?: string } {
  const next = cloneState(state);
  const { game } = next;
  if (
    !['guessing', 'guessing_again'].includes(game.turnStatus) ||
    game.currentTurn !== guesser ||
    targetUsername === guesser
  ) {
    return { nextState: state, outcome: 'miss' };
  }

  const targetHand = game.hands[targetUsername] || [];
  const card = targetHand.find(
    (c) => c.id === cardIdOrToken || next.cardTokens[c.id] === cardIdOrToken
  );
  if (!card || card.isRevealed) {
    return { nextState: state, outcome: 'miss' };
  }

  const usernames = next.players.map((p) => p.username);
  game.killStats = game.killStats || {};
  for (const name of usernames) {
    if (!game.killStats[name]) game.killStats[name] = { correct: 0, wrong: 0 };
  }

  const cardIndex = targetHand.indexOf(card);
  const display = guessValue === -1 ? '任意百搭牌 [-]' : `[${guessValue}]`;

  if (card.value === guessValue) {
    game.killStats[guesser].correct += 1;
    card.isRevealed = true;
    game.logs = [
      ...game.logs,
      `${guesser} 猜对了 ${targetUsername} 的第 ${cardIndex + 1} 张牌，数值确实是 ${display}！`,
    ].slice(-100);

    const active = activeSurvivors(game.hands);
    if (active.length === 1) {
      game.winner = guesser;
      game.turnStatus = 'ended';
      game.logs = [
        ...game.logs,
        `🎉 恭喜 ${guesser} 击败了所有对手，获得了最后的胜利！`,
      ].slice(-100);
    } else {
      game.turnStatus = 'guessing_again';
      game.lastDrawnCard = null;
    }

    return { nextState: next, outcome: 'hit', revealedCardId: card.id };
  }

  // Miss branch — matches roomService.ts penalty rule identically!
  game.killStats[guesser].wrong += 1;
  next.missedGuesses.push({
    guesser,
    targetUsername,
    tileToken: next.cardTokens[card.id] || card.id,
    guessedValue: guessValue,
    color: card.color,
  });

  game.logs = [
    ...game.logs,
    `${guesser} 猜测 ${targetUsername} 的第 ${cardIndex + 1} 张牌是 ${display}，但是猜错了！`,
  ].slice(-100);

  const ownHand = game.hands[guesser] || [];
  const penalty = game.lastDrawnCard
    ? ownHand.find((item) => item.id === game.lastDrawnCard?.id)
    : ownHand.find((item) => !item.isRevealed);

  let revealedCardId: string | undefined;
  if (penalty) {
    penalty.isRevealed = true;
    revealedCardId = penalty.id;
    game.logs = [...game.logs, `${guesser} 必须公开自己的一张牌。`].slice(-100);
  }

  const active = activeSurvivors(game.hands);
  if (active.length === 1) {
    game.winner = active[0];
    game.turnStatus = 'ended';
    game.logs = [...game.logs, `🎉 猜测失败后胜利者为 ${game.winner}`].slice(-100);
  } else {
    game.currentTurn = nextActiveTurn(usernames, guesser, game.hands);
    game.turnStatus = game.deck.length === 0 ? 'guessing' : 'drawing';
    game.lastDrawnCard = null;
    game.logs = [
      ...game.logs,
      `回合结束。现在是 ${game.currentTurn} 的回合。`,
    ].slice(-100);
  }

  return { nextState: next, outcome: 'miss', revealedCardId };
}

export function soloPass(state: SoloMatchState, username: string): SoloMatchState {
  const next = cloneState(state);
  const { game } = next;
  if (game.turnStatus !== 'guessing_again' || game.currentTurn !== username) return state;

  const usernames = next.players.map((p) => p.username);
  game.currentTurn = nextActiveTurn(usernames, username, game.hands);
  game.turnStatus = game.deck.length === 0 ? 'guessing' : 'drawing';
  game.lastDrawnCard = null;
  game.logs = [
    ...game.logs,
    `${username} 选择结束猜测，跳过回合。现在是 ${game.currentTurn} 的回合。`,
  ].slice(-100);
  return next;
}

export function soloSurrender(state: SoloMatchState, username: string): SoloMatchState {
  const next = cloneState(state);
  const { game } = next;
  (game.hands[username] || []).forEach((c) => {
    c.isRevealed = true;
  });
  game.logs = [
    ...game.logs,
    `🏳️ 玩家 ${username} 选择主动认输，手牌已全部公开！`,
  ].slice(-100);
  const active = activeSurvivors(game.hands);
  if (active.length === 1) {
    game.winner = active[0];
    game.turnStatus = 'ended';
    game.logs = [...game.logs, `🎉 恭喜 ${game.winner} 获得了最后的胜利！`].slice(-100);
  } else {
    const usernames = next.players.map((p) => p.username);
    if (game.currentTurn === username) {
      game.currentTurn = nextActiveTurn(usernames, username, game.hands);
      game.turnStatus = game.deck.length === 0 ? 'guessing' : 'drawing';
      game.lastDrawnCard = null;
    }
  }
  return next;
}
