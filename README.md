# The Haunted Rulebook

Kiro reads a board game's rulebook, plays it ten thousand times, and puts a ghost beside every line that leaves players guessing.

Live: https://kiroween-2026-virid.vercel.app

First rulebook: Tablut, as Linnaeus recorded it in 1732, from the public-domain 1811 English translation (Project Gutenberg eBook #36059).

- games/tablut/: the rulebook text, the board transcribed from the 1811 engraving, the gap list, the designer's answers and the play report.
- .kiro/specs/tablut-rules/: the rulebook as EARS requirements, each quoting its line.
- .kiro/specs/haunted-rulebook-page/ and .kiro/specs/play-engine/: the requirements Kiro built the page and the engine from.
- .kiro/steering/: the principles Kiro worked under.
- engine/: the Tablut model and play harness (cd engine && GAME=tablut npm run play).
- web/: the haunted rulebook page (cd web && npm run dev).

MIT licence.
