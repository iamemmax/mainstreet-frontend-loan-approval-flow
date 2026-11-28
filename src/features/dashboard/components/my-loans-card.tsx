"use client"

import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Button } from "@/components/ui/button"
import { useMyLoans } from "@/features/api/dashboard/my-loans"
import {
  EMPTY_LINE,
  involvementFilter,
  involvementViews,
  type InvolvementView,
} from "@/features/my-work/components/involvement-views"
import { MY_LOAN_COLUMNS } from "@/features/my-work/components/my-loans-columns"
import { pluralize } from "@/lib/format/money"

/**
 * The latest applications the signed-in person is involved in. A preview, not paged: when there are more, it links
 * to the full list on My work.
 */
export function MyLoansCard({ hasStage, isOfficer }: { hasStage: boolean; isOfficer: boolean }) {
  const [view, setView] = useState<InvolvementView>("all")
  // Always the first page: the full list is on My work.
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 5 })
  const { data, isPending, isFetching, error, refetch } = useMyLoans({
    page: 1,
    page_size: table.pageSize,
    involvement: involvementFilter(view),
  })
  const hasMore = Boolean(data?.next)

  return (
    <DataTable
      aria-label="Your applications"
      title="Your applications"
      meta={data ? [pluralize(data.count, "application")] : undefined}
      toolbar={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            aria-label="Your part"
            variant="primary"
            options={involvementViews({ hasStage, isOfficer })}
            value={view}
            onChange={setView}
          />
          {hasMore && (
            <Button variant="ghost" size="sm" asChild>
              <Link href="/my-work">
                See all in My work <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
        </div>
      }
      columns={MY_LOAN_COLUMNS}
      data={data?.results}
      total={data?.count}
      state={table}
      getRowId={(loan) => loan.id}
      getRowHref={(loan) => `/applications/${loan.id}`}
      isLoading={isPending}
      isFetching={isFetching}
      error={error}
      onRetry={() => refetch()}
      paginated={false}
      emptyState={<EmptyState size="sm" title="No applications here" description={EMPTY_LINE[view]} />}
    />
  )
}
