"use client"

import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { TooltipContentProps } from "recharts"
import { AXIS_STYLE, ChartTooltip, GRID_STROKE } from "@/components/shared/chart/chart-tooltip"
import type { LoanStage } from "@/features/api/types/loans/loans.types"
import { formatCount, formatNaira, pluralize, type Kobo } from "@/lib/format/money"
import { STAGE_COLOR } from "../utils/stage-colors"

export interface PipelinePoint {
  stage: LoanStage
  label: string
  count: number
  amount: Kobo
}

/** What the bars measure: how many applications, or what they add up to. One at a time, on one axis. */
export type PipelineMeasure = "count" | "amount"

/** A value as the axis and the bar tops show it. */
function measureText(value: number, measure: PipelineMeasure) {
  return measure === "count" ? formatCount(value) : formatNaira(value, "compact")
}

/** The hover card: the stage, its count and its amount, whichever the bars show. */
function PipelineTooltip({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  const point = payload?.[0]?.payload as PipelinePoint | undefined
  if (!active || !point) return null
  return (
    <ChartTooltip
      title={point.label}
      rows={[
        { color: STAGE_COLOR[point.stage], value: formatCount(point.count), label: "in progress" },
        { value: formatNaira(point.amount), label: "applied for" },
      ]}
    />
  )
}

/**
 * Active applications at each stage as a bar chart, in flow order, coloured light to deep as they near offer. Each
 * bar's value sits on top; clicking a bar opens that stage's applications.
 */
export function PipelineChart({
  data,
  measure,
  onSelect,
}: {
  data: PipelinePoint[]
  measure: PipelineMeasure
  onSelect: (stage: LoanStage) => void
}) {
  return (
    <div
      className="min-h-72 w-full flex-1"
      role="img"
      aria-label={data.map((point) => `${point.label}: ${pluralize(point.count, "application")}`).join(", ")}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 28, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={GRID_STROKE} />
          <XAxis dataKey="label" {...AXIS_STYLE} tickMargin={12} interval={0} />
          <YAxis
            {...AXIS_STYLE}
            width={measure === "count" ? 32 : 60}
            allowDecimals={false}
            tickFormatter={(value: number) => measureText(value, measure)}
          />
          <Tooltip content={<PipelineTooltip />} cursor={{ fill: "var(--color-muted)", fillOpacity: 0.5, radius: 8 }} />
          <Bar
            dataKey={measure}
            maxBarSize={56}
            radius={[6, 6, 0, 0]}
            className="cursor-pointer"
            // Labels draw once the bars have finished growing; without animation they're there at once.
            isAnimationActive={false}
            onClick={(entry) => onSelect((entry.payload as PipelinePoint).stage)}
          >
            {data.map((point) => (
              <Cell key={point.stage} fill={STAGE_COLOR[point.stage]} />
            ))}
            <LabelList
              dataKey={measure}
              position="top"
              offset={10}
              fill="var(--color-foreground)"
              fontSize={13}
              fontWeight={600}
              formatter={(value) => measureText(Number(value), measure)}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
