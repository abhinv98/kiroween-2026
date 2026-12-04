// Play-engine requirement 5: the report is reproducible and sound.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { GapBlocksStart, type Answers } from "../src/core.js";
import { loadGame } from "../src/games.js";
import { playGame, replay, runGames, type Report } from "../src/harness.js";
import { noughts } from "../src/models/noughts.js";

const tablut = loadGame("tablut");
const gapIds = new Set(tablut.gaps.map((g) => g.id));
const reportPath = join(tablut.dir, "report.json");

function gapIdsIn(report: Report): string[] {
  return [...Object.keys(report.hits), ...Object.keys(report.examples)];
}

function expectExamplesReplay(report: Report, answers: Answers) {
  for (const [gap, ex] of Object.entries(report.examples)) {
    const board = replay(tablut.model, ex.seed, ex.moves, tablut.gaps, answers);
    expect(board, `example for ${gap}`).toEqual(ex.board);
  }
}

describe("games/tablut/report.json", () => {
  const load = (): Report => {
    if (!existsSync(reportPath)) {
      throw new Error(`${reportPath} does not exist yet. Run: GAME=tablut npm run play`);
    }
    return JSON.parse(readFileSync(reportPath, "utf8"));
  };

  it("replaying each example's seed and moves gives the example's board (5.2)", () => {
    expectExamplesReplay(load(), tablut.answers);
  });

  it("names only gaps that exist in gaps.json (5.3)", () => {
    for (const id of gapIdsIn(load())) expect(gapIds).toContain(id);
  });
});

describe("the play harness on Tablut", () => {
  it("halts on an unanswered gap needed for the first move, without choosing (2.6)", () => {
    const answers = { ...tablut.answers };
    delete answers.G16;
    expect(() => playGame(tablut.model, 1, tablut.gaps, answers)).toThrow(GapBlocksStart);
  });

  // The same checks as 5.2 and 5.3 on reports built in memory, for each way
  // the start could be answered. These answers exist only inside the test.
  for (const g16 of ["a", "b"] as const) {
    it(`builds sound, replayable reports in memory (G16 = ${g16})`, () => {
      const answers: Answers = { ...tablut.answers, G16: g16 };
      const report = runGames(tablut.model, tablut.gaps, answers, { games: 400 });
      expect(report.games).toBe(400);
      for (const id of gapIdsIn(report)) expect(gapIds).toContain(id);
      expect(Object.keys(report.examples)).toEqual(Object.keys(report.hits));
      for (const id of Object.keys(tablut.answers)) expect(report.hits).not.toHaveProperty(id);
      expectExamplesReplay(report, answers);
    });
  }

  it("replays any seed to the same game (3.3)", () => {
    const answers: Answers = { ...tablut.answers, G16: "a" };
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1_000_000 }), (seed) => {
        const first = playGame(tablut.model, seed, tablut.gaps, answers);
        const again = playGame(tablut.model, seed, tablut.gaps, answers);
        expect(again.moves).toEqual(first.moves);
        expect([...again.hits]).toEqual([...first.hits]);
        const moves = first.moves.map((m) => tablut.model.moveToString(m));
        const end = replay(tablut.model, seed, moves, tablut.gaps, answers);
        expect(end).toHaveLength(9);
      }),
      { numRuns: 30 },
    );
  });
});

describe("noughts and crosses control (5.4)", () => {
  it("10,000 games record no hits and no new gaps", () => {
    const report = runGames(noughts, [], {}, { games: 10_000 });
    expect(report.games).toBe(10_000);
    expect(report.hits).toEqual({});
    expect(report.examples).toEqual({});
    expect(report.newGaps).toEqual([]);
  });
});
