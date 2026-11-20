"use client"

import { Plus } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { Button } from "@/components/ui/button"
import {
  LOAN_PRODUCT_CATEGORIES,
  LOAN_PRODUCT_CATEGORY_LABELS,
} from "@/features/api/schemas/loan-products/loan-products.schema"
import { useLoanProducts } from "@/features/api/loan-products/list-loan-products"
import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { productColumns } from "./products/product-columns"
import { ProductFormDialog } from "./products/product-form-dialog"
import { activeFilter, STATUS_FILTER } from "./status-filter"

const FILTERS: readonly FilterDef[] = [
  { type: "search", key: "search", placeholder: "Search name or code" },
  {
    type: "faceted",
    key: "category",
    label: "Category",
    options: LOAN_PRODUCT_CATEGORIES.map((category) => ({
      value: category,
      label: LOAN_PRODUCT_CATEGORY_LABELS[category],
    })),
  },
  STATUS_FILTER,
]

function isCategory(value: string): value is LoanProductCategory {
  return (LOAN_PRODUCT_CATEGORIES as readonly string[]).includes(value)
}

/** Loan products: rate, amount and tenor limits, and whether new applications can use them. */
export function ProductsAdmin() {
  const [creating, setCreating] = useState(false)
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const { data, isPending, isFetching, error, refetch } = useLoanProducts({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
    category: filters.list("category")?.filter(isCategory),
    is_active: activeFilter(filters.list("status")),
  })

  return (
    <AdminPage
      title="Loan products"
      description="Rates, amounts and tenors. Inactive products stay listed but can't be chosen for new applications."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus aria-hidden /> New product
        </Button>
      }
    >
      <DataTable
        title="Products"
        meta={data ? [pluralize(data.count, "product"), "Newest first"] : undefined}
        toolbar={<FilterBar defs={FILTERS} state={filters} />}
        aria-label="Loan products"
        columns={productColumns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(product) => product.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No products match these filters" : "No loan products yet"}
            description={
              filters.activeCount
                ? "Try a different name, category or status."
                : "Create the first one to start lending."
            }
          />
        }
      />
      <ProductFormDialog open={creating} onOpenChange={setCreating} />
    </AdminPage>
  )
}
