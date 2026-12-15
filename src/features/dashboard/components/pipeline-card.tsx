"use client"

import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { DashboardOverview } from "@/features/api/types/dashboard/dashboard.types"
import type { LoanStage } from "@/features/api/types/loans/loans.types"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { amountKobo, openApplications } from "../utils/totals"
import type { PipelineMeasure, PipelinePoint } from "./pipeline-chart"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

// The chart library loads only when the chart is on screen.
const PipelineChart = dynamic(() => import("./pipeline-chart").then((module) => module.PipelineChart), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full" />,
})

const MEASURES: { value: PipelineMeasure; label: string }[] = [
  { value: "count", label: "Applications" },
  { value: "amount", label: "Value" },
]

/** The active stages, in flow order, as the chart reads them. */
function pipelinePoints(overview: DashboardOverview): PipelinePoint[] {
  return overview.by_stage.map((row) => ({
    stage: row.stage,
    label: LOAN_STAGE_LABELS[row.stage],
    count: row.count,
    amount: amountKobo(row.total_amount),
  }))
}

/** Active applications by stage as a bar chart, by count or value. A bar opens the list filtered to that stage. */
export function PipelineCard({ overview, className }: { overview: DashboardOverview | undefined; className?: string }) {
  const router = useRouter()
  const [measure, setMeasure] = useState<PipelineMeasure>("count")
  const points = overview ? pipelinePoints(overview) : []
  const active = points.reduce((sum, point) => sum + point.count, 0)

  const openStage = (stage: LoanStage) => {
    openApplications({ stage, status: "ACTIVE" })
    router.push("/applications")
  }

  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle>Pipeline</CardTitle>
        <CardDescription>
          {overview ? `${pluralize(active, "application")} in progress, by stage` : "Applications in progress"}
        </CardDescription>
        {active > 0 && (
          <CardAction>
            <SegmentedControl aria-label="Measure" options={MEASURES} value={measure} onChange={setMeasure} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {!overview && <Skeleton className="h-80 w-full" />}
        {overview && active === 0 && (
          <EmptyState
            size="sm"
            title="Nothing in progress"
            description="Applications show here by stage once they're booked."
          />
        )}
        {overview && active > 0 && <PipelineChart data={points} measure={measure} onSelect={openStage} />}
      </CardContent>
    </Card>
  )
}
