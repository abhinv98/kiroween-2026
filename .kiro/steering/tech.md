---

inclusion: always

---

# Tech

- TypeScript. Seeded random numbers everywhere.

- engine/: game models and the play harness. Vitest and fast-check.

- web/: Vite, React, Tailwind, shadcn/ui. Static build, no server, no AI calls

  at runtime. Reads games/*/ files at build time.

- games/<id>/rulebook.md: the rulebook text, one sentence per line.

- games/<id>/gaps.json: [{ "id", "kind" ("silent" | "conflict" |

  "ambiguous"), "lines" (line numbers), "question", "readings": { "a", "b" } }]

- games/<id>/answers.json: { "<gap id>": "a" or "b" }

- games/<id>/report.json: written by the harness: { "games", "noWinner",

  "hits", "examples", "newGaps" }

- No secrets in the repo. Nothing from private-tests/ is ever committed.
