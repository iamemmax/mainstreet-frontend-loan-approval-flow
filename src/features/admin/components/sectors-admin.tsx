"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { Button } from "@/components/ui/button"
import { useSectors } from "@/features/api/sectors/list-sectors"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { sectorColumns } from "./sectors/sector-columns"
import { SectorFormDialog } from "./sectors/sector-form-dialog"
import { activeFilter, STATUS_FILTER } from "./status-filter"

const FILTERS: readonly FilterDef[] = [{ type: "search", key: "search", placeholder: "Search sectors" }, STATUS_FILTER]

/** Business sectors an SME applicant can work in. Types of work sit under each. */
export function SectorsAdmin() {
  const [creating, setCreating] = useState(false)
  const table = useTableState<"name">({ sort: "name", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const { data, isPending, isFetching, error, refetch } = useSectors({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
    is_active: activeFilter(filters.list("status")),
  })

  return (
    <AdminPage
      title="Sectors"
      description="Lines of business an applicant can work in. Inactive sectors stay listed but can't be chosen."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden /> New sector
        </Button>
      }
    >
      <DataTable
        title="Sectors"
        meta={data ? [pluralize(data.count, "sector"), "By name"] : undefined}
        toolbar={<FilterBar defs={FILTERS} state={filters} />}
        aria-label="Sectors"
        columns={sectorColumns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(sector) => sector.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No sectors match these filters" : "No sectors yet"}
            description={
              filters.activeCount ? "Try a different name or status." : "Add the first one, then its types of work."
            }
          />
        }
      />
      <SectorFormDialog open={creating} onOpenChange={setCreating} />
    </AdminPage>
  )
}
