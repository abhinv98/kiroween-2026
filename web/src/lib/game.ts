// The game files, read at build time from src/data/ (copied there from
// games/tablut/ by scripts/copy-data.mjs). Nothing here is fetched at runtime.

import answersJson from "@/data/answers.json"
import gapsJson from "@/data/gaps.json"
import rulebookText from "@/data/rulebook.md?raw"

export type GapKind = "silent" | "conflict" | "ambiguous"
export type Reading = "a" | "b"

export interface Gap {
  id: string
  kind: GapKind
  lines: number[]
  question: string
  readings: Record<Reading, string>
}

export type Answers = Record<string, Reading>

export interface Report {
  games: number
  hits: Record<string, number>
  examples: Record<string, string[]>
}

// Shapes are checked by scripts/copy-data.mjs before every build.
export const gaps = gapsJson as Gap[]
export const fileAnswers = answersJson as Answers
export const gapById = new Map(gaps.map((gap) => [gap.id, gap]))

/** Rulebook lines as written, one sentence per line. Index 0 is line 1. */
export const rulebookLines: string[] = (() => {
  const lines = rulebookText.replace(/\r\n?/g, "\n").split("\n")
  if (lines.at(-1) === "") lines.pop()
  return lines
})()

/** The gaps that touch each line number. */
export const gapsByLine: Map<number, Gap[]> = (() => {
  const byLine = new Map<number, Gap[]>()
  for (const gap of gaps) {
    for (const line of new Set(gap.lines)) {
      byLine.set(line, [...(byLine.get(line) ?? []), gap])
    }
  }
  return byLine
})()

export function isReading(value: unknown): value is Reading {
  return value === "a" || value === "b"
}

// report.json is optional: the glob is empty until the harness writes one.
const reportModules = import.meta.glob<unknown>("../data/report.json", {
  eager: true,
  import: "default",
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

// Assumed shape (see requirements.md): games = total games, hits[gapId] =
// games where the gap came up, examples[gapId] = board rows as strings.
// Anything that does not fit is left out rather than guessed at.
function readReport(raw: unknown): Report | null {
  if (!isRecord(raw) || typeof raw.games !== "number" || !(raw.games > 0)) return null
  const hits: Record<string, number> = {}
  if (isRecord(raw.hits)) {
    for (const [id, count] of Object.entries(raw.hits)) {
      if (typeof count === "number" && count >= 0) hits[id] = count
    }
  }
  const examples: Record<string, string[]> = {}
  if (isRecord(raw.examples)) {
    for (const [id, rows] of Object.entries(raw.examples)) {
      if (Array.isArray(rows) && rows.length > 0 && rows.every((row) => typeof row === "string")) {
        examples[id] = rows
      }
    }
  }
  return { games: raw.games, hits, examples }
}

export const report: Report | null = readReport(Object.values(reportModules)[0])

const percentFormat = new Intl.NumberFormat("en", { maximumSignificantDigits: 2 })
const countFormat = new Intl.NumberFormat("en")

/** "comes up in X% of N games", or null when there is no report for this gap. */
export function frequencyText(gapId: string): string | null {
  const hits = report?.hits[gapId]
  if (!report || hits === undefined) return null
  const percent = percentFormat.format((hits / report.games) * 100)
  return `Comes up in ${percent}% of ${countFormat.format(report.games)} games`
}

/** The example board for a gap as rows of cells, or null if there is none. */
export function exampleBoard(gapId: string): string[][] | null {
  const rows = report?.examples[gapId]
  if (!rows) return null
  return rows.map((row) => (/\s/.test(row.trim()) ? row.trim().split(/\s+/) : Array.from(row)))
}
