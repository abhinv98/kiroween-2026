// Noughts and crosses with complete rules, used by the tests as a control:
// it has no gaps, so a run of it must report no hits and no new gaps.
// Rules: 3 by 3 grid, X moves first, players alternate placing a mark on an
// empty square, three in a row (row, column or diagonal) wins, a full grid
// with no line ends the game with no winner.

import type { GameModel } from "../core.js";

export interface NoughtsState {
  cells: string[];
  toMove: "X" | "O";
  over: boolean;
  winner: "X" | "O" | null;
}

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const noughts: GameModel<NoughtsState> = {
  id: "noughts",
  start: () => ({ cells: Array(9).fill("."), toMove: "X", over: false, winner: null }),
  legalMoves: (s) => (s.over ? [] : s.cells.flatMap((c, i) => (c === "." ? [i] : []))),
  apply(s, move) {
    s.cells[move] = s.toMove;
    if (LINES.some((l) => l.every((i) => s.cells[i] === s.toMove))) {
      s.over = true;
      s.winner = s.toMove;
    } else if (!s.cells.includes(".")) {
      s.over = true;
    }
    s.toMove = s.toMove === "X" ? "O" : "X";
  },
  isOver: (s) => s.over,
  hasWinner: (s) => s.winner !== null,
  moveToString: (m) => `r${Math.floor(m / 3) + 1}c${(m % 3) + 1}`,
  boardRows: (s) => [0, 1, 2].map((r) => s.cells.slice(r * 3, r * 3 + 3).join("")),
};
