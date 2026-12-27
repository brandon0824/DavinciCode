import { describe, it, expect } from 'vitest';
import {
  analyzeOpponentSlot,
  BotPublicView,
  chooseBotDrawColor,
  chooseBotGuess,
  shouldBotContinueGuessing,
} from './botAi';
import {
  buildBotPublicView,
  createSoloMatch,
  soloConfirmSetup,
  soloDraw,
  soloGuess,
  soloPass,
} from './soloEngine';

describe('botAi fair deduction & soloEngine rules', () => {
  it('never leaks hidden opponent tile values inside buildBotPublicView', () => {
    const match = createSoloMatch({
      humanUsername: 'You',
      botCount: 2,
      difficulty: 'hard',
    });
    const started = soloConfirmSetup(match, 'You');
    const view = buildBotPublicView(started, 'Ada (AI)');

    for (const opp of view.opponents) {
      for (const tile of opp.hand) {
        if (!tile.isRevealed) {
          expect(tile.value).toBeNull();
        }
        // Opaque token must not encode the real numeric value or 'joker'
        expect(tile.token.startsWith('t_')).toBe(true);
      }
    }
  });

  it('100% deduces forced Black Wildcard (-) between revealed White 5 and Black 6', () => {
    const view: BotPublicView = {
      botUsername: 'Ada (AI)',
      botHand: [
        { id: 'black-1', color: 'black', value: 1, isRevealed: false, owner: 'Ada (AI)' },
      ],
      opponents: [
        {
          username: 'You',
          hand: [
            { token: 't1', color: 'white', value: 5, isRevealed: true },
            { token: 't2', color: 'black', value: null, isRevealed: false },
            { token: 't3', color: 'black', value: 6, isRevealed: true },
          ],
        },
      ],
      deckBlackCount: 5,
      deckWhiteCount: 5,
      turnStatus: 'guessing',
      lastDrawnCard: null,
      missedGuesses: [],
    };

    const slot = analyzeOpponentSlot(view, 0, 1, 'hard');
    expect(slot).not.toBeNull();
    expect(slot?.standardCandidates).toEqual([]);
    expect(slot?.wildcardCandidate).toBe(true);
    expect(slot?.bestValue).toBe(-1);
    expect(slot?.confidence).toBe(1);
  });

  it('deduces exact White 8 between Black 7 and White 9 when holding White 7 and wildcards are seen', () => {
    const view: BotPublicView = {
      botUsername: 'Ada (AI)',
      botHand: [
        { id: 'white-7', color: 'white', value: 7, isRevealed: false, owner: 'Ada (AI)' },
        { id: 'white-joker', color: 'white', value: -1, isJoker: true, isRevealed: false, owner: 'Ada (AI)' },
      ],
      opponents: [
        {
          username: 'You',
          hand: [
            { token: 't1', color: 'black', value: 7, isRevealed: true },
            { token: 't2', color: 'white', value: null, isRevealed: false },
            { token: 't3', color: 'white', value: 9, isRevealed: true },
          ],
        },
      ],
      deckBlackCount: 3,
      deckWhiteCount: 3,
      turnStatus: 'guessing',
      lastDrawnCard: null,
      missedGuesses: [],
    };

    const decision = chooseBotGuess(view, 'normal');
    expect(decision).not.toBeNull();
    expect(decision?.guessValue).toBe(8);
    expect(decision?.confidence).toBe(1);
  });

  it('hard bot passes on a 50/50 chain guess when its leftmost hidden tile is a central pivot (6)', () => {
    const view: BotPublicView = {
      botUsername: 'Ada (AI)',
      botHand: [
        { id: 'black-6', color: 'black', value: 6, isRevealed: false, owner: 'Ada (AI)' },
        { id: 'white-joker', color: 'white', value: -1, isJoker: true, isRevealed: true, owner: 'Ada (AI)' },
      ],
      opponents: [
        {
          username: 'You',
          hand: [
            { token: 't0', color: 'black', value: null, isRevealed: false },
            { token: 't1', color: 'white', value: 2, isRevealed: true },
            { token: 't2', color: 'white', value: null, isRevealed: false },
            { token: 't3', color: 'white', value: 5, isRevealed: true },
          ],
        },
      ],
      deckBlackCount: 4,
      deckWhiteCount: 4,
      turnStatus: 'guessing_again',
      lastDrawnCard: null,
      missedGuesses: [],
    };

    expect(shouldBotContinueGuessing(view, 'hard')).toBe(false);
  });

  it('completes full 2P, 3P, and 4P bot-simulated matches cleanly to a winner without stalling', () => {
    for (const botCount of [1, 2, 3] as const) {
      let state = createSoloMatch({
        humanUsername: 'SimPlayer',
        botCount,
        difficulty: 'normal',
      });
      state = soloConfirmSetup(state, 'SimPlayer');

      let steps = 0;
      while (!state.game.winner && steps < 300) {
        steps += 1;
        const actor = state.game.currentTurn;
        const view = buildBotPublicView(state, actor);

        if (state.game.turnStatus === 'drawing') {
          const color = chooseBotDrawColor(view, 'normal');
          if (color) {
            state = soloDraw(state, actor, color);
          } else {
            state = soloDraw(state, actor, 'black');
          }
        } else if (state.game.turnStatus === 'guessing') {
          const guess = chooseBotGuess(view, 'normal');
          expect(guess).not.toBeNull();
          if (guess) {
            state = soloGuess(state, actor, guess.targetUsername, guess.tileToken, guess.guessValue).nextState;
          }
        } else if (state.game.turnStatus === 'guessing_again') {
          if (shouldBotContinueGuessing(view, 'normal')) {
            const guess = chooseBotGuess(view, 'normal');
            if (guess) {
              state = soloGuess(state, actor, guess.targetUsername, guess.tileToken, guess.guessValue).nextState;
            } else {
              state = soloPass(state, actor);
            }
          } else {
            state = soloPass(state, actor);
          }
        }
      }

      expect(state.game.winner).toBeTruthy();
      expect(state.game.turnStatus).toBe('ended');
      expect(steps).toBeLessThan(300);
    }
  });
});
