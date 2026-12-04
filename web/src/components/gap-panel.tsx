import type { Ref } from "react"
import { ArrowRightIcon, XIcon } from "lucide-react"
import { ExampleBoard } from "@/components/example-board"
import { ILLUSTRATION_MARKER, RuleText } from "@/components/rule-text"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { exampleBoard, frequencyText, isReading, rulebookLines, type Gap, type GapKind, type Reading } from "@/lib/game"
import { cn } from "@/lib/utils"

const KIND_TEXT: Record<GapKind, string> = {
  silent: "The rules say nothing about this.",
  conflict: "Two parts of the rules contradict each other.",
  ambiguous: "The words can be read two ways.",
}

const KIND_COLOR: Record<GapKind, string> = {
  silent: "text-kind-silent",
  conflict: "text-kind-conflict",
  ambiguous: "text-kind-ambiguous",
}

const READINGS: Reading[] = ["a", "b"]

interface GapPanelProps {
  gap: Gap
  choice: Reading | undefined
  fileAnswer: Reading | undefined
  storageFailed: boolean
  hasNextOpen: boolean
  headingRef: Ref<HTMLHeadingElement>
  onPick: (gapId: string, reading: Reading) => void
  onNextOpen: () => void
  onClose: () => void
}

function Status({ choice, fileAnswer, storageFailed }: Pick<GapPanelProps, "choice" | "fileAnswer" | "storageFailed">) {
  if (choice) {
    return (
      <>
        You picked reading {choice}. It is kept in this browser only; use Export answers.json to send it to the
        designer.
        {storageFailed && " This browser would not save it, so it lasts until you close this tab."}
      </>
    )
  }
  if (fileAnswer) {
    return <>The designer's answers.json already picks reading {fileAnswer}. You can pick again to change it in your export.</>
  }
  return <>No reading is picked yet. The ghost stays until one is.</>
}

export function GapPanel(props: GapPanelProps) {
  const { gap, choice, fileAnswer, hasNextOpen, headingRef, onPick, onNextOpen, onClose } = props
  const current = choice ?? fileAnswer
  const frequency = frequencyText(gap.id)
  const board = exampleBoard(gap.id)
  const legendId = `readings-${gap.id}`

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-sm">
          <span className="font-semibold">{gap.id}</span>
          <span className="text-muted-foreground"> · kind: </span>
          <span className={cn("font-semibold", KIND_COLOR[gap.kind])}>{gap.kind}</span>
        </p>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close question"
          className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <XIcon />
        </Button>
      </div>

      <div className="space-y-2">
        <h2 ref={headingRef} tabIndex={-1} className="font-serif text-xl leading-snug outline-none">
          {gap.question}
        </h2>
        <p className="text-sm text-muted-foreground">{KIND_TEXT[gap.kind]}</p>
        {frequency && <p className="text-sm font-medium">{frequency}.</p>}
      </div>

      <div className="space-y-2">
        <p id={legendId} className="text-sm font-semibold">
          Pick a reading
        </p>
        <RadioGroup
          aria-labelledby={legendId}
          value={current ?? ""}
          onValueChange={(value) => {
            if (isReading(value)) onPick(gap.id, value)
          }}
          className="gap-2"
        >
          {READINGS.map((reading) => {
            const inputId = `reading-${gap.id}-${reading}`
            return (
              <label
                key={reading}
                htmlFor={inputId}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-sm border border-border p-3 transition-colors hover:bg-accent",
                  current === reading && "border-primary bg-accent",
                )}
              >
                <RadioGroupItem
                  id={inputId}
                  value={reading}
                  className="mt-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                />
                <span>
                  <span className="block text-sm font-semibold">Reading {reading}</span>
                  <span className="font-serif">{gap.readings[reading]}</span>
                </span>
              </label>
            )
          })}
        </RadioGroup>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          <Status {...props} />
        </p>
        {current && hasNextOpen && (
          <Button
            variant="outline"
            size="sm"
            onClick={onNextOpen}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Next open question <ArrowRightIcon />
          </Button>
        )}
      </div>

      <section aria-labelledby={`source-${gap.id}`} className="space-y-2">
        <h3 id={`source-${gap.id}`} className="text-sm font-semibold">
          Where the rulebook says this
        </h3>
        <ul className="space-y-2">
          {gap.lines.map((lineNumber) => {
            const text = rulebookLines[lineNumber - 1]
            return (
              <li key={lineNumber} className="border-l-2 border-panel-border pl-3">
                <span className="block text-xs text-line-number">Line {lineNumber}</span>
                {text === undefined ? (
                  <span className="text-sm text-muted-foreground">This line is not in the rulebook.</span>
                ) : (
                  <blockquote className="font-serif">
                    <RuleText text={text} />
                    {text.trim() === ILLUSTRATION_MARKER && (
                      <span className="font-sans text-sm text-muted-foreground"> (the board picture)</span>
                    )}
                  </blockquote>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {board && <ExampleBoard rows={board} gapId={gap.id} />}
    </div>
  )
}
