import type { ReactNode } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { StaffUser } from "@/features/api/types/users/users.types"
import { initials } from "@/lib/format/name"
import { fullName } from "./user-name"

/** Who a dialog changes: their initials, name, email and branch, with `aside` (e.g. their role now) on the right. */
export function MemberCard({ user, aside }: { user: StaffUser; aside?: ReactNode }) {
  const name = fullName(user)
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/30 px-3 py-2.5">
      <Avatar className="size-9">
        <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{name}</div>
        <div className="truncate text-xs text-muted-foreground">
          {user.email}
          {user.branch && ` · ${user.branch.name}`}
        </div>
      </div>
      {aside && (
        <span className="shrink-0 rounded-md bg-background px-2 py-0.5 text-xs font-medium ring-1 ring-border">
          {aside}
        </span>
      )}
    </div>
  )
}
