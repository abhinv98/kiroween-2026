import type { ReactNode } from "react"

/** Rulebook text with _single underscores_ shown as italics. The text itself is never changed. */
export function RuleText({ text }: { text: string }): ReactNode {
  const parts = text.split(/(_[^_]+_)/g)
  return parts.map((part, index) =>
    part.length > 2 && part.startsWith("_") && part.endsWith("_") ? (
      <em key={index}>{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  )
}

export const ILLUSTRATION_MARKER = "[Illustration]"
export const HEADING_LINE = "LAWS."
