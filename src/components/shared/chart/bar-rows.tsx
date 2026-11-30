import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export interface BarRowItem {
  id: string
  label: ReactNode
  /** A quieter line under the label, e.g. an explanation. */
  detail?: ReactNode
  /** What the bar's length stands for. */
  value: number
  /** The bar's colour, a CSS colour or var(). */
  color: string
  /** The main figure at the row's end. */
  figure: ReactNode
  /** A quieter figure under it, e.g. the amount. */
  subFigure?: ReactNode
  /** Makes the row a link, e.g. to the list it summarises. */
  href?: string
  /** Runs just before the link opens, e.g. to hand filters to the list. */
  onNavigate?: () => void
}

/** One row's bar: a rounded fill on a faint track. */
function RowBar({ item, max }: { item: BarRowItem; max: number }) {
  const width = max > 0 ? (item.value / max) * 100 : 0
  return (
    <div className="h-2 rounded-full bg-muted">
      <div className="h-full rounded-full" style={{ width: `${width}%`, background: item.color }} />
    </div>
  )
}

/** The row's content: stacked in a narrow card, in columns in a wide one, so bars and figures line up across rows. */
function RowBody({ item, max }: { item: BarRowItem; max: number }) {
  return (
    <>
      <div className="min-w-0 @md:col-start-1">
        <div className="truncate text-sm font-medium">{item.label}</div>
        {item.detail && <div className="mt-0.5 text-xs text-muted-foreground">{item.detail}</div>}
      </div>
      <div className="col-span-2 @md:col-span-1 @md:col-start-2 @md:row-start-1">
        <RowBar item={item} max={max} />
      </div>
      <div className="col-start-2 row-start-1 text-right @md:col-start-3">
        <div className="tabular text-sm font-semibold">{item.figure}</div>
        {item.subFigure && <div className="tabular text-xs text-muted-foreground">{item.subFigure}</div>}
      </div>
    </>
  )
}

const ROW =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 @md:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_6.5rem] @3xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)_7rem]"

/**
 * Horizontal bars as a list: each row names a category, draws its bar on a shared scale and gives its figures, so
 * the values are readable without hovering. Rows with a link highlight on hover.
 */
export function BarRows({ items, max, className }: { items: BarRowItem[]; max?: number; className?: string }) {
  const scale = max ?? Math.max(0, ...items.map((item) => item.value))
  return (
    <ul className={cn("@container divide-y divide-border/70", className)}>
      {items.map((item) => (
        <li key={item.id}>
          {item.href ? (
            <Link
              href={item.href}
              onClick={item.onNavigate}
              className={cn(ROW, "-mx-3 rounded-lg px-3 hover:bg-muted/50")}
            >
              <RowBody item={item} max={scale} />
            </Link>
          ) : (
            <div className={ROW}>
              <RowBody item={item} max={scale} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
