# Play engine notes

How the Tablut model reads the rules, and where it hands a choice to `decide`.
Requirement IDs (R2.1 etc.) refer to `.kiro/specs/tablut-rules/requirements.md`.

## Where each gap is decided

`decide` is called only at the moment a gap's two readings would lead to
different play. A gap that is answered in `games/tablut/answers.json` is applied
and not counted.

| Gap | Called when |
| --- | --- |
| G1, G5, G6 | Building the start. The chosen reading is checked against `board.json`. |
| G16 | Producing the first move (who starts). |
| G22 | A Swedes' turn on which a square next to the king is empty. Reading b raises RulesSilent: the rules do not say where the king's own turn comes. |
| G3 | A non-king piece slides onto the empty castle. |
| G4 | The king, having left the castle, slides onto it. |
| G7 | A Swede or the king slides onto an empty embroidered square. |
| G8 | The side to move has no move. Reading b with both sides stuck raises RulesSilent. |
| G9 | The king lands on an edge square, or (reading b) an exit off the board would be possible. |
| G2 | Laws 3, 5 or 11 give a different result on the exact lettered squares than on the same pattern elsewhere. |
| G10 | The king is on a law-5 square with exactly one way clear. |
| G13 | Law 5's condition holds. |
| G11 | The king has escaped. |
| G14 | Two ways are open for the king (law 6 call). |
| G17 | A trap is closed by the trapped piece's own side. |
| G18 | A man is trapped only along a diagonal. |
| G19 | The king is one of the two pieces a Muscovite is caught between. |
| G20 | A Swede stands between his king and a Muscovite outside law 10's castle case. |
| G21 | The king, off the castle and off a square marked 2, has enemies on all four sides. |
| G12 | A position (board and side to move) comes back. Reading a raises RulesSilent: it does not say how many times. |
| G15 | Never: the model always makes the call law 6 requires. |

## Reading the lettered squares

Each letter in `board.json` appears on two squares (roman letters in the top
half of the 1811 picture, script letters in the bottom half). The engine pairs
them using only the laws' own words: law 3's road is b then e, i, m on the next
three squares in a right line; law 5's ways are f, g and i, m on the next two
squares from e; law 11's a, A and 3 are the squares adjoining the 2. If a board
ever left a law's letters unpaired or paired more than one way, the model
raises RulesSilent (requirement 1.6 of the play-engine spec).

## Other modelling choices

- A move is one piece moving. Passes (G8 reading b) are not moves.
- Hits and examples: `hits[g]` counts games, examples come from the lowest seed.
- Each game uses two streams from its seed: one for `decide`, one for move
  choice, so a replay that applies listed moves gets the same readings.
- If a move both closes a trap on one of the mover's own pieces (G17 reading b)
  and takes one of the pieces forming that trap, the order is unstated, so the
  model raises RulesSilent.
- Start checks: the readings chosen for G1, G5 and G6 must match board.json, or
  the run stops with a plain error (a data mismatch, not a rules gap).
