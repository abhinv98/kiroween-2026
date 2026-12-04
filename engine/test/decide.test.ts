// Play-engine requirement 2: decide follows answers, counts unanswered gaps,
// holds a reading for the game, never uses a default, and halts at the start.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { GameDecider, GapBlocksStart, mulberry32 } from "../src/core.js";

const ids = new Set(["G1", "G2", "G3"]);
const reading = fc.constantFrom<"a" | "b">("a", "b");

describe("decide", () => {
  it("applies the designer's answer and does not count it as a hit", () => {
    fc.assert(
      fc.property(reading, fc.integer(), (answer, seed) => {
        const d = new GameDecider(ids, { G1: answer }, mulberry32(seed));
        expect(d.decide("G1", "A", "B")).toBe(answer === "a" ? "A" : "B");
        expect(d.hits.size).toBe(0);
      }),
    );
  });

  it("counts an unanswered gap and holds its reading for the rest of the game", () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer({ min: 1, max: 20 }), (seed, calls) => {
        const d = new GameDecider(ids, {}, mulberry32(seed));
        const first = d.decide("G2", "A", "B");
        for (let i = 0; i < calls; i++) expect(d.decide("G2", "A", "B")).toBe(first);
        expect([...d.hits]).toEqual(["G2"]);
      }),
    );
  });

  it("explores both readings across seeds rather than a default", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) seen.add(new GameDecider(ids, {}, mulberry32(seed)).decide("G3", "A", "B"));
    expect(seen).toEqual(new Set(["A", "B"]));
  });

  it("halts instead of choosing when an unanswered gap blocks the start", () => {
    const d = new GameDecider(ids, { G1: "a" }, mulberry32(1));
    d.blocking = true;
    expect(d.decide("G1", "A", "B")).toBe("A");
    expect(() => d.decide("G2", "A", "B")).toThrow(GapBlocksStart);
    expect(d.hits.size).toBe(0);
  });

  it("refuses a gap id that is not in gaps.json", () => {
    const d = new GameDecider(ids, {}, mulberry32(1));
    expect(() => d.decide("G99", 1, 2)).toThrow(/not in gaps.json/);
  });
});
