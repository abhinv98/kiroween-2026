// Shared pieces of the play engine: seeded random numbers, decide, errors and
// the model interface every game implements.

export type Reading = "a" | "b";

export interface Gap {
  id: string;
  kind: "silent" | "conflict" | "ambiguous";
  lines: number[];
  question: string;
  readings: { a: string; b: string };
}

export type Answers = Record<string, Reading>;

/** mulberry32: small, fast, seeded. Returns floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mix a game seed and a stream number into a fresh 32-bit seed. */
export function streamSeed(seed: number, stream: number): number {
  let h = (Math.imul(seed >>> 0, 0x9e3779b1) ^ Math.imul(stream + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** Play reached a situation no requirement covers and no gap lists. */
export class RulesSilent extends Error {
  constructor(
    public readonly situation: string,
    public readonly reqIds: string[],
  ) {
    super(`Rules silent (${reqIds.join(", ")}): ${situation}`);
    this.name = "RulesSilent";
  }
}

/** An unanswered gap must be resolved before the first move can be made. */
export class GapBlocksStart extends Error {
  constructor(public readonly gapId: string) {
    super(`Gap ${gapId} must be answered before play can start.`);
    this.name = "GapBlocksStart";
  }
}

export type Decide = <T>(gapId: string, readingA: T, readingB: T) => T;

/**
 * One game's decide function (play-engine requirement 2).
 * - Answered gaps apply the designer's reading and are not counted.
 * - Unanswered gaps are counted as hit and get a seeded random reading,
 *   held for the rest of the game.
 * - While `blocking` is set (building the start, producing the first move),
 *   an unanswered gap halts the run instead of being chosen.
 */
export class GameDecider {
  readonly hits = new Set<string>();
  private readonly held = new Map<string, Reading>();
  blocking = false;
  onFirstHit: (gapId: string) => void = () => {};

  constructor(
    private readonly gapIds: ReadonlySet<string>,
    private readonly answers: Answers,
    private readonly rng: () => number,
  ) {}

  decide: Decide = <T>(gapId: string, readingA: T, readingB: T): T => {
    if (!this.gapIds.has(gapId)) {
      throw new Error(`The model asked about ${gapId}, which is not in gaps.json.`);
    }
    const answer = this.answers[gapId];
    if (answer === "a") return readingA;
    if (answer === "b") return readingB;
    if (this.blocking) throw new GapBlocksStart(gapId);
    if (!this.hits.has(gapId)) {
      this.hits.add(gapId);
      this.onFirstHit(gapId);
    }
    let reading = this.held.get(gapId);
    if (reading === undefined) {
      reading = this.rng() < 0.5 ? "a" : "b";
      this.held.set(gapId, reading);
    }
    return reading === "a" ? readingA : readingB;
  };
}

/** What a game model must provide to the play harness. */
export interface GameModel<S> {
  readonly id: string;
  /** Build the starting position. May call decide. */
  start(decide: Decide): S;
  /** Legal moves for the side to move, as numbers. May end the game (state.over). */
  legalMoves(state: S, decide: Decide): number[];
  /** Play one move, in place. May end the game. */
  apply(state: S, move: number, decide: Decide): void;
  isOver(state: S): boolean;
  /** True when the game ended with a winner. */
  hasWinner(state: S): boolean;
  moveToString(move: number): string;
  boardRows(state: S): string[];
}
