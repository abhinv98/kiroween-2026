// Copies the game files from games/<id>/ into src/data/ so the site builds on
// its own. Runs before `dev` and `build`. Checks the files' shape so a broken
// gaps.json or answers.json fails the build with a plain message.
//
// If games/<id>/ is not there (web/ built on its own), the copies already in
// src/data/ are used as they are.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const GAME_ID = "tablut"
const REQUIRED = ["rulebook.md", "gaps.json", "answers.json"]
const OPTIONAL = "report.json"
const KINDS = new Set(["silent", "conflict", "ambiguous"])

const webDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const sourceDir = resolve(webDir, "..", "games", GAME_ID)
const targetDir = join(webDir, "src", "data")

function fail(message) {
  console.error(`copy-data: ${message}`)
  process.exit(1)
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"))
  } catch (error) {
    fail(`${path} is not valid JSON (${error.message})`)
  }
}

function checkGaps(gaps, path) {
  if (!Array.isArray(gaps)) fail(`${path} must be a list of gaps`)
  const ids = new Set()
  for (const [index, gap] of gaps.entries()) {
    const where = `${path}, gap ${index + 1}`
    if (typeof gap?.id !== "string" || gap.id === "") fail(`${where} has no id`)
    if (ids.has(gap.id)) fail(`${where} repeats the id ${gap.id}`)
    ids.add(gap.id)
    if (!KINDS.has(gap.kind)) fail(`${where} (${gap.id}) has kind "${gap.kind}"; expected silent, conflict or ambiguous`)
    if (!Array.isArray(gap.lines) || !gap.lines.every((n) => Number.isInteger(n) && n > 0)) {
      fail(`${where} (${gap.id}) needs "lines" as a list of line numbers`)
    }
    if (typeof gap.question !== "string") fail(`${where} (${gap.id}) has no question`)
    if (typeof gap.readings?.a !== "string" || typeof gap.readings?.b !== "string") {
      fail(`${where} (${gap.id}) needs readings "a" and "b"`)
    }
  }
  return ids
}

function checkAnswers(answers, gapIds, path) {
  if (answers === null || typeof answers !== "object" || Array.isArray(answers)) {
    fail(`${path} must be an object of gap id to "a" or "b"`)
  }
  for (const [id, reading] of Object.entries(answers)) {
    if (!gapIds.has(id)) fail(`${path} answers ${id}, which is not in gaps.json`)
    if (reading !== "a" && reading !== "b") fail(`${path} answers ${id} with "${reading}"; expected "a" or "b"`)
  }
}

if (!existsSync(sourceDir)) {
  const missing = REQUIRED.filter((file) => !existsSync(join(targetDir, file)))
  if (missing.length > 0) fail(`${sourceDir} not found and src/data is missing ${missing.join(", ")}`)
  console.log(`copy-data: ${sourceDir} not found; using the copies in src/data`)
  process.exit(0)
}

for (const file of REQUIRED) {
  if (!existsSync(join(sourceDir, file))) fail(`missing ${join(sourceDir, file)}`)
}

const gapIds = checkGaps(readJson(join(sourceDir, "gaps.json")), "gaps.json")
checkAnswers(readJson(join(sourceDir, "answers.json")), gapIds, "answers.json")

mkdirSync(targetDir, { recursive: true })
for (const file of REQUIRED) copyFileSync(join(sourceDir, file), join(targetDir, file))

const reportSource = join(sourceDir, OPTIONAL)
const reportTarget = join(targetDir, OPTIONAL)
if (existsSync(reportSource)) {
  readJson(reportSource)
  copyFileSync(reportSource, reportTarget)
  console.log(`copy-data: copied ${[...REQUIRED, OPTIONAL].join(", ")}`)
} else {
  // No report yet: remove any old copy so the page does not show stale numbers.
  if (existsSync(reportTarget)) rmSync(reportTarget)
  console.log(`copy-data: copied ${REQUIRED.join(", ")} (no report.json yet)`)
}
