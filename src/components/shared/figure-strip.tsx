import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPercent } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { TONE_TEXT, TONE_TILE, type Tone } from "./tone"

export interface StripFigure {
  label: string
  /** Undefined while it loads. */
  value: ReactNode | undefined
  /** A quieter figure beside the value, e.g. its amount. */
  aside?: ReactNode
  /** A line under the value. */
  hint?: ReactNode
  icon?: LucideIcon
  /** Colours the value when the number itself carries a status. */
  tone?: Tone
  /** A ratio (0–1) drawn as a thin bar under the value, e.g. this figure's share of all applications. */
  share?: number
  /** What the share is of, e.g. "of all applications". Leave out when the value already is the share. */
  shareLabel?: string
  href?: string
  onNavigate?: () => void
}

/** The thin bar and its caption: "40% of all applications". */
function ShareBar({ share, label }: { share: number; label?: string }) {
  return (
    <div className="mt-3 space-y-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-chart-bar" style={{ width: `${Math.min(1, share) * 100}%` }} />
      </div>
      {label && (
        <div className="text-xs text-muted-foreground">
          {formatPercent(share, 0)} {label}
        </div>
      )}
    </div>
  )
}

/** One figure: label and icon, the value with its aside, then a share bar or a hint. A link when it has one. */
function FigureCell({ figure }: { figure: StripFigure }) {
  const Icon = figure.icon
  const isLoading = figure.value === undefined
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-muted-foreground">{figure.label}</span>
        {Icon && (
          <span
            className={cn("grid size-8 shrink-0 place-items-center rounded-lg", TONE_TILE[figure.tone ?? "accent"])}
          >
            <Icon className="size-4" aria-hidden />
          </span>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="mt-1 h-8 w-28" />
      ) : (
        <div className="-mt-1 flex flex-wrap items-baseline gap-x-2">
          <span
            className={cn(
              "text-[1.75rem] leading-tight font-semibold tracking-tight",
              figure.tone && figure.tone !== "neutral" && TONE_TEXT[figure.tone],
            )}
          >
            {figure.value}
          </span>
          {figure.aside && <span className="text-sm text-muted-foreground">{figure.aside}</span>}
        </div>
      )}
      {!isLoading && figure.share !== undefined && <ShareBar share={figure.share} label={figure.shareLabel} />}
      {!isLoading && figure.hint && <div className="mt-3 text-xs text-muted-foreground">{figure.hint}</div>}
    </>
  )
  const cell = "block h-full bg-card px-5 py-4"
  if (!figure.href) return <div className={cell}>{body}</div>
  return (
    <Link href={figure.href} onClick={figure.onNavigate} className={cn(cell, "transition-colors hover:bg-muted/40")}>
      {body}
    </Link>
  )
}

/**
 * A row of headline figures in one card, split by hairlines. Quieter than a row of separate cards; use it for a
 * page's summary numbers. An optional title names the group.
 */
export function FigureStrip({
  title,
  figures,
  className,
}: {
  title?: ReactNode
  figures: StripFigure[]
  className?: string
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border bg-card shadow-xs", className)}>
      {title && <h2 className="border-b px-5 py-3 text-sm font-medium">{title}</h2>}
      {/* A lone last cell on phones fills its row instead of leaving a gap. */}
      <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        {figures.map((figure, index) => (
          <div
            key={figure.label}
            className={cn(index === figures.length - 1 && figures.length % 2 === 1 && "col-span-2 sm:col-span-1")}
          >
            <FigureCell figure={figure} />
          </div>
        ))}
      </div>
    </section>
  )
}
