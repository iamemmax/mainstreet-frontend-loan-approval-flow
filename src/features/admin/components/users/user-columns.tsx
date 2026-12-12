import type { ColumnDef } from "@tanstack/react-table"
import { ToneBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { StaffUser } from "@/features/api/types/users/users.types"
import { formatDate, formatRelative } from "@/lib/format/date"
import { initials } from "@/lib/format/name"
import { UserRowActions } from "./user-row-actions"
import { fullName } from "./user-name"

/** The users table's columns. `meId` marks the signed-in administrator's own row. */
export function userColumns(meId: string | undefined): ColumnDef<StaffUser>[] {
  return [
    {
      id: "name",
      header: "Name",
      cell: ({ row: { original: user } }) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">{initials(fullName(user))}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="font-medium">
              {fullName(user)}
              {user.id === meId && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
            </div>
            <div className="truncate text-xs text-muted-foreground">{user.email}</div>
          </div>
        </div>
      ),
      meta: { skeletonWidth: "w-48" },
    },
    {
      id: "role",
      header: "Role",
      cell: ({ row: { original: user } }) => (
        <div className="whitespace-nowrap">
          {STAFF_ROLE_LABELS[user.role]}
          {user.mcc_level !== null && <div className="text-xs text-muted-foreground">Level {user.mcc_level}</div>}
        </div>
      ),
    },
    {
      id: "branch",
      header: "Branch and region",
      cell: ({ row: { original: user } }) =>
        user.branch ? (
          <div className="whitespace-nowrap">
            {user.branch.name}
            {user.region && <div className="text-xs text-muted-foreground">{user.region.name}</div>}
          </div>
        ) : (
          <span className="text-muted-foreground">None</span>
        ),
      meta: { className: "hidden md:table-cell" },
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row: { original: user } }) => (
        <div className="flex flex-wrap gap-1.5">
          <ToneBadge tone={user.is_active ? "success" : "neutral"} dot>
            {user.is_active ? "Active" : "Suspended"}
          </ToneBadge>
          {!user.changed_password && <ToneBadge tone="warning">Default password</ToneBadge>}
        </div>
      ),
    },
    {
      id: "last_login",
      header: "Last sign-in",
      cell: ({ row: { original: user } }) =>
        user.last_login ? (
          <time dateTime={user.last_login} className="whitespace-nowrap text-muted-foreground">
            {formatRelative(user.last_login)}
          </time>
        ) : (
          <span className="text-muted-foreground">Never</span>
        ),
      meta: { className: "hidden lg:table-cell" },
    },
    {
      id: "created_at",
      header: "Added",
      cell: ({ row }) => (
        <time dateTime={row.original.created_at} className="tabular whitespace-nowrap text-muted-foreground">
          {formatDate(row.original.created_at)}
        </time>
      ),
      meta: { className: "hidden xl:table-cell" },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      // Nobody can suspend themselves, so their own row has no menu.
      cell: ({ row }) => (row.original.id === meId ? null : <UserRowActions user={row.original} />),
      meta: { className: "w-12" },
    },
  ]
}
