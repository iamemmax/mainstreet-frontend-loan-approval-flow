"use client"

import { History, Loader2 } from "lucide-react"
import { useMemo, useState } from "react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ACTIVITY_ACTION_LABELS,
  ACTIVITY_ACTIONS,
  ACTIVITY_SOURCE_LABELS,
  ACTIVITY_SOURCES,
} from "@/features/api/schemas/activity-logs/activity-logs.schema"
import { useActivityCategories } from "@/features/api/activity-logs/list-activity-categories"
import { useActivityLogs } from "@/features/api/activity-logs/list-activity-logs"
import type {
  ActivityAction,
  ActivityCategory,
  ActivityLog as ActivityLogEntry,
  ActivitySource,
} from "@/features/api/types/activity-logs/activity-logs.types"
import { formatDate } from "@/lib/format/date"
import { formatCount, pluralize } from "@/lib/format/money"
import { ActivityDetailSheet } from "./activity/activity-detail-sheet"
import { ActivityTable } from "./activity/activity-table"

const PAGE_SIZE = 50

/** Category options come from the API; the rest are fixed. */
function filterDefs(categories: ActivityCategory[] | undefined): FilterDef[] {
  return [
    { type: "search", key: "search", placeholder: "Search details or record" },
    {
      type: "faceted",
      key: "category",
      label: "Area",
      options: (categories ?? []).map((category) => ({ value: category.value, label: category.label })),
    },
    {
      type: "faceted",
      key: "action",
      label: "Action",
      options: ACTIVITY_ACTIONS.map((action) => ({ value: action, label: ACTIVITY_ACTION_LABELS[action] })),
    },
    {
      type: "faceted",
      key: "source",
      label: "Source",
      options: ACTIVITY_SOURCES.map((source) => ({ value: source, label: ACTIVITY_SOURCE_LABELS[source] })),
    },
    { type: "dateRange", fromKey: "from", toKey: "to", label: "Date" },
  ]
}

/** The filter keys never change, so the filter state is set up from the shape alone. */
const FILTER_SHAPE = filterDefs(undefined)

function isAction(value: string): value is ActivityAction {
  return (ACTIVITY_ACTIONS as readonly string[]).includes(value)
}

function isSource(value: string): value is ActivitySource {
  return (ACTIVITY_SOURCES as readonly string[]).includes(value)
}

/** A picked date as the API's YYYY-MM-DD. */
function apiDate(iso: string | undefined) {
  return iso ? formatDate(iso, "yyyy-MM-dd") : undefined
}

/** Who did what, and when, across the whole system. Every staff role can read it. */
export function ActivityLog() {
  const filters = useFilterState(FILTER_SHAPE)
  const { data: categories } = useActivityCategories()
  const defs = useMemo(() => filterDefs(categories), [categories])
  const [openLog, setOpenLog] = useState<ActivityLogEntry | null>(null)
  const { data, isPending, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useActivityLogs({
    page_size: PAGE_SIZE,
    search: filters.str("search"),
    category: filters.list("category"),
    action: filters.list("action")?.filter(isAction),
    source: filters.list("source")?.filter(isSource),
    start_date: apiDate(filters.str("from")),
    end_date: apiDate(filters.str("to")),
  })
  const logs = data?.pages.flatMap((page) => page.results)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity log"
        description="Who did what, and when: applications moved, checked, returned or cancelled, and every other change."
      />
      <div className="rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]">
        <div className="space-y-4 border-b px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-[17px] font-semibold tracking-tight">Activity</h2>
            {logs && (
              <span className="inline-flex items-center gap-3 text-sm text-muted-foreground">
                <span aria-hidden className="size-1 rounded-full bg-muted-foreground/50" />
                {hasNextPage ? `Latest ${formatCount(logs.length)} shown` : pluralize(logs.length, "entry", "entries")}
              </span>
            )}
          </div>
          <FilterBar defs={defs} state={filters} />
        </div>
        <div className="p-3 sm:p-5">
          <div className="overflow-hidden rounded-xl border border-border/80">
            {isPending ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 8 }, (_, i) => (
                  <Skeleton key={i} className="h-11" />
                ))}
              </div>
            ) : error ? (
              <ErrorState error={error} onRetry={() => refetch()} size="sm" />
            ) : logs?.length ? (
              <ActivityTable logs={logs} onOpen={setOpenLog} />
            ) : (
              <EmptyState
                size="sm"
                icon={<History aria-hidden />}
                title={filters.activeCount ? "Nothing matches these filters" : "No activity yet"}
                description={filters.activeCount ? "Try a wider date range or fewer filters." : undefined}
              />
            )}
          </div>
          {hasNextPage && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage && <Loader2 className="animate-spin" aria-hidden />}
                Show older activity
              </Button>
            </div>
          )}
        </div>
      </div>
      <ActivityDetailSheet log={openLog} onClose={() => setOpenLog(null)} />
    </div>
  )
}
