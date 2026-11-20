"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { Button } from "@/components/ui/button"
import { useBranches } from "@/features/api/branches/list-branches"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { branchColumns } from "./branches/branch-columns"
import { BranchFormDialog } from "./branches/branch-form-dialog"
import { activeFilter, STATUS_FILTER } from "./status-filter"

const FILTERS: readonly FilterDef[] = [{ type: "search", key: "search", placeholder: "Search branches" }, STATUS_FILTER]

/** Branches: where staff work and applications are booked, and whether each takes new ones. */
export function BranchesAdmin() {
  const [creating, setCreating] = useState(false)
  const table = useTableState<"name">({ sort: "name", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const { data, isPending, isFetching, error, refetch } = useBranches({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
    is_active: activeFilter(filters.list("status")),
  })

  return (
    <AdminPage
      title="Branches"
      description="Where staff work and applications are booked. Inactive branches stay listed but take nothing new."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden /> New branch
        </Button>
      }
    >
      <DataTable
        title="Branches"
        meta={data ? [pluralize(data.count, "branch", "branches"), "By name"] : undefined}
        toolbar={<FilterBar defs={FILTERS} state={filters} />}
        aria-label="Branches"
        columns={branchColumns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(branch) => branch.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No branches match these filters" : "No branches yet"}
            description={filters.activeCount ? "Try a different name or status." : "Add the first one to assign staff."}
          />
        }
      />
      <BranchFormDialog open={creating} onOpenChange={setCreating} />
    </AdminPage>
  )
}
