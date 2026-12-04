import { cn } from "@/lib/utils"

/** One example board from report.json, one row per string. */
export function ExampleBoard({ rows, gapId }: { rows: string[][]; gapId: string }) {
  return (
    <table className="border-collapse font-mono text-xs">
      <caption className="mb-2 text-left font-sans text-sm text-muted-foreground">
        An example board from play where gap {gapId} came up.
      </caption>
      <tbody>
        {rows.map((cells, rowIndex) => (
          <tr key={rowIndex}>
            {cells.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={cn(
                  "size-7 border border-border text-center text-board-cell-foreground",
                  (rowIndex + cellIndex) % 2 === 0 ? "bg-board-cell" : "bg-board-cell-alt",
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
