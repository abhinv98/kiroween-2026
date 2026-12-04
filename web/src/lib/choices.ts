// A visitor's picks live only in this browser. They reach the designer only
// through the exported answers.json file.

import { gapById, gaps, isReading, type Answers } from "@/lib/game"

const STORAGE_KEY = "haunted-rulebook:tablut:choices"

export function loadChoices(): Answers {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== "object" || parsed === null) return {}
    const choices: Answers = {}
    for (const [id, reading] of Object.entries(parsed)) {
      if (gapById.has(id) && isReading(reading)) choices[id] = reading
    }
    return choices
  } catch {
    return {}
  }
}

/** Returns false when the browser refuses to store (private mode, full, blocked). */
export function saveChoices(choices: Answers): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choices))
    return true
  } catch {
    return false
  }
}

/** Downloads answers.json, with keys in the same order as gaps.json. */
export function downloadAnswers(answers: Answers): void {
  const ordered: Answers = {}
  for (const gap of gaps) {
    const reading = answers[gap.id]
    if (reading) ordered[gap.id] = reading
  }
  const blob = new Blob([`${JSON.stringify(ordered, null, 2)}\n`], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "answers.json"
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
