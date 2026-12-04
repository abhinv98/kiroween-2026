// GAME=tablut npm run play
// Plays 10,000 seeded games and writes games/<id>/report.json.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { GapBlocksStart } from "./core.js";
import { loadGame } from "./games.js";
import { runGames } from "./harness.js";

const GAMES = 10_000;
const id = process.env.GAME;
if (!id) {
  console.error("Say which game to play, for example: GAME=tablut npm run play");
  process.exit(1);
}

const game = loadGame(id);
const started = performance.now();
try {
  const report = runGames(game.model, game.gaps, game.answers, { games: GAMES });
  const seconds = (performance.now() - started) / 1000;
  const out = join(game.dir, "report.json");
  writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
  console.log(`Played ${report.games} games in ${seconds.toFixed(1)} s. Wrote ${out}`);
  console.log(`Stopped at ${1000} moves with no winner: ${report.noWinner}`);
  for (const [gap, count] of Object.entries(report.hits)) console.log(`  ${gap}: came up in ${count} games`);
  for (const g of report.newGaps) console.log(`  New gap (${g.count} games): ${g.situation}`);
  if (seconds > 60) console.warn("Warning: the run took longer than 60 seconds.");
} catch (err) {
  if (!(err instanceof GapBlocksStart)) throw err;
  const gap = game.gaps.find((g) => g.id === err.gapId)!;
  console.error(`Play cannot start until gap ${gap.id} is answered.`);
  console.error(`  ${gap.question}`);
  console.error(`  a: ${gap.readings.a}`);
  console.error(`  b: ${gap.readings.b}`);
  console.error(`Add "${gap.id}": "a" or "${gap.id}": "b" to ${join(game.dir, "answers.json")}, then run again.`);
  console.error("No report was written.");
  process.exit(2);
}
