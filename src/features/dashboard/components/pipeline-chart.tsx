"use client"

import { useState } from "react"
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

/** Line height of the stage names under the bars, in pixels. */
const TICK_LINE_HEIGHT = 14

/** The narrowest room per bar, in pixels, that a stacked name fits in; "Relationship" is the longest word. */
const MIN_SLOT_FOR_STACKED = 96

/** What recharts hands a custom axis tick: where to draw it and the category it names. */
interface StageTickProps {
  x?: number
  y?: number
  payload?: { value: string }
}

/**
 * A stage name under its bar, a word to a line ("Relationship" over "officer"), so ten stages fit side by side
 * without running into each other. Every stage name is one or two words.
 */
function StageTick({ x = 0, y = 0, payload }: StageTickProps) {
  const words = (payload?.value ?? "").split(" ")
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={12} fill="var(--color-muted-foreground)">
      {words.map((word, index) => (
        <tspan key={index} x={x} dy={index === 0 ? 10 : TICK_LINE_HEIGHT}>
          {word}
        </tspan>
      ))}
    </text>
  )
}

/** A stage name on one line, tilted, for when the bars are too close for stacked names. */
function TiltedStageTick({ x = 0, y = 0, payload }: StageTickProps) {
  return (
    <text
      x={x}
      y={y}
      dy={10}
      textAnchor="end"
      transform={`rotate(-35, ${x}, ${y})`}
      fontSize={12}
      fill="var(--color-muted-foreground)"
    >
      {payload?.value}
    </text>
  )
}

/**
 * Active applications at each stage as a bar chart, in flow order, each stage in its own colour. Each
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
  // On a narrow card, stacked names would still touch, so they tilt instead and the axis makes room for them.
  const [chartWidth, setChartWidth] = useState(0)
  const tilted = chartWidth > 0 && chartWidth / Math.max(data.length, 1) < MIN_SLOT_FOR_STACKED
  return (
    <div
      className="min-h-72 w-full flex-1"
      role="img"
      aria-label={data.map((point) => `${point.label}: ${pluralize(point.count, "application")}`).join(", ")}
    >
      <ResponsiveContainer width="100%" height="100%" onResize={(width) => setChartWidth(width)}>
        <BarChart data={data} margin={{ top: 28, right: 8, bottom: 0, left: tilted ? 40 : 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke={GRID_STROKE} />
          <XAxis
            dataKey="label"
            {...AXIS_STYLE}
            tick={tilted ? <TiltedStageTick /> : <StageTick />}
            tickMargin={6}
            height={tilted ? 84 : 44}
            interval={0}
          />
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
