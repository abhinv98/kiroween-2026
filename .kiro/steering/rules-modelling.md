---

inclusion: fileMatch

fileMatchPattern: "engine/**"

---

# Writing a game model

- Model only what .kiro/specs/<id>-rules/requirements.md says. Each rule

  function names the requirement IDs it implements.

- At each gap in games/<id>/gaps.json, call decide(gapId, readingA, readingB).

  Never pick a default: an unanswered gap is counted and explored both ways.

- If play reaches a situation no requirement covers and no gap lists, throw

  RulesSilent with the nearest requirement IDs.

- Keep game state plain and serialisable so any game can be replayed.
