import type { UserSummary } from "@/features/api/types/users/users.types"
import { formatRelative } from "@/lib/format/date"

/** A table cell: when a record last changed, and who changed it. */
export function LastChanged({ updatedAt, updatedBy }: { updatedAt: string; updatedBy: UserSummary | null }) {
  return (
    <div className="whitespace-nowrap text-muted-foreground">
      <time dateTime={updatedAt}>{formatRelative(updatedAt)}</time>
      {updatedBy && <div className="text-xs">by {updatedBy.first_name}</div>}
    </div>
  )
}
