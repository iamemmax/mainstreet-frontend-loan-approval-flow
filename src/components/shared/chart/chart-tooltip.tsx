import type { ReactNode } from "react"

export interface ChartTooltipRow {
  /** The series colour, drawn as a short line key. Leave out for a plain detail line. */
  color?: string
  /** The number, shown first and strongest. */
  value: ReactNode
  label: ReactNode
}

/** The hover card for every chart: the category, then each value with its key. Values lead, labels follow. */
export function ChartTooltip({ title, rows }: { title: ReactNode; rows: ChartTooltipRow[] }) {
  return (
    <div className="min-w-44 rounded-xl border bg-popover px-3.5 py-3 text-xs text-popover-foreground shadow-lg">
      <div className="mb-2 font-medium">{title}</div>
      <ul className="space-y-1.5">
        {rows.map((row, index) => (
          <li key={index} className="flex items-center gap-2">
            {row.color && <span className="h-0.5 w-3 rounded-full" style={{ background: row.color }} aria-hidden />}
            <span className="tabular text-sm font-semibold">{row.value}</span>
            <span className="text-muted-foreground">{row.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Axis text for every chart: small and muted, with no tick marks or axis line. */
export const AXIS_STYLE = {
  tick: { fontSize: 12, fill: "var(--color-muted-foreground)" },
  tickLine: false,
  axisLine: false,
} as const

/** Gridlines: solid hairlines one step off the surface. */
export const GRID_STROKE = "var(--color-border)"
