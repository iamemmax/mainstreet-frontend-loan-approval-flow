"use client"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCount, formatPercent } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { DashboardMix } from "../schemas/dashboard"

const PART_COLOUR: Record<DashboardMix["parts"][number]["tone"], string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground/40",
  chart1: "bg-chart-1",
  chart3: "bg-chart-3",
}

/** How one thing splits into a few parts: a single bar cut into its shares, with every part labelled below. */
export function MixCard({
  mix,
  loading,
  className,
}: {
  mix?: DashboardMix | null
  loading: boolean
  className?: string
}) {
  const total = mix?.parts.reduce((sum, part) => sum + part.count, 0) ?? 0
  const shown = mix?.parts.filter((part) => part.count > 0) ?? []

  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader className="border-b">
        <CardTitle>{mix?.title ?? "Breakdown"}</CardTitle>
        <CardDescription>{mix?.description ?? "Share of the total"}</CardDescription>
        <CardAction className="text-right">
          {loading || !mix ? (
            <Skeleton className="h-6 w-10" />
          ) : (
            <>
              <div className="tabular text-lg font-semibold">{formatCount(total)}</div>
              <div className="text-xs text-muted-foreground">in all</div>
            </>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading || !mix ? (
          <>
            <Skeleton className="h-3 w-full rounded-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : total === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing to show for this period yet.</p>
        ) : (
          <>
            {/* The parts sit side by side with a 2px gap, so neighbouring colours never touch. */}
            <div
              className="flex h-3 gap-0.5 overflow-hidden rounded-full"
              role="img"
              aria-label={shown.map((part) => `${part.label}: ${part.count}`).join(", ")}
            >
              {shown.map((part) => (
                <div
                  key={part.key}
                  className={cn("h-full first:rounded-l-full last:rounded-r-full", PART_COLOUR[part.tone])}
                  style={{ width: `${(part.count / total) * 100}%` }}
                  title={`${part.label}: ${formatCount(part.count)}`}
                />
              ))}
            </div>
            <ul className="space-y-2.5">
              {mix.parts.map((part) => (
                <li key={part.key} className="flex items-center gap-2.5 text-sm">
                  <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", PART_COLOUR[part.tone])} />
                  <span className="min-w-0 flex-1 truncate">{part.label}</span>
                  <span className="tabular font-medium">{formatCount(part.count)}</span>
                  <span className="tabular w-11 text-right text-xs text-muted-foreground">
                    {formatPercent(part.count / total, 0)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  )
}
