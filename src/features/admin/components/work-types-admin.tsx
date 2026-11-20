"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { Button } from "@/components/ui/button"
import { useWorkTypes } from "@/features/api/work-types/list-work-types"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { activeFilter, STATUS_FILTER } from "./status-filter"
import { useSectorOptions } from "./work-types/sector-options"
import { workTypeColumns } from "./work-types/work-type-columns"
import { WorkTypeFormDialog } from "./work-types/work-type-form-dialog"

const SEARCH_FILTER: FilterDef = { type: "search", key: "search", placeholder: "Search types of work" }

/** The filters as the state knows them. The sector options are filled in once the sectors load. */
const FILTERS: readonly FilterDef[] = [
  SEARCH_FILTER,
  { type: "faceted", key: "sector", label: "Sector", options: [] },
  STATUS_FILTER,
]

/** Types of work within each sector, e.g. Retail shop under Trade. */
export function WorkTypesAdmin() {
  const [creating, setCreating] = useState(false)
  const table = useTableState<"name">({ sort: "name", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const { options: sectorOptions } = useSectorOptions()
  const filterDefs: FilterDef[] = [
    SEARCH_FILTER,
    { type: "faceted", key: "sector", label: "Sector", options: sectorOptions },
    STATUS_FILTER,
  ]
  const { data, isPending, isFetching, error, refetch } = useWorkTypes({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
    sector: filters.list("sector"),
    is_active: activeFilter(filters.list("status")),
  })

  return (
    <AdminPage
      title="Types of work"
      description="What an applicant does within a sector. Inactive ones stay listed but can't be chosen."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden /> New type of work
        </Button>
      }
    >
      <DataTable
        title="Types of work"
        meta={data ? [pluralize(data.count, "type of work", "types of work"), "By sector"] : undefined}
        toolbar={<FilterBar defs={filterDefs} state={filters} />}
        aria-label="Types of work"
        columns={workTypeColumns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(workType) => workType.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No types of work match these filters" : "No types of work yet"}
            description={
              filters.activeCount
                ? "Try a different name, sector or status."
                : "Add a sector first, then its types of work."
            }
          />
        }
      />
      <WorkTypeFormDialog open={creating} onOpenChange={setCreating} />
    </AdminPage>
  )
}
