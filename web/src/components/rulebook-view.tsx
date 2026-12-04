import { Ghost } from "@/components/ghost"
import { HEADING_LINE, ILLUSTRATION_MARKER, RuleText } from "@/components/rule-text"
import { gapsByLine, rulebookLines, type Answers, type Gap } from "@/lib/game"
import { cn } from "@/lib/utils"

const BOARD_PICTURE = `${import.meta.env.BASE_URL}tablut-1811.jpg`

// Describes what the picture shows without reading any rule into it.
const BOARD_PICTURE_ALT =
  "The board picture from the 1811 book: a square grid of lettered squares, with shaded squares marked 2 and 3 around the central castle and decorated squares marked 4 along each side."

function LineContent({ text }: { text: string }) {
  const trimmed = text.trim()
  if (trimmed === ILLUSTRATION_MARKER) {
    return (
      <figure className="my-2">
        <img
          src={BOARD_PICTURE}
          alt={BOARD_PICTURE_ALT}
          width={800}
          height={796}
          className="h-auto w-full max-w-md rounded-sm border border-border"
        />
        <figcaption className="mt-1 font-sans text-xs text-muted-foreground">
          The board picture from the 1811 edition.
        </figcaption>
      </figure>
    )
  }
  if (trimmed === HEADING_LINE) {
    return <h2 className="pt-2 text-xl font-semibold tracking-[0.2em]">{text}</h2>
  }
  if (trimmed.startsWith("[Illustration:")) {
    return (
      <p className="text-base text-caption">
        <RuleText text={text} />
      </p>
    )
  }
  return (
    <p>
      <RuleText text={text} />
    </p>
  )
}

interface RulebookViewProps {
  answered: Answers
  openGap: Gap | null
  onToggleGap: (gapId: string, trigger: HTMLElement) => void
}

export function RulebookView({ answered, openGap, onToggleGap }: RulebookViewProps) {
  return (
    <ol role="list" aria-label="The Tablut rulebook, line by line" className="font-serif text-lg leading-relaxed">
      {rulebookLines.map((text, index) => {
        const lineNumber = index + 1
        const lineGaps = gapsByLine.get(lineNumber) ?? []
        const highlighted = openGap?.lines.includes(lineNumber) ?? false
        return (
          <li
            key={lineNumber}
            id={`line-${lineNumber}`}
            className={cn(
              "grid scroll-mt-24 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-sm px-2 py-1.5",
              "md:grid-cols-[2.5rem_minmax(0,1fr)_9.5rem]",
              highlighted && "bg-line-highlight",
            )}
          >
            <span className="pt-1 text-right font-sans text-sm text-line-number tabular-nums">
              <span className="sr-only">Line </span>
              {lineNumber}
            </span>
            <div className="min-w-0">
              <LineContent text={text} />
            </div>
            {lineGaps.length > 0 && (
              <div className="col-start-2 mt-1 flex flex-wrap content-start gap-1 md:col-start-3 md:row-start-1 md:mt-0">
                {lineGaps.map((gap) => (
                  <Ghost
                    key={gap.id}
                    gap={gap}
                    state={answered[gap.id] ? "resting" : "active"}
                    expanded={openGap?.id === gap.id}
                    onToggle={onToggleGap}
                  />
                ))}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
