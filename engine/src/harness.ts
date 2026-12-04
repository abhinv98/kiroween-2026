// The play harness: runs seeded games, gathers hits, examples and new gaps,
// and builds the report (play-engine requirements 3 and 4).

import {
  GameDecider,
  RulesSilent,
  mulberry32,
  streamSeed,
  type Answers,
  type Gap,
  type GameModel,
} from "./core.js";

export const MAX_MOVES = 1000;

export interface Example {
  seed: number;
  moves: string[];
  board: string[];
}

export interface NewGap {
  situation: string;
  reqIds: string[];
  count: number;
  seed: number;
}

export interface Report {
  games: number;
  noWinner: number;
  hits: Record<string, number>;
  examples: Record<string, Example>;
  newGaps: NewGap[];
}

export interface GameResult {
  seed: number;
  moves: number[];
  hits: Set<string>;
  /** For each gap hit, how many moves had been played when it was first hit. */
  firstHitAt: Map<string, number>;
  /** Board after moves[0..n) for each n in firstHitAt. */
  boards: Map<number, string[]>;
  noWinner: boolean;
  silent?: RulesSilent;
}

/** Play one game from its seed. Throws GapBlocksStart if the start needs an answer. */
export function playGame<S>(
  model: GameModel<S>,
  seed: number,
  gaps: Gap[],
  answers: Answers,
  wantBoards: (gapId: string) => boolean = () => true,
): GameResult {
  const decider = new GameDecider(
    new Set(gaps.map((g) => g.id)),
    answers,
    mulberry32(streamSeed(seed, 0)),
  );
  const pick = mulberry32(streamSeed(seed, 1));
  const moves: number[] = [];
  const firstHitAt = new Map<string, number>();
  const boards = new Map<number, string[]>();
  // While a move is being applied, a first hit belongs to that move.
  let applying = false;
  const pending: string[] = [];
  decider.onFirstHit = (gapId) => {
    if (applying) {
      pending.push(gapId);
    } else {
      firstHitAt.set(gapId, moves.length);
      if (wantBoards(gapId) && !boards.has(moves.length)) {
        boards.set(moves.length, model.boardRows(state));
      }
    }
  };

  let silent: RulesSilent | undefined;
  decider.blocking = true;
  const state = model.start(decider.decide);
  let noWinner = false;

  const settlePending = () => {
    if (pending.length === 0) return;
    for (const g of pending) firstHitAt.set(g, moves.length);
    if (pending.some(wantBoards) && !boards.has(moves.length)) {
      boards.set(moves.length, model.boardRows(state));
    }
    pending.length = 0;
  };

  try {
    while (!model.isOver(state)) {
      if (moves.length >= MAX_MOVES) {
        noWinner = true;
        break;
      }
      const legal = model.legalMoves(state, decider.decide);
      decider.blocking = false;
      if (model.isOver(state)) break;
      if (legal.length === 0) {
        throw new Error(`${model.id}: no legal moves but the game is not over (seed ${seed}).`);
      }
      const move = legal[Math.floor(pick() * legal.length)];
      moves.push(move);
      applying = true;
      try {
        model.apply(state, move, decider.decide);
      } finally {
        applying = false;
        settlePending();
      }
    }
  } catch (err) {
    if (!(err instanceof RulesSilent)) throw err;
    silent = err;
  }
  return { seed, moves, hits: decider.hits, firstHitAt, boards, noWinner, silent };
}

/**
 * Replay a game from its seed by applying listed moves. Each move must be legal.
 * Returns the board after the last move. A RulesSilent on the last move ends the
 * replay, as it ended the game.
 */
export function replay<S>(
  model: GameModel<S>,
  seed: number,
  moveStrings: string[],
  gaps: Gap[],
  answers: Answers,
): string[] {
  const decider = new GameDecider(
    new Set(gaps.map((g) => g.id)),
    answers,
    mulberry32(streamSeed(seed, 0)),
  );
  decider.blocking = true;
  const state = model.start(decider.decide);
  for (let i = 0; i < moveStrings.length; i++) {
    const legal = model.legalMoves(state, decider.decide);
    decider.blocking = false;
    const move = legal.find((m) => model.moveToString(m) === moveStrings[i]);
    if (move === undefined) {
      throw new Error(`Move ${i + 1} (${moveStrings[i]}) is not legal in the replay of seed ${seed}.`);
    }
    try {
      model.apply(state, move, decider.decide);
    } catch (err) {
      if (err instanceof RulesSilent && i === moveStrings.length - 1) break;
      throw err;
    }
  }
  return model.boardRows(state);
}

export interface RunOptions {
  games: number;
  firstSeed?: number;
}

/** Play many seeded games and build the report. */
export function runGames<S>(
  model: GameModel<S>,
  gaps: Gap[],
  answers: Answers,
  { games, firstSeed = 1 }: RunOptions,
): Report {
  const hits = new Map<string, number>();
  const examples = new Map<string, Example>();
  const newGaps = new Map<string, NewGap>();
  let noWinner = 0;

  for (let i = 0; i < games; i++) {
    const seed = firstSeed + i;
    const r = playGame(model, seed, gaps, answers, (g) => !examples.has(g));
    if (r.noWinner) noWinner++;
    for (const g of r.hits) {
      hits.set(g, (hits.get(g) ?? 0) + 1);
      if (!examples.has(g)) {
        const n = r.firstHitAt.get(g)!;
        examples.set(g, {
          seed,
          moves: r.moves.slice(0, n).map((m) => model.moveToString(m)),
          board: r.boards.get(n)!,
        });
      }
    }
    if (r.silent) {
      const key = JSON.stringify([r.silent.situation, r.silent.reqIds]);
      const entry = newGaps.get(key);
      if (entry) entry.count++;
      else newGaps.set(key, { situation: r.silent.situation, reqIds: r.silent.reqIds, count: 1, seed });
    }
  }

  // Keep gaps in gaps.json order so the report reads the same way every run.
  const order = gaps.map((g) => g.id).filter((id) => hits.has(id));
  return {
    games,
    noWinner,
    hits: Object.fromEntries(order.map((id) => [id, hits.get(id)!])),
    examples: Object.fromEntries(order.map((id) => [id, examples.get(id)!])),
    newGaps: [...newGaps.values()],
  };
}
