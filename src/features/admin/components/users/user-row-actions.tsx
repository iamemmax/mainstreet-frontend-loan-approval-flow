"use client"

import { Gavel, MoreHorizontal, UserCheck, UserCog, UserX } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { StaffUser } from "@/features/api/types/users/users.types"
import { AccountActionDialog } from "./account-action-dialog"
import { ChangeRoleBranchDialog } from "./change-role-branch-dialog"
import { MccLevelDialog } from "./mcc-level-dialog"
import { fullName } from "./user-name"

type OpenPanel = "role-branch" | "mcc-level" | "account" | null

/**
 * The ⋯ menu on a user row: change their role or branch, change an MCC member's level, and suspend an active account
 * or lift a suspension. A system administrator's role and branch can't be changed here.
 */
export function UserRowActions({ user }: { user: StaffUser }) {
  const [panel, setPanel] = useState<OpenPanel>(null)
  const name = fullName(user)
  const closeUnless = (next: boolean) => {
    if (!next) setPanel(null)
  }
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`}>
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user.role !== "SYSTEM_ADMINISTRATOR" && (
            <DropdownMenuItem onSelect={() => setPanel("role-branch")}>
              <UserCog aria-hidden /> Change role or branch
            </DropdownMenuItem>
          )}
          {user.role === "MCC" && (
            <DropdownMenuItem onSelect={() => setPanel("mcc-level")}>
              <Gavel aria-hidden /> Change MCC level
            </DropdownMenuItem>
          )}
          {user.role !== "SYSTEM_ADMINISTRATOR" && <DropdownMenuSeparator />}
          {user.is_active ? (
            <DropdownMenuItem variant="destructive" onSelect={() => setPanel("account")}>
              <UserX aria-hidden /> Suspend
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setPanel("account")}>
              <UserCheck aria-hidden /> Unsuspend
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangeRoleBranchDialog user={user} open={panel === "role-branch"} onOpenChange={closeUnless} />
      <MccLevelDialog user={user} open={panel === "mcc-level"} onOpenChange={closeUnless} />
      <AccountActionDialog user={user} open={panel === "account"} onOpenChange={closeUnless} />
    </>
  )
}
