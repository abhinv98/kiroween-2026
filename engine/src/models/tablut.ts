// The Tablut model, built only from .kiro/specs/tablut-rules/requirements.md
// (requirement IDs like "R14.1" below) and games/tablut/board.json.
// Every gap is handed to decide(); every unlisted silence raises RulesSilent.

import { RulesSilent, type Decide, type GameModel } from "../core.js";

export interface BoardFile {
  size: number;
  rows: string[][];
}

type Side = "S" | "M";
type Winner = "swedes" | "muscovites" | null;

export interface TablutState {
  cells: string[]; // "K" king, "S" Swede, "M" Muscovite, "." empty
  toMove: Side | null; // null until the first move is produced (G16)
  secured: number; // square where law 5 made the king's exit certain (G13 b), or -1
  passes: number; // turns missed in a row (G8 b)
  seen: Record<string, true>; // positions so far (G12)
  call: string | null; // last raichi / tuichu call (R11.1)
  over: boolean;
  winner: Winner;
  end: "escape" | "taken" | "no move" | null;
}

// Directions: up, down, left, right, then the four diagonals.
const ORTH: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAG: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const OFF_NAMES = ["top", "bottom", "left", "right"];
const OFF = 200; // move target codes 200..203 mean "off the board" in ORTH[d]

type Ways = number[][]; // each way: the squares from the king outwards
type LawResult = Ways | null | "unresolved";

const silent = {
  kingTurn:
    "It is the Swedes' turn and the king could move, but under reading b of G22 the king has his own turn, and the rules do not say where his turn comes in the order of play.",
  bothStuck:
    "Neither side has a piece that can move. Under reading b of G8 each side would miss its turn for ever.",
  repeat:
    "The same position has come back. Reading a of G12 ends the game when a position keeps coming back, but does not say how many times.",
  order:
    "In one move, a piece was trapped by its own side's move while one of the pieces trapping it was also taken. The rules do not say which is taken first.",
  manyWays: "More than two ways are open for the king. Law 6 names a call only for one way and for two.",
  unpaired: (law: string) =>
    `The king stands on a square the board marks for ${law}, but the board's letters for that law cannot be matched up in only one way.`,
  noPattern: (law: string) =>
    `Under reading a of G2, ${law} works wherever the pieces stand in the same pattern, but the board's lettered squares for that law do not all show the same pattern.`,
};

export function createTablut(board: BoardFile): GameModel<TablutState> {
  const n = board.size;
  if (board.rows.length !== n || board.rows.some((r) => r.length !== n)) {
    throw new Error(`board.json says size ${n} but its rows are not ${n} by ${n}.`);
  }
  const labels = board.rows.flat();
  const rowOf = (i: number) => Math.floor(i / n);
  const colOf = (i: number) => i % n;
  const step = (i: number, [dr, dc]: [number, number]) => {
    const r = rowOf(i) + dr;
    const c = colOf(i) + dc;
    return r < 0 || r >= n || c < 0 || c >= n ? -1 : r * n + c;
  };
  const isEdge = (i: number) => {
    const r = rowOf(i), c = colOf(i);
    return r === 0 || c === 0 || r === n - 1 || c === n - 1;
  };
  const where = (label: string) => labels.flatMap((l, i) => (l === label ? [i] : []));
  const embroidered = (i: number) => labels[i].startsWith("*");

  const castles = where("castle");
  if (castles.length !== 1) throw new Error("board.json must mark exactly one castle.");
  const castle = castles[0];
  const twos = where("2");
  const threes = where("3");

  // A run of squares from `from` in direction d carrying `want` labels in order.
  const run = (from: number, d: [number, number], want: string[]) => {
    const out: number[] = [];
    let t = from;
    for (const w of want) {
      t = step(t, d);
      if (t < 0 || labels[t] !== w) return null;
      out.push(t);
    }
    return out;
  };
  const endsAtEdge = (way: number[], d: [number, number]) => step(way[way.length - 1], d) === -1;

  // ---- Law 3 road (R8.1): b, then e, i, m on the next squares in a right line.
  const law3Exact = new Map<number, LawResult>();
  for (const b of where("b")) {
    const found = ORTH.map((d) => run(b, d, ["e", "i", "m"])).filter((w): w is number[] => w !== null);
    law3Exact.set(b, found.length === 1 ? [found[0]] : "unresolved");
  }
  // Pattern (G2 a): every paired road must have the same shape: three squares out to the edge.
  const law3PatternOk =
    law3Exact.size > 0 &&
    [...law3Exact.entries()].every(([b, w]) => {
      if (w === "unresolved" || w === null) return false;
      const d = ORTH.find((dd) => step(b, dd) === w[0][0])!;
      return endsAtEdge(w[0], d);
    });

  // ---- Law 5 ways (R10.1): from e, f and g one way, i and m another.
  const law5Exact = new Map<number, LawResult>();
  for (const e of where("e")) {
    const fg = ORTH.map((d) => run(e, d, ["f", "g"])).filter((w): w is number[] => w !== null);
    const im = ORTH.map((d) => run(e, d, ["i", "m"])).filter((w): w is number[] => w !== null);
    law5Exact.set(e, fg.length === 1 && im.length === 1 ? [fg[0], im[0]] : "unresolved");
  }
  const law5PatternOk =
    law5Exact.size > 0 &&
    [...law5Exact.entries()].every(([e, w]) => {
      if (w === "unresolved" || w === null) return false;
      const ds = w.map((way) => ORTH.find((dd) => step(e, dd) === way[0])!);
      const perpendicular = ds[0][0] * ds[1][0] + ds[0][1] * ds[1][1] === 0;
      return perpendicular && w.every((way, k) => way.length === 2 && endsAtEdge(way, ds[k]));
    });

  // ---- Law 11 squares (R16.1): the squares a, A and 3 adjoining a 2.
  const law11Exact = new Map<number, LawResult>();
  for (const t of twos) {
    const nb = ORTH.map((d) => step(t, d)).filter((x) => x >= 0);
    const pick = (l: string) => nb.filter((x) => labels[x] === l);
    const [a, A, three] = [pick("a"), pick("A"), pick("3")];
    if (a.length === 0 || A.length === 0 || three.length === 0) law11Exact.set(t, null);
    else if (a.length > 1 || A.length > 1 || three.length > 1) law11Exact.set(t, "unresolved");
    else law11Exact.set(t, [[a[0], A[0], three[0]]]);
  }
  // Pattern: in every paired case, 3 faces away from the castle and a, A face each other.
  const law11PatternOk = [...law11Exact.entries()].every(([t, w]) => {
    if (w === null) return true;
    if (w === "unresolved") return false;
    const [a, A, three] = w[0];
    const dr = rowOf(t) - rowOf(castle), dc = colOf(t) - colOf(castle);
    return (
      step(t, [dr, dc]) === three &&
      rowOf(a) + rowOf(A) === 2 * rowOf(t) &&
      colOf(a) + colOf(A) === 2 * colOf(t)
    );
  }) && [...law11Exact.values()].some((w) => Array.isArray(w));

  function law3Pattern(k: number): LawResult {
    const ways = ORTH.flatMap((d) => {
      const w = [step(k, d)];
      while (w.length < 3 && w[w.length - 1] >= 0) w.push(step(w[w.length - 1], d));
      return w.every((x) => x >= 0) && endsAtEdge(w, d) ? [w] : [];
    });
    return ways.length ? ways : null;
  }
  function law5Pattern(k: number): LawResult {
    const ways = ORTH.flatMap((d) => {
      const a = step(k, d);
      const b = a >= 0 ? step(a, d) : -1;
      return b >= 0 && step(b, d) === -1 ? [[a, b]] : [];
    });
    if (ways.length < 2) return null;
    if (ways.length > 2) return "unresolved";
    return ways;
  }
  function law11Pattern(k: number): LawResult {
    if (labels[k] !== "2") return null;
    const nb = ORTH.map((d) => step(k, d)).filter((x) => x >= 0 && x !== castle);
    return nb.length === 3 && nb.length + 1 === ORTH.filter((d) => step(k, d) >= 0).length ? [nb] : null;
  }

  /**
   * Laws 3, 5 and 11 name lettered squares (G2). Work out the law on the exact
   * lettered squares and on the same pattern anywhere; ask G2 only when the
   * two give different results for what `matters` measures.
   */
  function lettered(
    k: number,
    decide: Decide,
    law: string,
    reqId: string,
    exact: Map<number, LawResult>,
    pattern: (k: number) => LawResult,
    patternOk: boolean,
    matters: (w: Ways | null) => unknown,
  ): Ways | null {
    const ex = exact.has(k) ? exact.get(k)! : null;
    const pa = patternOk ? pattern(k) : "unresolved";
    const resolved = (w: LawResult, reading: "a" | "b"): Ways | null => {
      if (w !== "unresolved") return w;
      throw new RulesSilent(reading === "b" ? silent.unpaired(law) : silent.noPattern(law), [reqId]);
    };
    if (ex !== "unresolved" && pa !== "unresolved" && JSON.stringify(matters(ex)) === JSON.stringify(matters(pa))) {
      return ex ?? pa;
    }
    return decide("G2", "a", "b") === "a" ? resolved(pa, "a") : resolved(ex, "b");
  }

  const clear = (s: TablutState, way: number[]) => way.every((x) => s.cells[x] === ".");
  const law3Roads = (s: TablutState, k: number, decide: Decide) =>
    (lettered(k, decide, "law 3", "R8.1", law3Exact, law3Pattern, law3PatternOk, (w) =>
      (w ?? []).filter((x) => clear(s, x)).map(String),
    ) ?? []).filter((x) => clear(s, x));
  const law5Ways = (s: TablutState, k: number, decide: Decide) =>
    lettered(k, decide, "law 5", "R10.1", law5Exact, law5Pattern, law5PatternOk, (w) =>
      w ? w.filter((x) => clear(s, x)).length : 0,
    );
  const law11Squares = (s: TablutState, k: number, decide: Decide) =>
    lettered(k, decide, "law 11", "R16.1", law11Exact, law11Pattern, law11PatternOk, (w) =>
      w ? w[0].every((x) => s.cells[x] === "M") : false,
    );
  const law3Candidates = new Set<number>([...law3Exact.keys()]);
  const law5Candidates = new Set<number>([...law5Exact.keys()]);
  for (let i = 0; i < n * n; i++) {
    if (law3PatternOk && law3Pattern(i)) law3Candidates.add(i);
    if (law5PatternOk && law5Pattern(i)) law5Candidates.add(i);
  }

  const kingAt = (s: TablutState) => s.cells.indexOf("K");
  const sideOf = (p: string): Side | null => (p === "M" ? "M" : p === "S" || p === "K" ? "S" : null);

  // ---------------------------------------------------------------- setup

  /** R1.1, R2.1, R3.1, R4.1: the start, checked against the readings of G1, G5 and G6. */
  function start(decide: Decide): TablutState {
    const size = decide("G1", 9, 11);
    if (size !== n) {
      throw new Error(`Your answer to G1 gives a board ${size} by ${size}, but board.json is ${n} by ${n}.`);
    }
    const around = (ds: [number, number][], dist: number) =>
      ds.map(([dr, dc]) => step(castle, [dr * dist, dc * dist])).sort((a, b) => a - b);
    const same = (a: number[], b: number[]) => JSON.stringify([...a].sort((x, y) => x - y)) === JSON.stringify(b);
    const layout = decide("G5", "cross", "ring");
    const want2 = around(ORTH, 1);
    const want3 = layout === "cross" ? around(ORTH, 2) : around(DIAG, 1);
    if (!same(twos, want2) || !same(threes, want3)) {
      throw new Error(`Your answer to G5 puts the Swedes in a ${layout}, but board.json marks 2 and 3 differently.`);
    }
    const shape = decide("G6", "row of four", "three and one inside");
    const m = (n - 1) / 2;
    const sideSets = (k: number): number[][] => {
      // k-th side, as offsets along the side and depth from the edge.
      const at = (along: number, depth: number) =>
        [depth * n + along, (n - 1 - depth) * n + along, along * n + depth, along * n + (n - 1 - depth)][k];
      if (shape === "three and one inside") return Number.isInteger(m) ? [[m - 1, m, m + 1].map((a) => at(a, 0)).concat(at(m, 1))] : [];
      const starts = Number.isInteger(m) ? [m - 2, m - 1] : [m - 1.5];
      return starts.map((s0) => [0, 1, 2, 3].map((x) => at(s0 + x, 0)));
    };
    const stars = labels.flatMap((l, i) => (l.startsWith("*") ? [i] : []));
    const fits = [0, 1, 2, 3].every((k) =>
      sideSets(k).some((set) => set.every((i) => stars.includes(i))),
    ) && stars.length === 16;
    if (!fits) {
      throw new Error(`Your answer to G6 (${shape}) does not match the embroidered squares in board.json.`);
    }
    const cells = labels.map((l, i) =>
      i === castle ? "K" : l === "2" || l === "3" ? "S" : l.startsWith("*") ? "M" : ".",
    );
    const count = (p: string) => cells.filter((c) => c === p).length;
    if (count("K") + count("S") + count("M") !== 25 || count("S") !== 8 || count("M") !== 16) {
      throw new Error("board.json does not give 1 king, 8 Swedes and 16 Muscovites (R1.1, R3.1, R4.1).");
    }
    return { cells, toMove: null, secured: -1, passes: 0, seen: {}, call: null, over: false, winner: null, end: null };
  }

  // ---------------------------------------------------------------- moves

  /** R6.1, R7.1, R12.1 (right lines, no passing over pieces, any distance); R2.1 castle; G3, G4, G7. */
  function slides(s: TablutState, from: number, decide: Decide, out: number[]) {
    const piece = s.cells[from];
    for (const d of ORTH) {
      for (let t = step(from, d); t >= 0 && s.cells[t] === "."; t = step(t, d)) {
        if (t === castle) {
          if (piece === "K") {
            if (decide("G4", true, false)) out.push(from * 256 + t);
          } else if (!decide("G3", true, false)) {
            break; // the empty castle blocks the way
          }
          continue; // no other person can stop on the castle (R2.1)
        }
        if (embroidered(t) && piece !== "M") {
          if (decide("G7", true, false)) out.push(from * 256 + t);
          continue;
        }
        out.push(from * 256 + t);
      }
    }
  }

  /** Ways off the board for the king (G9 b): law 3 roads (R8.1) and secured law 5 ways (R10.1, G13 b). */
  function exits(s: TablutState, k: number, decide: Decide, out: number[]) {
    const mayHaveRoad = law3Candidates.has(k);
    const mayHaveWay = s.secured === k;
    if (!mayHaveRoad && !mayHaveWay) return;
    const quick = (ways: LawResult) => Array.isArray(ways) && ways.some((w) => clear(s, w));
    const roadPossible = mayHaveRoad && (quick(law3Exact.get(k) ?? null) || (law3PatternOk && quick(law3Pattern(k))));
    const wayPossible = mayHaveWay && (law5Ways(s, k, decide) ?? []).some((w) => clear(s, w));
    if (!roadPossible && !wayPossible) return;
    if (decide("G9", "edge square", "off the board") === "edge square") return; // moving to the edge is an ordinary move
    const ways = [...(roadPossible ? law3Roads(s, k, decide) : []), ...(wayPossible ? (law5Ways(s, k, decide) ?? []).filter((w) => clear(s, w)) : [])];
    const dirs = new Set(ways.map((w) => ORTH.findIndex((d) => step(k, d) === w[0])));
    for (const d of [...dirs].sort()) out.push(k * 256 + OFF + d);
  }

  function generate(s: TablutState, side: Side, decide: Decide): number[] {
    const out: number[] = [];
    const piece = side === "S" ? "S" : "M";
    for (let i = 0; i < s.cells.length; i++) if (s.cells[i] === piece) slides(s, i, decide, out);
    if (side === "S") {
      const k = kingAt(s);
      if (k >= 0 && ORTH.some((d) => step(k, d) >= 0 && s.cells[step(k, d)] === ".")) {
        // R13.1: only the Swedes and the Muscovites are named as taking turns.
        if (!decide("G22", true, false)) throw new RulesSilent(silent.kingTurn, ["R13.1"]);
        slides(s, k, decide, out);
        exits(s, k, decide, out);
      }
    }
    return out;
  }

  /** R13.1 turns, with G16 (who starts) and G8 (no move). */
  function legalMoves(s: TablutState, decide: Decide): number[] {
    if (s.over) return [];
    if (s.toMove === null) s.toMove = decide<Side>("G16", "S", "M");
    let moves = generate(s, s.toMove, decide);
    if (moves.length > 0) return moves;
    const other: Side = s.toMove === "S" ? "M" : "S";
    if (decide("G8", "loses", "misses turn") === "loses") {
      s.over = true;
      s.winner = other === "S" ? "swedes" : "muscovites";
      s.end = "no move";
      return [];
    }
    s.toMove = other;
    s.passes++;
    moves = generate(s, s.toMove, decide);
    if (moves.length === 0) throw new RulesSilent(silent.bothStuck, ["R13.1"]);
    return moves;
  }

  // ---------------------------------------------------------------- traps

  interface Trap {
    victim: number;
    jaws: number[];
    own: boolean; // closed by the trapped piece's own side (G17)
    king: boolean;
  }

  /** R14.1 (law 9) with G18, G19; R15.2 (law 10, Swede beside the king) with G20. */
  function manTrap(s: TablutState, v: number, to: number, decide: Decide): Trap | null {
    const p = s.cells[v];
    if (p !== "S" && p !== "M") return null;
    const c = s.cells;
    const axesOf = (ds: [number, number][]) =>
      ds === ORTH ? [ORTH[0], ORTH[2]] : [DIAG[0], DIAG[1]];
    const jawPair = (d: [number, number]) => {
      const a = step(v, d);
      const b = step(v, [-d[0], -d[1]]);
      return a >= 0 && b >= 0 ? [a, b] : null;
    };
    const touches = (sq: number[]) => sq.includes(to) || v === to;
    const own = sideOf(c[to]) === sideOf(p);
    const trap = (jaws: number[]): Trap => ({ victim: v, jaws, own, king: false });
    const plain = p === "S" ? (x: string) => x === "M" : (x: string) => x === "S";

    // Law 9 along a row or column (both readings of G18).
    const found: { jaws: number[]; diag: boolean; kingJaw: boolean }[] = [];
    for (const diag of [false, true]) {
      for (const d of axesOf(diag ? DIAG : ORTH)) {
        const j = jawPair(d);
        if (!j || !touches(j)) continue;
        const [x, y] = [c[j[0]], c[j[1]]];
        if (plain(x) && plain(y)) found.push({ jaws: j, diag, kingJaw: false });
        else if (p === "M" && ((x === "K" && plain(y)) || (y === "K" && plain(x)))) found.push({ jaws: j, diag, kingJaw: true });
      }
    }
    const order = [
      found.find((f) => !f.diag && !f.kingJaw),
      found.find((f) => !f.diag && f.kingJaw),
      found.find((f) => f.diag && !f.kingJaw),
      found.find((f) => f.diag && f.kingJaw),
    ];
    for (const f of order) {
      if (!f) continue;
      if (f.kingJaw && !decide("G19", true, false)) continue;
      if (f.diag && !decide("G18", false, true)) continue;
      return trap(f.jaws);
    }

    if (p === "S") {
      // R15.2: king in the castle, enemies on three 2s, this Swede on the fourth, an enemy on the 3 next to it.
      const k = kingAt(s);
      if (k === castle && twos.includes(v)) {
        const others = twos.filter((t) => t !== v);
        const three = ORTH.map((d) => step(v, d)).find((x) => x >= 0 && labels[x] === "3" && c[x] === "M");
        if (three !== undefined && others.every((t) => c[t] === "M")) {
          const sq = [castle, ...others, three];
          if (touches(sq)) return trap(sq);
        }
      }
      // G20: a Swede between his own king and a Muscovite, anywhere else.
      for (const d of ORTH) {
        const kk = step(v, d);
        const mm = step(v, [-d[0], -d[1]]);
        if (kk >= 0 && mm >= 0 && c[kk] === "K" && c[mm] === "M" && touches([kk, mm])) {
          if (decide("G20", false, true)) return trap([kk, mm]);
        }
      }
    }
    return null;
  }

  /** R15.3 (prisoner in the castle), R16.1 (law 11, with G2) and G21 (anywhere else). */
  function kingTrap(s: TablutState, to: number, decide: Decide): Trap | null {
    const k = kingAt(s);
    if (k < 0 || (to !== k && !ORTH.some((d) => step(k, d) === to))) return null;
    const own = to === k;
    const c = s.cells;
    if (k === castle) {
      return twos.every((t) => c[t] === "M") ? { victim: k, jaws: twos, own, king: true } : null;
    }
    if (labels[k] === "2") {
      const w = law11Squares(s, k, decide);
      return w && w[0].every((x) => c[x] === "M") ? { victim: k, jaws: w[0], own, king: true } : null;
    }
    const nb = ORTH.map((d) => step(k, d));
    if (nb.every((x) => x >= 0 && c[x] === "M") && decide("G21", false, true)) {
      return { victim: k, jaws: nb, own, king: true };
    }
    return null;
  }

  // ---------------------------------------------------------------- apply

  function escaped(s: TablutState, decide: Decide) {
    // R9.1: the contest is at an end. G11: who wins.
    s.over = true;
    s.end = "escape";
    s.winner = decide<Winner>("G11", "swedes", null);
  }

  function apply(s: TablutState, move: number, decide: Decide) {
    const from = Math.floor(move / 256);
    const to = move % 256;
    const piece = s.cells[from];
    s.call = null;
    if (to >= OFF) {
      // The king leaves the board by a clear way (G9 b with R8.1 or R10.1).
      s.cells[from] = ".";
      escaped(s, decide);
      return;
    }
    s.cells[to] = piece;
    s.cells[from] = ".";
    if (piece === "K") s.secured = -1;

    // Traps closed by this move.
    const near = new Set<number>([to]);
    for (const d of [...ORTH, ...DIAG]) {
      const x = step(to, d);
      if (x >= 0) near.add(x);
    }
    if (s.cells[castle] === "K") for (const t of twos) near.add(t);
    const traps: Trap[] = [];
    for (const v of [...near].sort((a, b) => a - b)) {
      const t = manTrap(s, v, to, decide);
      if (t) traps.push(t);
    }
    const kt = kingTrap(s, to, decide);
    if (kt) traps.push(kt);
    const happen = traps.filter((t) => !t.own || decide("G17", false, true));
    if (happen.some((t) => t.own)) {
      for (const a of happen) {
        if (happen.some((b) => b !== a && b.jaws.includes(a.victim))) throw new RulesSilent(silent.order, ["R14.1"]);
      }
    }
    for (const t of happen) if (!t.king) s.cells[t.victim] = ".";
    if (happen.some((t) => t.king)) {
      // R17.1: the war is over and the conqueror is the Muscovites.
      s.over = true;
      s.end = "taken";
      s.winner = "muscovites";
      return;
    }

    const k = kingAt(s);
    // G9: the king stands on the edge of the board.
    if (piece === "K" && isEdge(to) && decide("G9", "edge square", "off the board") === "edge square") {
      escaped(s, decide);
      return;
    }
    if (k >= 0 && law5Candidates.has(k)) lawFive(s, k, decide);
    if (s.over) return;
    if (k >= 0 && (law3Candidates.has(k) || law5Candidates.has(k))) lawSix(s, k, decide);

    s.toMove = s.toMove === "S" ? "M" : "S";
    s.passes = 0;
    const key = s.cells.join("") + s.toMove;
    if (s.seen[key]) {
      if (decide("G12", true, false)) throw new RulesSilent(silent.repeat, ["R13.1", "R9.1", "R17.1"]);
    }
    s.seen[key] = true;
  }

  /** R10.1 (law 5), with G2, G10 and G13. */
  function lawFive(s: TablutState, k: number, decide: Decide) {
    const ways = law5Ways(s, k, decide);
    if (!ways) return;
    const open = ways.filter((w) => clear(s, w)).length;
    if (open === 0) return;
    if (open === 1 && !decide("G10", false, true)) return;
    if (decide("G13", "escaped", "not yet") === "escaped") escaped(s, decide);
    else s.secured = k;
  }

  /** R11.1 (law 6): raichi for a free passage, with G14 for two. */
  function lawSix(s: TablutState, k: number, decide: Decide) {
    const roads = law3Candidates.has(k) ? law3Roads(s, k, decide) : [];
    const ways = law5Candidates.has(k) ? (law5Ways(s, k, decide) ?? []).filter((w) => clear(s, w)) : [];
    const free = roads.length + ways.length;
    if (free === 0) return;
    if (free > 2) throw new RulesSilent(silent.manyWays, ["R11.1"]);
    s.call = free === 1 ? "raichi" : decide("G14", "tuichu", "raichi, tuichu");
  }

  const sq = (i: number) => `r${rowOf(i) + 1}c${colOf(i) + 1}`;

  return {
    id: "tablut",
    start,
    legalMoves,
    apply,
    isOver: (s) => s.over,
    hasWinner: (s) => s.winner !== null,
    moveToString: (m) => {
      const from = Math.floor(m / 256), to = m % 256;
      return to >= OFF ? `${sq(from)}-off-${OFF_NAMES[to - OFF]}` : `${sq(from)}-${sq(to)}`;
    },
    boardRows: (s) => Array.from({ length: n }, (_, r) => s.cells.slice(r * n, r * n + n).join("")),
  };
}
