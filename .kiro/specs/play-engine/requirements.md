# Requirements Document

## Introduction

The Play Engine is the part of the checker that plays the Tablut rules many times and measures how often each gap in the rules comes up. It lives entirely inside `engine/` with its own `package.json`. Running `GAME=tablut npm run play` from `engine/` plays 10,000 seeded games with both sides choosing at random among their legal moves, then writes one file, `games/tablut/report.json`, that counts how many games each gap was hit in, keeps one example per gap, and lists any new gap the play uncovered.

The Tablut model is built only from `.kiro/specs/tablut-rules/requirements.md` and the board layout in `games/tablut/board.json`, which was transcribed from the 1811 picture. The engine adds nothing remembered about how Tablut or other tafl games are played. Where the rules say nothing or contradict themselves, the model hands the choice to `decide`, following the gaps already written in `games/tablut/gaps.json` and the designer's answers in `games/tablut/answers.json`. The engine never fills a gap with a default reading.

This document covers only the play engine. There is no web page in this feature and the engine makes no AI call.

### Scope boundaries

- All source files stay within `engine/`, which has its own `package.json`.
- The only file the engine writes outside `engine/` is `games/tablut/report.json`.
- The engine leaves `web/`, every repository-root file, `games/tablut/rulebook.md`, `games/tablut/gaps.json` and `games/tablut/answers.json` unchanged.
- Nothing under `private-tests/` is read or committed.

### Stated assumptions

These points are left open by the request. Each is stated here rather than guessed at, and each is marked on the acceptance criterion that depends on it. If any proves wrong, the affected criterion is revisited rather than worked around.

- **A1 (hit count).** `hits[gapId]` is the number of games in which that gap was hit at least once, not the number of `decide` calls. A gap is "hit" in a game only when `decide` is called for that gap and the Answers_File gives no answer for it; an answered gap is applied and not counted.
- **A2 (reading held for the game).** When `decide` chooses a reading at random for an unanswered gap, that same reading is returned for every later `decide` call with the same gap identifier in the same game, so one game stays self-consistent. Across the whole run the seeded choices explore both readings.
- **A3 (blocks play from the very start).** A gap blocks play from the very start when the engine must resolve the gap to build the starting position or to produce the first move of a game. The engine detects this during play; no current gap is marked in advance as blocking.
- **A4 (example board).** For a gap's example, `seed` is the seed of one game in which the gap was hit, `moves` is the list of moves played up to and including the move after which the gap was first hit, and `board` is the board position at that moment, as an array of strings with one string per row.
- **A5 (new-gap grouping).** New-gap records are grouped by identical `situation` text and identical `reqIds`; `count` is the number of games in which a situation of that group arose, and `seed` is the seed of one such game.

## Glossary

- **Play_Engine**: All of the code for this feature, held within `engine/`, which has its own `package.json`.
- **Tablut_Model**: The model of the Tablut rules, built only from `.kiro/specs/tablut-rules/requirements.md` and the board layout in `games/tablut/board.json`.
- **Board_File**: The file `games/tablut/board.json`, which holds the board layout transcribed from the 1811 picture, including the squares the laws name by letter.
- **Decide_Function**: The function `decide(gapId, readingA, readingB)` that the Tablut_Model calls wherever a gap applies, to choose between two readings of the rules.
- **Play_Harness**: The part of the Play_Engine that runs games, times the run, and writes the Report.
- **Seeded_Random_Generator**: The seeded pseudo-random number generator that supplies every random choice in the Play_Engine.
- **Gap**: One entry in `games/tablut/gaps.json`, identified by its `id`, holding two readings `a` and `b`.
- **Gaps_File**: The file `games/tablut/gaps.json`.
- **Answers_File**: The file `games/tablut/answers.json`, which maps a gap identifier to `"a"` or `"b"`.
- **Hit**: A gap is hit in a game when the Decide_Function is called for that gap in that game and the Answers_File gives no answer for the gap.
- **Report**: The file `games/tablut/report.json`, written by the Play_Harness, with the keys `games`, `noWinner`, `hits`, `examples` and `newGaps`.
- **No_Winner_Game**: A game that reaches 1,000 moves with no winner and is stopped.
- **RulesSilent**: The error the Tablut_Model raises when play reaches a situation that no tablut-rules requirement covers and no Gap lists, carrying the nearest tablut-rules requirement identifiers.
- **New_Gap**: A situation reported through RulesSilent and recorded in the Report `newGaps` list.
- **Test_Suite**: The tests for the Play_Engine, written with Vitest and fast-check.
- **Noughts_And_Crosses_Model**: A model of noughts and crosses with complete rules, used by the Test_Suite as a control that has no gaps.

## Requirements

### Requirement 1: Tablut Model Built Only From The Spec And The Board

**User Story:** As a board game designer, I want the Tablut model built only from the written requirements and the transcribed board, so that the play tests exactly the rules on the page and nothing remembered.

#### Acceptance Criteria

1. THE Tablut_Model SHALL derive every rule only from `.kiro/specs/tablut-rules/requirements.md` and the board layout in the Board_File.
2. THE Tablut_Model SHALL read the squares that the laws name by letter from the labelled squares in the Board_File.
3. THE Tablut_Model SHALL name, in each rule function, the tablut-rules requirement identifiers that the function implements.
4. THE Tablut_Model SHALL represent game state as plain serialisable data so that any game can be replayed from a seed.
5. THE Play_Engine SHALL hold all source files within `engine/`, which SHALL have its own `package.json`.
6. IF the meaning of a Board_File label cannot be resolved from `.kiro/specs/tablut-rules/requirements.md` or from the Gaps_File, including the case where one letter appears on several squares, THEN THE Tablut_Model SHALL raise RulesSilent carrying the nearest tablut-rules requirement identifiers rather than assign a meaning.

### Requirement 2: Gap Decisions Through decide

**User Story:** As a board game designer, I want every gap resolved through a single decide step that follows my answers and otherwise never guesses a default, so that the play measures the gaps honestly.

#### Acceptance Criteria

1. WHERE a place in the Tablut_Model corresponds to a Gap listed in the Gaps_File, THE Tablut_Model SHALL call the Decide_Function with the gap identifier, reading `a` and reading `b`.
2. IF the Answers_File answers a Gap, THEN THE Decide_Function SHALL apply the reading named by that answer.
3. IF the Answers_File does not answer a Gap, THEN THE Decide_Function SHALL count that Gap as a Hit in the current game and SHALL continue with one of the two readings chosen by the Seeded_Random_Generator. (assumption A1)
4. THE Decide_Function SHALL determine a Gap's reading only from the Answers_File or the Seeded_Random_Generator and SHALL use no default reading.
5. WHEN the Decide_Function chooses a reading at random for an unanswered Gap, THE Decide_Function SHALL return that same reading for every later call with the same gap identifier in the same game. (assumption A2)
6. IF the Play_Harness must resolve a Gap to build the starting position or to produce the first move of a game, and the Answers_File does not answer that Gap, THEN THE Play_Harness SHALL halt the run and SHALL report the gap identifier for the designer to answer in `games/tablut/answers.json`, without choosing a reading. (assumption A3)

### Requirement 3: Seeded Play Harness And Report

**User Story:** As a board game designer, I want a fast seeded run of ten thousand random games that writes a single report, so that I can see how often each gap comes up.

#### Acceptance Criteria

1. WHEN the designer runs `GAME=tablut npm run play` from `engine/`, THE Play_Harness SHALL play 10,000 games of the Tablut_Model.
2. WHILE a game is in progress, THE Play_Harness SHALL have the side to move choose at random, through the Seeded_Random_Generator, among the legal moves available to that side.
3. THE Play_Harness SHALL derive every random choice in a game from the Seeded_Random_Generator seeded for that game, so that replaying a game's seed reproduces that game.
4. THE Play_Harness SHALL complete a run of 10,000 games within 60 seconds.
5. IF a game reaches 1,000 moves with no winner, THEN THE Play_Harness SHALL stop that game and count that game as a No_Winner_Game.
6. WHEN a run finishes, THE Play_Harness SHALL write `games/tablut/report.json` holding `games` as the number of games played, `noWinner` as the number of No_Winner_Games, `hits` as a map from each hit gap identifier to the number of games in which that Gap was hit, `examples` as a map from each hit gap identifier to an object with `seed`, `moves` and `board`, and `newGaps` as the list of New_Gap records. (assumptions A1, A4, A5)
7. FOR each gap identifier in `examples`, THE Play_Harness SHALL set `seed` to the seed of one game in which the Gap was hit, `moves` to the moves played up to and including the move after which the Gap was first hit, and `board` to the board position at that moment as an array of strings with one string per row. (assumption A4)
8. THE Play_Harness SHALL write no file outside `engine/` other than `games/tablut/report.json`, and SHALL leave `web/`, every repository-root file, `games/tablut/rulebook.md`, the Gaps_File and the Answers_File unchanged.
9. THE Play_Engine SHALL make no AI call at any time.

### Requirement 4: New Gaps From Silent Situations

**User Story:** As a board game designer, I want play that reaches a situation no rule covers to be flagged as a new gap instead of guessed, so that I learn where the rules are still silent.

#### Acceptance Criteria

1. IF play reaches a situation that no tablut-rules requirement covers and no Gap in the Gaps_File lists, THEN THE Tablut_Model SHALL raise RulesSilent carrying the nearest tablut-rules requirement identifiers.
2. WHEN the Tablut_Model raises RulesSilent during a game, THE Play_Harness SHALL record a New_Gap holding the situation and those requirement identifiers, and SHALL end that game.
3. WHEN the Play_Harness records New_Gaps, THE Play_Harness SHALL group them by identical situation text and identical requirement identifiers, set each group's `count` to the number of games in which a situation of that group arose, and set each group's `seed` to the seed of one such game. (assumption A5)
4. WHEN the Play_Harness writes the Report, THE Play_Harness SHALL list each New_Gap group as an entry with `situation`, `reqIds`, `count` and `seed`.

### Requirement 5: Tests With Vitest And fast-check

**User Story:** As a board game designer, I want tests that prove the report is reproducible and sound, so that I can trust the numbers it reports.

#### Acceptance Criteria

1. THE Test_Suite SHALL use Vitest and fast-check.
2. WHEN the Test_Suite replays the `seed` of an example from `games/tablut/report.json` and applies that example's `moves`, THE Test_Suite SHALL assert that the resulting board equals that example's `board`. (assumption A4)
3. THE Test_Suite SHALL assert that every gap identifier that appears in `games/tablut/report.json` exists in the Gaps_File.
4. WHEN the Test_Suite plays 10,000 games of the Noughts_And_Crosses_Model, THE Test_Suite SHALL assert that the resulting report records no hits and no New_Gaps.
