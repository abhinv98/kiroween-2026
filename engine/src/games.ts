// Loads games/<id>/ files and the matching model.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import type { Answers, Gap, GameModel } from "./core.js";
import { createTablut, type BoardFile } from "./models/tablut.js";

export const GAMES_DIR = fileURLToPath(new URL("../../games/", import.meta.url));

export interface LoadedGame {
  dir: string;
  gaps: Gap[];
  answers: Answers;
  model: GameModel<unknown>;
}

const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"));

export function loadGame(id: string): LoadedGame {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`"${id}" is not a game id.`);
  const dir = join(GAMES_DIR, id);
  const gaps: Gap[] = readJson(join(dir, "gaps.json"));
  const answers: Answers = readJson(join(dir, "answers.json"));
  const ids = new Set(gaps.map((g) => g.id));
  for (const [gapId, reading] of Object.entries(answers)) {
    if (!ids.has(gapId)) throw new Error(`answers.json answers ${gapId}, which is not in gaps.json.`);
    if (reading !== "a" && reading !== "b") throw new Error(`answers.json gives ${gapId} the answer "${reading}"; use "a" or "b".`);
  }
  let model: GameModel<unknown>;
  if (id === "tablut") model = createTablut(readJson(join(dir, "board.json")) as BoardFile) as GameModel<unknown>;
  else throw new Error(`There is no model for "${id}" yet.`);
  return { dir, gaps, answers, model };
}
