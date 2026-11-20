"use client"

import type { FilterState } from "@/components/shared/filter-bar"
import { SegmentedControl } from "@/components/shared/segmented-control"
import type { LoanStage } from "@/features/api/types/loans/loans.types"

interface QuickView {
  id: string
  label: string
  stage: string[]
  status: string[]
}

/** True when both lists hold the same values, in any order. */
function sameValues(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((value) => b.includes(value))
}

/**
 * All, the user's own stage when they work one, everything still in progress, then Cancelled. Each sets the Stage
 * and Status filters.
 */
function quickViews(myStage: LoanStage | null): QuickView[] {
  const views: QuickView[] = [{ id: "all", label: "All", stage: [], status: [] }]
  if (myStage) views.push({ id: "mine", label: "Waiting on you", stage: [myStage], status: ["ACTIVE"] })
  views.push({ id: "active", label: "In progress", stage: [], status: ["ACTIVE"] })
  views.push({ id: "cancelled", label: "Cancelled", stage: [], status: ["CANCELLED"] })
  return views
}

/** Tabs for the common slices of the list. A custom Stage or Status pick leaves none on. */
export function LoanQuickViews({ state, myStage }: { state: FilterState; myStage: LoanStage | null }) {
  const views = quickViews(myStage)
  const stage = state.list("stage") ?? []
  const status = state.list("status") ?? []
  const active = views.find((view) => sameValues(stage, view.stage) && sameValues(status, view.status))?.id ?? ""
  return (
    <SegmentedControl
      aria-label="Quick views"
      variant="primary"
      className="[scrollbar-width:none]"
      options={views.map((view) => ({ value: view.id, label: view.label }))}
      value={active}
      onChange={(id) => {
        const view = views.find((candidate) => candidate.id === id)
        if (!view) return
        state.set({
          stage: view.stage.length ? view.stage.join(",") : null,
          status: view.status.length ? view.status.join(",") : null,
        })
      }}
    />
  )
}
