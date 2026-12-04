# Requirements Document

## Introduction

The Haunted Rulebook Page is a static site in `web/` that shows the Tablut rulebook as a readable page with a ghost beside every line that has a gap. A visitor can open any gap as a plain question with two readings, pick a reading, and export those picks as an `answers.json` file for the designer. The site reads the game files in `games/tablut/` at build time and runs with no server and no AI calls at runtime.

The site never fills a gap and never edits the designer's rulebook text. A visitor's pick stays in the visitor's own browser; it reaches the designer only through the exported file, and only the designer's answer becomes a new rule.

Source files and their formats come from the tech steering:

> games/<id>/gaps.json: [{ "id", "kind" ("silent" | "conflict" | "ambiguous"), "lines" (line numbers), "question", "readings": { "a", "b" } }]
> games/<id>/answers.json: { "<gap id>": "a" or "b" }
> games/<id>/report.json: written by the harness: { "games", "noWinner", "hits", "examples", "newGaps" }

**Assumptions about `report.json`** (it does not exist yet; these are stated, not invented, and are to be confirmed against the file once the harness writes it):

- `games` is the total number of games played (the `N` shown to the visitor).
- `hits` is keyed by gap id and gives the number of games in which that gap came up; the percentage `X` shown to the visitor is `hits[gapId] / games × 100`.
- `examples` is keyed by gap id and gives one example board for that gap as an array of strings, one string per row.
- `noWinner` and `newGaps` are not shown by this feature.

If any of these assumptions proves wrong when the real file exists, the affected acceptance criteria are revisited rather than guessed around.

## Glossary

- **Haunted_Rulebook_Page**: The static site built in `web/` that displays the Tablut rulebook and its gaps.
- **Build_Process**: The Vite static build step that reads the `games/tablut/` files and produces the deployed site. No server or AI call runs at runtime.
- **Rulebook_View**: The part of the Haunted_Rulebook_Page that renders `games/tablut/rulebook.md` with line numbers.
- **Gap_Panel**: The part of the Haunted_Rulebook_Page that shows one gap's question, readings, source lines and kind.
- **Ghost**: The marker shown beside a rulebook line that belongs to a gap. A Ghost is either active (the gap is open) or resting (the gap is answered).
- **Gap**: One entry in `games/tablut/gaps.json`, with an `id`, a `kind`, a `lines` array, a `question` and a `readings` object holding readings `a` and `b`.
- **Open_Gap**: A Gap that has no entry in `games/tablut/answers.json` and no visitor choice recorded in the current browser.
- **Answered_Gap**: A Gap that has an entry in `games/tablut/answers.json` or a visitor choice recorded in the current browser.
- **Example_Board**: The board for a Gap taken from `report.json`, given as an array of strings, one string per row.
- **Visitor**: A person viewing the Haunted_Rulebook_Page in a browser.
- **Designer**: The board game designer who receives the exported `answers.json` and decides which reading becomes a new rule.

## Requirements

### Requirement 1: Rulebook View With Ghosts

**User Story:** As a Designer, I want to read the rulebook with a ghost beside every line that has a gap, so that I can see where the rules are unclear while I read.

> Source: web-design steering ("The page is the rulebook itself. A ghost sits beside every line with an open gap."); tech steering ("games/<id>/rulebook.md: the rulebook text, one sentence per line").

#### Acceptance Criteria

1. WHEN the Rulebook_View renders, THE Rulebook_View SHALL display each line of `games/tablut/rulebook.md` together with that line's 1-based line number.
2. WHERE a line number appears in the `lines` array of an Open_Gap, THE Rulebook_View SHALL display an active Ghost beside that line.
3. WHERE a line number appears in the `lines` array of an Answered_Gap, THE Rulebook_View SHALL display a resting Ghost beside that line.
4. WHEN a rulebook line is the illustration marker `[Illustration]`, THE Rulebook_View SHALL display the 1811 board picture from `web/public/tablut-1811.jpg` in place of that marker.
5. WHEN a rulebook line contains text wrapped in single underscores, THE Rulebook_View SHALL render the wrapped text in italics.
6. WHEN a rulebook line is exactly `LAWS.`, THE Rulebook_View SHALL render that line as a section heading.

### Requirement 2: Gap Panel

**User Story:** As a Designer, I want clicking a ghost to open the gap as a plain question with its two readings and its source, so that I understand what the rules leave unclear.

> Source: product steering ("lists every place the rules say nothing or contradict each other as a plain question with two readings"); tech steering gaps.json and report.json formats.

#### Acceptance Criteria

1. WHEN a Visitor activates a Ghost, THE Gap_Panel SHALL open and display the `question` text of that Ghost's Gap.
2. WHEN the Gap_Panel opens, THE Gap_Panel SHALL display reading `a` and reading `b` from the Gap's `readings` object as two distinct choices.
3. WHEN the Gap_Panel opens, THE Gap_Panel SHALL display the Gap's `kind` value and the text of each rulebook line listed in the Gap's `lines` array.
4. WHERE `games/tablut/report.json` exists and contains a frequency for the opened Gap, THE Gap_Panel SHALL display that frequency as "comes up in X% of N games", where N is the total number of games and X is the share of games in which the Gap came up.
5. WHERE `games/tablut/report.json` exists and contains an Example_Board for the opened Gap, THE Gap_Panel SHALL render the Example_Board as a grid with one row per string.
6. IF `games/tablut/report.json` does not exist, THEN THE Gap_Panel SHALL display the question and readings and omit the frequency and the Example_Board.

### Requirement 3: Pick A Reading And Export

**User Story:** As a Visitor, I want to pick reading a or b and export the choices, so that the Designer receives the answers without my browser changing the rulebook.

> Source: user request ("The choice is kept in the browser (wrapped in try/catch), the ghost goes to rest, and an 'Export answers.json' button downloads the choices"); product steering ("Nothing ever edits the designer's rulebook text."); tech steering answers.json format.

#### Acceptance Criteria

1. WHEN a Visitor selects reading `a` or reading `b` in the Gap_Panel, THE Haunted_Rulebook_Page SHALL record that choice against the Gap's `id`.
2. WHEN a Visitor has recorded a choice for a Gap, THE Rulebook_View SHALL display that Gap's Ghost in the resting state.
3. WHEN a Visitor records a choice, THE Haunted_Rulebook_Page SHALL store the choice in the browser inside a try/catch block.
4. IF storing a choice in the browser raises an error, THEN THE Haunted_Rulebook_Page SHALL continue to show the page and keep the choice for the current session.
5. WHEN a Visitor activates the "Export answers.json" control, THE Haunted_Rulebook_Page SHALL download a file in the `answers.json` format that maps each chosen Gap `id` to `"a"` or `"b"`.
6. WHEN a Visitor records a choice, THE Haunted_Rulebook_Page SHALL keep the choice in the browser only and leave `games/tablut/rulebook.md` and every other repository file unchanged.

### Requirement 4: How-It-Works Strip

**User Story:** As a Designer, I want a short plain-language strip that explains how the checker works, so that I understand what the ghosts and questions mean.

> Source: product steering ("Kiro turns each rule into a requirement... plays the rules thousands of times... and shows each one as a ghost on the rulebook page until the designer picks."); web-design steering ("Spooky, but the next step is always obvious.").

#### Acceptance Criteria

1. THE Haunted_Rulebook_Page SHALL display a how-it-works strip written in plain language.
2. THE how-it-works strip SHALL state that the rulebook text is the source that Kiro reads.
3. THE how-it-works strip SHALL state that Kiro plays the rules over thousands of games to test them.
4. THE how-it-works strip SHALL state that every gap in the rules becomes a plain question.
5. THE how-it-works strip SHALL state that the Designer picks the reading that becomes a new rule.

### Requirement 5: Shareable Gap Link

**User Story:** As a Visitor, I want a shareable link for each gap, so that I can send someone straight to that question.

> Source: user request ("A shareable link for every gap: #G3 opens its panel.").

#### Acceptance Criteria

1. WHEN the page loads with a URL fragment equal to a Gap `id` (for example `#G3`), THE Haunted_Rulebook_Page SHALL open the Gap_Panel for that Gap.
2. WHEN a Visitor opens the Gap_Panel for a Gap, THE Haunted_Rulebook_Page SHALL set the URL fragment to that Gap's `id`.
3. IF the URL fragment matches no Gap `id` in `games/tablut/gaps.json`, THEN THE Haunted_Rulebook_Page SHALL display the Rulebook_View with no Gap_Panel open.

### Requirement 6: Static Build And Accessibility

**User Story:** As a Designer, I want the page built from the game files as a static, accessible site, so that it needs no server and works with a keyboard and a screen reader.

> Source: tech steering ("web/: Vite, React, Tailwind, shadcn/ui. Static build, no server, no AI calls at runtime. Reads games/*/ files at build time."); web-design steering ("Keyboard reachable, visible focus, WCAG AA contrast, reduced motion respected, every ghost has a text label for screen readers.").

#### Acceptance Criteria

1. WHEN the Build_Process runs, THE Build_Process SHALL read `games/tablut/rulebook.md`, `games/tablut/gaps.json` and `games/tablut/answers.json`.
2. WHERE `games/tablut/report.json` exists when the Build_Process runs, THE Build_Process SHALL include the contents of `games/tablut/report.json` in the built site.
3. THE Haunted_Rulebook_Page SHALL run as a static site that makes no server request and no AI call at runtime.
4. THE Haunted_Rulebook_Page SHALL make every Ghost and every Gap_Panel control reachable and operable by keyboard with a visible focus indicator.
5. THE Haunted_Rulebook_Page SHALL provide a screen-reader text label for each Ghost.
6. THE Haunted_Rulebook_Page SHALL meet WCAG AA contrast and honor the operating system reduced-motion setting.
