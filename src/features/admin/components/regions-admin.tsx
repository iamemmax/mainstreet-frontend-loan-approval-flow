"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { Button } from "@/components/ui/button"
import { useRegions } from "@/features/api/regions/list-regions"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { regionColumns } from "./regions/region-columns"
import { RegionFormDialog } from "./regions/region-form-dialog"

const FILTERS: readonly FilterDef[] = [{ type: "search", key: "search", placeholder: "Search regions" }]

/** Regions: groups of branches. Every branch is in one, and a user's region is their branch's. */
export function RegionsAdmin() {
  const [creating, setCreating] = useState(false)
  const table = useTableState<"name">({ sort: "name", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const { data, isPending, isFetching, error, refetch } = useRegions({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
  })

  return (
    <AdminPage
      title="Regions"
      description="Groups of branches. Every branch is in a region, and staff are in their branch's region. A branch supervisor added at one of its branches becomes the region's branch supervisor."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden /> New region
        </Button>
      }
    >
      <DataTable
        title="Regions"
        meta={data ? [pluralize(data.count, "region"), "By name"] : undefined}
        toolbar={<FilterBar defs={FILTERS} state={filters} />}
        aria-label="Regions"
        columns={regionColumns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(region) => region.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No regions match this search" : "No regions yet"}
            description={filters.activeCount ? "Try a different name." : "Add the first one, then put branches in it."}
          />
        }
      />
      <RegionFormDialog open={creating} onOpenChange={setCreating} />
    </AdminPage>
  )
}
