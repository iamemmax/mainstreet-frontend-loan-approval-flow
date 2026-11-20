"use client"

import { MoreHorizontal, UserCheck, UserX } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { StaffUser } from "@/features/api/types/users/users.types"
import { AccountActionDialog } from "./account-action-dialog"
import { fullName } from "./user-name"

/** The ⋯ menu on a user row: suspend an active account, or lift a suspension. */
export function UserRowActions({ user }: { user: StaffUser }) {
  const [open, setOpen] = useState(false)
  const name = fullName(user)
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`}>
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {user.is_active ? (
            <DropdownMenuItem variant="destructive" onSelect={() => setOpen(true)}>
              <UserX aria-hidden /> Suspend
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setOpen(true)}>
              <UserCheck aria-hidden /> Unsuspend
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AccountActionDialog user={user} open={open} onOpenChange={setOpen} />
    </>
  )
}
