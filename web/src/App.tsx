import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { DownloadIcon } from "lucide-react"
import { GapPanel } from "@/components/gap-panel"
import { GhostIcon } from "@/components/ghost"
import { HowItWorks } from "@/components/how-it-works"
import { RulebookView } from "@/components/rulebook-view"
import { Button } from "@/components/ui/button"
import { downloadAnswers, loadChoices, saveChoices } from "@/lib/choices"
import { fileAnswers, gapById, gaps, type Answers, type Reading } from "@/lib/game"
import { cn } from "@/lib/utils"

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function gapIdFromHash(hash: string): string | null {
  try {
    const id = decodeURIComponent(hash.replace(/^#/, ""))
    return gapById.has(id) ? id : null
  } catch {
    return null
  }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function scrollToLine(lineNumber: number | undefined) {
  if (lineNumber === undefined) return
  document
    .getElementById(`line-${lineNumber}`)
    ?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" })
}

export default function App() {
  const [openId, setOpenId] = useState<string | null>(() => gapIdFromHash(window.location.hash))
  const [choices, setChoices] = useState<Answers>(() => loadChoices())
  const [storageFailed, setStorageFailed] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  const openGap = openId ? (gapById.get(openId) ?? null) : null
  const answered = useMemo<Answers>(() => ({ ...fileAnswers, ...choices }), [choices])
  const answeredCount = gaps.filter((gap) => answered[gap.id]).length
  const openCount = gaps.length - answeredCount
  const fileAnswerCount = Object.keys(fileAnswers).length

  const nextOpenGapId = useMemo(() => {
    const start = openId ? gaps.findIndex((gap) => gap.id === openId) : -1
    for (let step = 1; step <= gaps.length; step++) {
      const gap = gaps[(start + step + gaps.length) % gaps.length]
      if (gap.id !== openId && !answered[gap.id]) return gap.id
    }
    return null
  }, [answered, openId])

  const openGapById = useCallback((id: string, trigger: HTMLElement | null) => {
    triggerRef.current = trigger
    setOpenId(id)
    window.history.replaceState(null, "", `#${id}`)
  }, [])

  const closeGap = useCallback(() => {
    const closedId = openId
    setOpenId(null)
    window.history.replaceState(null, "", window.location.pathname + window.location.search)
    const trigger = triggerRef.current
    const target =
      trigger && trigger.isConnected
        ? trigger
        : closedId
          ? document.querySelector<HTMLElement>(`[data-gap-ghost="${closedId}"]`)
          : null
    target?.focus({ preventScroll: true })
  }, [openId])

  const toggleGap = useCallback(
    (id: string, trigger: HTMLElement) => {
      if (id === openId) closeGap()
      else openGapById(id, trigger)
    },
    [closeGap, openGapById, openId],
  )

  const pickReading = useCallback(
    (id: string, reading: Reading) => {
      const next = { ...choices, [id]: reading }
      setChoices(next)
      setStorageFailed(!saveChoices(next))
    },
    [choices],
  )

  const showNextOpen = useCallback(() => {
    if (!nextOpenGapId) return
    openGapById(nextOpenGapId, null)
    scrollToLine(gapById.get(nextOpenGapId)?.lines[0])
  }, [nextOpenGapId, openGapById])

  // Shared links: #G3 on load or later opens that gap's panel.
  useEffect(() => {
    if (openId) scrollToLine(gapById.get(openId)?.lines[0])
    const onHashChange = () => {
      const id = gapIdFromHash(window.location.hash)
      triggerRef.current = null
      setOpenId(id)
      if (id) scrollToLine(gapById.get(id)?.lines[0])
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
    // Runs once: the initial scroll uses the gap from the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Move focus into the panel when a gap opens.
  useEffect(() => {
    if (openId) headingRef.current?.focus({ preventScroll: true })
  }, [openId])

  // Escape closes the panel.
  useEffect(() => {
    if (!openId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeGap()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [closeGap, openId])

  return (
    <div className="min-h-screen">
      <a
        href="#rulebook"
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-background focus:px-3 focus:py-2",
          focusRing,
        )}
        onClick={(event) => {
          event.preventDefault()
          document.getElementById("rulebook")?.focus()
        }}
      >
        Skip to the rulebook
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-baseline gap-3">
            <p className="font-serif text-xl font-semibold">Tablut</p>
            <p className="text-sm text-muted-foreground">The haunted rulebook</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              <span className="font-semibold text-ghost-active">{openCount}</span> open ·{" "}
              <span className="font-semibold text-foreground">{answeredCount}</span> answered
            </p>
            <Button onClick={() => downloadAnswers(answered)} aria-describedby="export-note" className={focusRing}>
              <DownloadIcon /> Export answers.json
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4">
        <div className="space-y-3 py-6">
          <h1 className="font-serif text-3xl font-semibold">The rulebook, with its gaps showing</h1>
          <p className="max-w-3xl text-muted-foreground">
            Tablut, as Linnaeus wrote it down in Lapland, from the 1811 English edition of <em>Lachesis Lapponica</em>.
            A ghost sits beside each line where the rules leave something unclear. Pick a ghost to read its question.
          </p>
        </div>

        <HowItWorks />

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 py-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <GhostIcon state="active" className="text-ghost-active" /> Open question
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GhostIcon state="resting" className="text-ghost-resting" /> Answered, resting
          </span>
          <span id="export-note">
            Export answers.json downloads your picks together with the {fileAnswerCount} answers already in the file.
          </span>
        </div>

        <div className="pb-16 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
          <main
            id="rulebook"
            tabIndex={-1}
            aria-label="Rulebook"
            className={cn("outline-none", openGap && "pb-[72vh] lg:pb-0")}
          >
            <RulebookView answered={answered} openGap={openGap} onToggleGap={toggleGap} />
          </main>

          <aside
            id="gap-panel"
            aria-label={openGap ? `Question ${openGap.id}` : "Questions"}
            className={cn(
              "border-panel-border bg-panel",
              "fixed inset-x-0 bottom-0 z-20 max-h-[70vh] overflow-y-auto border-t",
              "lg:sticky lg:top-20 lg:z-auto lg:max-h-[calc(100vh-6rem)] lg:self-start lg:rounded-sm lg:border",
              !openGap && "hidden lg:block",
            )}
          >
            {openGap ? (
              <GapPanel
                key={openGap.id}
                gap={openGap}
                choice={choices[openGap.id]}
                fileAnswer={fileAnswers[openGap.id]}
                storageFailed={storageFailed}
                hasNextOpen={nextOpenGapId !== null}
                headingRef={headingRef}
                onPick={pickReading}
                onNextOpen={showNextOpen}
                onClose={closeGap}
              />
            ) : (
              <div className="space-y-3 p-5 text-sm text-muted-foreground">
                <p>Pick a ghost beside any line to open its question and its two readings.</p>
                {nextOpenGapId && (
                  <Button variant="outline" size="sm" onClick={showNextOpen} className={focusRing}>
                    Open the first open question
                  </Button>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
