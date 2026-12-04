# Requirements Document

## Introduction

This document restates the rules in `games/tablut/rulebook.md` as EARS requirements. The rulebook has 21 lines, one sentence per line, numbered from 1. Lines in square brackets beginning `[Illustration: ...]` are the captions of the book's picture and count as rulebook text.

Under every acceptance criterion, a blockquote gives the exact source line, character for character, with its line number. Where a criterion depends on a line it refers back to (with "this" or "thus"), both lines are quoted. Each criterion covers one whole rule sentence: its conditions and its "unless" or "except" clauses stay in the same criterion.

Two lines produce no requirement:

- Line 2, `[Illustration]`, marks where the book's picture stood. It holds no words, so it states no rule. The picture itself is not part of the text, so the places of the lettered and numbered squares it showed are unknown (see gaps G1, G2, G5 and G6).
- Line 7, `LAWS.`, is a heading.

No rule has been added beyond the rulebook text. Where the text is silent, ambiguous or contradicts itself, the criterion states only what the text says and cites the gap id. It does not pick a reading. The gaps are listed in `games/tablut/gaps.json`. The designer's choices are recorded in `games/tablut/answers.json`, which starts empty; only the designer's answer becomes a new rule. The rulebook text is never edited.

Terms below are the rulebook's own words. The glossary defines each term only as far as the text does and points to a gap where the text stops.

## Glossary

- **Game**: The game called Tablut that the rulebook describes (line 1).
- **Board**: The "checkered board" Tablut is played on (line 1), also called "the field" (line 5). The text says the Board has a central square (line 3) but does not give its size (see gap G1).
- **Piece**: One of the "twenty-five pieces, or men" (line 1): the King (line 3), the eight Swedes (line 4) and the sixteen Muscovites (line 5). Law 9 calls a Piece a "man" and names the King as an exception (line 16). The captions call the figures persons ("no other person", line 3).
- **King**: The Piece shown as Fig. 1, "whose station is in the central square or royal castle" (line 3).
- **Castle**: The central square of the Board, the "royal castle, called _konokis_ by the Laplanders" (line 3), also "his own square or castle" (line 17). Whether other Pieces may pass over the empty Castle, and whether the King may return to the Castle, are open (see gaps G3 and G4).
- **Swede**: One of the eight Pieces that are the King's "subjects" (line 4). The laws also call the Swedes the King's "own people" (lines 12 and 18) and call a Swede a "soldier" (line 18).
- **Muscovite**: One of the sixteen Pieces that are the Swedes' "adversaries" (line 5). Laws 5, 10 and 11 call the Muscovites the King's "enemies" or "the enemy" (lines 12 and 17 to 20).
- **Enemy**: The text's word for the Pieces a man is set against (line 16). For the King and the Swedes, the text names the Muscovites as the enemy (lines 5 and 17 to 20). Whether the King counts as an enemy of a Muscovite is open (see gap G19).
- **Square_Marked_2**: One of "the four squares marked 2" (line 19), also "the squares numbered 2" (line 17) and "2" (line 20). The squares marked 2 are among the eight starting squares of the Swedes (line 4). The text says that enemies standing on three of them encompass the King in the Castle "on three sides" (line 17). The exact place of each Square_Marked_2 is open (see gap G5).
- **Square_Marked_3**: A square marked 3, among the eight starting squares of the Swedes (line 4). Law 10 speaks of "number 3 next to" a Square_Marked_2 (line 18), and law 11 lists 3 among the squares adjoining a Square_Marked_2 (line 20). The exact place of each Square_Marked_3 is open (see gap G5).
- **Embroidered_Square**: One of "the sixteen embroidered squares" that the Muscovites occupy, "situated four together in the middle of each side of the field", some of them "marked 4 in the cut" (line 5). The text gives no rule for the squares marked 4. The shape of each group of four is open (see gap G6), and so is whether other Pieces may stop on an empty Embroidered_Square (see gap G7).
- **Cut**: The book's picture (line 5, "in the cut"). The picture is not in the text (line 2).
- **Lettered_Square**: One of "the vacant squares, distinguished by letters" (line 6). The laws name squares a, A, b, c, e, f, g, i, m and n (lines 8, 9, 10, 12, 14 and 20). Their places were shown only in the book's picture, which is not in the text (see gap G2). The text tells only this about them: a to c is a right line and a to e is corner-wise (line 8); a move from b to m passes e or i (line 9); law 3 names the road from b through e, i and m (line 10); law 5 names f, g, i and m as the squares that must be clear for the King's exit from e (line 12); c to n is a right line (line 14); and a, A and 3 adjoin a Square_Marked_2 (line 20).
- **Right line**: The way a Piece moves (lines 8 and 14). The text explains the term only by example: from a to c is a right line, and from a to e is "corner-wise" and not allowed (line 8).
- **Escape**: The text's word for the King getting away "by that road" (line 10). The text also says "exit" (line 12), "a passage is free" and "two ways open" (line 13). The text does not say where the road ends or what move counts as escaping (see gap G9).
- **Raichi**: The call made when a passage is free for the King (line 13).
- **Tuichu**: The call made "if there be two ways open" (line 13). Whether tuichu replaces raichi or is called as well is open (see gap G14).
- **Person_Who_Moves_The_King**: The rulebook's "person who moves the king" (line 13).
- **Conqueror**: The side that takes or imprisons the King (line 21).
- **Conquered_Party**: The side whose King is taken or imprisoned, which resigns "all the Muscovites that he had taken" (line 21).

## Requirements

### Requirement 1: Board and Pieces

**User Story:** As a player, I want to know what Tablut is played with, so that I can lay out the game.

#### Acceptance Criteria

1. THE Game SHALL be played with a checkered Board and twenty-five Pieces, or men (see gap G1).
   > Line 1: The game called _Tablut_ is played with a checkered board, and twenty-five pieces, or men, in the following manner.

### Requirement 2: The King and the Castle

**User Story:** As a player, I want to know where the King belongs and who may enter the Castle, so that I place and move the King correctly.

#### Acceptance Criteria

1. THE King SHALL have the King's station in the central square of the Board, the royal Castle called konokis by the Laplanders, to which no person other than the King can be admitted (see gaps G3 and G4).
   > Line 3: [Illustration: Fig. 1, is the king, whose station is in the central square or royal castle, called _konokis_ by the Laplanders, to which no other person can be admitted.]

### Requirement 3: The Swedes

**User Story:** As a player, I want to know how many Swedes there are and where they stand when the game begins, so that I set up the King's side.

#### Acceptance Criteria

1. THE Game SHALL have eight Swedes, the King's subjects, who at the commencement of the game are stationed in the eight squares adjoining the Castle that are marked 2 and 3 (see gap G5).
   > Line 4: [Illustration: Fig. 2, represents one of the eight Swedes his subjects, who, at the commencement of the game, are stationed in the eight squares, adjoining to the royal castle, marked 2 and 3.]

### Requirement 4: The Muscovites

**User Story:** As a player, I want to know how many Muscovites there are and where they stand, so that I set up the Muscovites' side.

#### Acceptance Criteria

1. THE Game SHALL have sixteen Muscovites, the adversaries of the Swedes, who occupy the sixteen Embroidered_Squares, some of them marked 4 in the cut, situated four together in the middle of each side of the Board (see gaps G1, G6 and G7).
   > Line 5: [Illustration: Fig. 3, is one of sixteen Muscovites, their adversaries, who occupy the sixteen embroidered squares, (some of them marked 4 in the cut,) situated four together in the middle of each side of the field.]

### Requirement 5: The Lettered Squares

**User Story:** As a player, I want to know which Pieces may use the lettered squares, so that I know where my Pieces may go.

#### Acceptance Criteria

1. WHILE the game is in its course, THE Game SHALL allow any of the Pieces to occupy the vacant Lettered_Squares (see gaps G2 and G7).
   > Line 6: The vacant squares, distinguished by letters, may be occupied by any of the pieces in the course of the game.

### Requirement 6: Law 1, Moving in a Right Line

**User Story:** As a player, I want to know in which directions a Piece may move, so that I make only legal moves.

#### Acceptance Criteria

1. THE Game SHALL allow any Piece to move from one square to another in a right line, as from a to c, but not corner-wise, as from a to e.
   > Line 8: 1. Any piece may move from one square to another in a right line, as from _a_ to _c_; but not corner-wise, or from _a_ to _e_.

### Requirement 7: Law 2, No Passing Over Pieces

**User Story:** As a player, I want to know whether a Piece may pass over other Pieces, so that I make only legal moves.

#### Acceptance Criteria

1. WHEN a Piece moves, THE Game SHALL refuse any move that passes over the heads of other Pieces in the way, so that, for instance, a move from b to m is refused in case any Piece is stationed at e or i (see gap G3).
   > Line 9: 2. It is not allowed to pass over the heads of any other pieces that may be in the way, or to move, for instance, from _b_ to _m_, in case any were stationed at _e_ or _i_.

### Requirement 8: Law 3, The King's Road of Escape

**User Story:** As a player, I want to know when the King may escape and how the Muscovites may stop the King, so that both sides know the escape rule.

#### Acceptance Criteria

1. WHILE the King stands in b and no other Piece stands in e, i or m, THE Game SHALL allow the King to escape by that road, unless one of the Muscovites immediately gets possession of one of the squares e, i or m so as to interrupt the King (see gaps G2, G9 and G15).
   > Line 10: 3. If the king should stand in _b_, and no other piece in _e_, _i_, or _m_, he may escape by that road, unless one of the Muscovites immediately gets possession of one of the squares in question, so as to interrupt him.

### Requirement 9: Law 4, The Contest Ends When the King Escapes

**User Story:** As a player, I want to know what happens when the King escapes, so that I know when the game is over.

#### Acceptance Criteria

1. WHEN the King is able to accomplish the escape that law 3 describes, THE Game SHALL bring the contest to an end (see gaps G9 and G11).
   > Line 10: 3. If the king should stand in _b_, and no other piece in _e_, _i_, or _m_, he may escape by that road, unless one of the Muscovites immediately gets possession of one of the squares in question, so as to interrupt him.
   >
   > Line 11: 4. If the king be able to accomplish this, the contest is at an end.

### Requirement 10: Law 5, An Exit That Cannot Be Prevented

**User Story:** As a player, I want to know when the King's exit can no longer be stopped, so that both sides can see when the escape is certain.

#### Acceptance Criteria

1. WHILE the King is in e and none of the King's own people or the King's enemies stands either in f or g, i or m, THE Game SHALL treat the King's exit as one that cannot be prevented (see gaps G2, G10 and G13).
   > Line 12: 5. If the king happens to be in _e_, and none of his own people or his enemies either in _f_ or _g_, _i_ or _m_, his exit cannot be prevented.

### Requirement 11: Law 6, Calling Raichi and Tuichu

**User Story:** As a player, I want to know what the Person_Who_Moves_The_King must call out, so that the Muscovites are told when the King's way is open.

#### Acceptance Criteria

1. WHEN the Person_Who_Moves_The_King perceives that a passage is free, THE Person_Who_Moves_The_King SHALL call out raichi, and, if there are two ways open, tuichu (see gaps G14 and G15).
   > Line 13: 6. Whenever the person who moves the king perceives that a passage is free, he must call out _raichi_, and if there be two ways open, _tuichu_.

### Requirement 12: Law 7, Moving Ever So Far

**User Story:** As a player, I want to know how far a Piece may move in one go, so that I make only legal moves.

#### Acceptance Criteria

1. WHILE the squares in the way are vacant, THE Game SHALL allow a Piece to move ever so far at once in a right line, as from c to n (see gap G3).
   > Line 14: 7. It is allowable to move ever so far at once, in a right line, if the squares in the way be vacant, as from _c_ to _n_.

### Requirement 13: Law 8, Taking Turns

**User Story:** As a player, I want to know how the two sides share the moves, so that play goes in the right order.

#### Acceptance Criteria

1. THE Game SHALL have the Swedes and the Muscovites take it by turns to move (see gaps G8, G12, G16 and G22).
   > Line 15: 8. The Swedes and the Muscovites take it by turns to move.

### Requirement 14: Law 9, Killing a Man

**User Story:** As a player, I want to know when a man is killed and taken off, so that captures are made correctly.

#### Acceptance Criteria

1. IF any one man gets between two squares occupied by that man's enemies, THEN THE Game SHALL kill that man and take that man off the Board, except the King, who is not liable to this misfortune (see gaps G17, G18, G19 and G21).
   > Line 16: 9. If any one man gets between two squares occupied by his enemies, he is killed and taken off, except the king, who is not liable to this misfortune.

### Requirement 15: Law 10, The King in the Castle

**User Story:** As a player, I want to know what happens when enemies surround the King in the Castle, so that I know when the King may move away, when a Swede beside the King is killed, and when the King is made prisoner.

#### Acceptance Criteria

1. IF the King, being in the Castle, is encompassed on three sides by the King's enemies, one of the enemies standing in each of three of the Squares_Marked_2, THEN THE Game SHALL allow the King to move away by the fourth Square_Marked_2 (see gap G5).
   > Line 17: 10. If the king, being in his own square or castle, is encompassed on three sides by his enemies, one of them standing in each of three of the squares numbered 2, he may move away by the fourth.
2. IF one of the King's own people happens to be in the fourth Square_Marked_2 that criterion 1 describes, and one of the King's enemies is in a Square_Marked_3 next to that fourth Square_Marked_2, THEN THE Game SHALL kill the soldier thus enclosed between the soldier's King and the enemy (see gaps G5, G17 and G20).
   > Line 17: 10. If the king, being in his own square or castle, is encompassed on three sides by his enemies, one of them standing in each of three of the squares numbered 2, he may move away by the fourth.
   >
   > Line 18: If one of his own people happens to be in this fourth square, and one of his enemies in number 3 next to it, the soldier thus enclosed between his king and the enemy is killed.
3. IF four of the King's enemies gain possession of the four Squares_Marked_2, thus enclosing the King, THEN THE Game SHALL make the King the enemies' prisoner.
   > Line 19: If four of the enemy gain possession of the four squares marked 2, thus enclosing the king, he becomes their prisoner.

### Requirement 16: Law 11, The King on a Square Marked 2

**User Story:** As a player, I want to know when the King is taken outside the Castle, so that the Muscovites know how to win there.

#### Acceptance Criteria

1. IF the King is in 2, with an enemy in each of the adjoining squares a, A and 3, THEN THE Game SHALL treat the King as likewise taken (see gaps G2, G5, G17 and G21).
   > Line 20: 11. If the king be in 2, with an enemy in each of the adjoining squares, _a_, _A_ and 3, he is likewise taken.

### Requirement 17: Law 12, The End of the War

**User Story:** As a player, I want to know what happens when the King is taken or made prisoner, so that I know how the war ends and what each side gives up.

#### Acceptance Criteria

1. WHEN the King is thus taken or imprisoned, THE Game SHALL end the war, with the Conqueror seizing all the Swedes and the Conquered_Party resigning all the Muscovites that the Conquered_Party had taken.
   > Line 19: If four of the enemy gain possession of the four squares marked 2, thus enclosing the king, he becomes their prisoner.
   >
   > Line 20: 11. If the king be in 2, with an enemy in each of the adjoining squares, _a_, _A_ and 3, he is likewise taken.
   >
   > Line 21: 12. Whenever the king is thus taken or imprisoned, the war is over, and the conqueror seizes all the Swedes, the conquered party resigning all the Muscovites that he had taken.
