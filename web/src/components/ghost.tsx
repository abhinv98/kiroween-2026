import type * as React from "react"
import { cn } from "@/lib/utils"
import type { Gap } from "@/lib/game"

export type GhostState = "active" | "resting"

const BODY =
  "M12 2.5c-4.4 0-7.5 3.3-7.5 7.7v10.6c0 .6.7.9 1.1.5l1.6-1.5 1.7 1.6c.3.3.8.3 1.1 0L12 19.8l2 1.6c.3.3.8.3 1.1 0l1.7-1.6 1.6 1.5c.4.4 1.1.1 1.1-.5V10.2c0-4.4-3.1-7.7-7.5-7.7z"

/** Ghost picture. Active: solid with open eyes. Resting: outline, eyes closed. */
export function GhostIcon({ state, className }: { state: GhostState; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn("size-4 shrink-0", className)}>
      {state === "active" ? (
        <>
          <path d={BODY} fill="currentColor" />
          <circle cx="9.5" cy="10.5" r="1.4" className="fill-background" />
          <circle cx="14.5" cy="10.5" r="1.4" className="fill-background" />
        </>
      ) : (
        <>
          <path d={BODY} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path
            d="M8.2 10.6q1.3 1.2 2.6 0M13.2 10.6q1.3 1.2 2.6 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

interface GhostProps {
  gap: Gap
  state: GhostState
  expanded: boolean
  onToggle: (gapId: string, trigger: HTMLElement) => void
}

/** The button beside a rulebook line. One per gap on that line. */
export function Ghost({ gap, state, expanded, onToggle }: GhostProps) {
  const label = `Gap ${gap.id}, ${state === "active" ? "open question" : "answered"}: ${gap.question}`
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => onToggle(gap.id, event.currentTarget)

  return (
    <button
      type="button"
      data-gap-ghost={gap.id}
      aria-label={label}
      aria-expanded={expanded}
      aria-controls="gap-panel"
      onClick={handleClick}
      className={cn(
        "inline-flex min-h-7 items-center gap-1 rounded-sm px-1.5 font-sans text-xs font-semibold tabular-nums",
        "transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        state === "active" ? "text-ghost-active" : "text-ghost-resting",
        expanded && "bg-accent text-ghost-open ring-1 ring-ghost-open",
      )}
    >
      <GhostIcon
        state={state}
        className={cn(
          state === "active" && "drop-shadow-[0_0_5px_var(--color-ghost-active-glow)] motion-safe:animate-ghost-float",
        )}
      />
      <span aria-hidden="true">{gap.id}</span>
    </button>
  )
}
