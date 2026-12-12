"use client"

import { useMemo } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { EmptyState } from "@/components/shared/empty-state"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { useStaffUsers } from "@/features/api/users/list-users"
import { SHOWN_STAFF_ROLES, STAFF_ROLE_LABELS, STAFF_ROLES } from "@/features/api/schemas/users/users.schema"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { pluralize } from "@/lib/format/money"
import { AdminPage } from "./admin-page"
import { CreateUserDialog } from "./users/create-user-dialog"
import { activeFilter } from "./status-filter"
import { userColumns } from "./users/user-columns"

const FILTERS: readonly FilterDef[] = [
  { type: "search", key: "search", placeholder: "Search name or email" },
  {
    type: "faceted",
    key: "role",
    label: "Role",
    options: SHOWN_STAFF_ROLES.map((role) => ({ value: role, label: STAFF_ROLE_LABELS[role] })),
  },
  {
    type: "faceted",
    key: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "suspended", label: "Suspended" },
    ],
  },
]

function isStaffRole(value: string): value is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(value)
}

/** Staff users: who can sign in, their role and branch, and whether they've replaced their default password. */
export function UsersAdmin() {
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const {
    authState: { user: me },
  } = useAuth()
  const { data, isPending, isFetching, error, refetch } = useStaffUsers({
    page: table.page,
    page_size: table.pageSize,
    search: filters.str("search"),
    role: filters.list("role")?.filter(isStaffRole),
    is_active: activeFilter(filters.list("status")),
  })
  const columns = useMemo(() => userColumns(me?.id), [me?.id])

  return (
    <AdminPage
      title="Users"
      description="Staff accounts and their roles. New users get a default password to change when they first sign in."
      actions={<CreateUserDialog />}
    >
      <DataTable
        title="Staff"
        meta={data ? [pluralize(data.count, "user"), "Newest first"] : undefined}
        toolbar={<FilterBar defs={FILTERS} state={filters} />}
        aria-label="Staff users"
        columns={columns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(user) => user.id}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No users match these filters" : "No users yet"}
            description={filters.activeCount ? "Try a different name, role or status." : "Add your first staff member."}
          />
        }
      />
    </AdminPage>
  )
}
