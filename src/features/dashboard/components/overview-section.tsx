"use client"

import { ErrorState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { useDashboardOverview } from "@/features/api/dashboard/dashboard-overview"
import { BookFigures } from "./book-figures"
import { NeedsAttentionCard } from "./needs-attention-card"
import { PipelineCard } from "./pipeline-card"

/** The book at a glance: headline figures, then the pipeline chart beside what needs the person now. */
export function OverviewSection() {
  const { data: overview, error, refetch } = useDashboardOverview()
  return (
    <>
      {error ? (
        <Card>
          <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load the overview" />
        </Card>
      ) : (
        <BookFigures overview={overview} />
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        {!error && <PipelineCard overview={overview} className="min-w-0 lg:col-span-2" />}
        <NeedsAttentionCard className={error ? "min-w-0 lg:col-span-3" : "min-w-0"} />
      </div>
    </>
  )
}
