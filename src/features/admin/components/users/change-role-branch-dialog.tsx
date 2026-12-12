"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, UserCog } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import {
  MODAL_CONTENT,
  MODAL_WIDE,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalNote,
  ModalSection,
} from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { ASSIGNABLE_ROLES, STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { StaffUser, UserRoleBranchInput } from "@/features/api/types/users/users.types"
import { useChangeUserRoleBranch } from "@/features/api/users/change-user-role-branch"
import { cn } from "@/lib/utils"
import { BranchField } from "./branch-field"
import { MemberCard } from "./member-card"
import { LoanTypeRoleFields } from "./role-field"
import { fullName } from "./user-name"

const roleBranchFormSchema = z.object({
  role: z.enum(ASSIGNABLE_ROLES, "Choose a role"),
  branch_id: z.string().min(1, "Choose their branch"),
})

type RoleBranchValues = z.infer<typeof roleBranchFormSchema>

interface ChangeRoleBranchDialogProps {
  /** Anyone but a system administrator, whose role can't change. */
  user: StaffUser
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Changes a staff member's role, the branch they work from, or both. */
export function ChangeRoleBranchDialog({ user, open, onOpenChange }: ChangeRoleBranchDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(MODAL_CONTENT, MODAL_WIDE)}>
        {/* Mounted only while open, so the pickers start from their current role and branch. */}
        {open && <RoleBranchForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** Only what changed, as the API keeps whatever isn't sent. */
function changesFrom(values: RoleBranchValues, user: StaffUser): UserRoleBranchInput {
  const input: UserRoleBranchInput = {}
  if (values.role !== user.role) input.role = values.role
  if (values.branch_id !== user.branch?.id) input.branch_id = values.branch_id
  return input
}

/** What the change did, for the toast: "Ada Obi is now Team lead at Ikeja". */
function changedText(name: string, saved: StaffUser) {
  const branch = saved.branch ? ` at ${saved.branch.name}` : ""
  return `${name} is now ${STAFF_ROLE_LABELS[saved.role]}${branch}`
}

/**
 * The role the picker starts on: their own, except a system administrator (not assignable) starts on relationship
 * officer, and someone on the retired branch supervisor role on its replacement, so one save moves them over.
 */
function startingRole(role: StaffUser["role"]): RoleBranchValues["role"] {
  if (role === "SYSTEM_ADMINISTRATOR") return "RELATIONSHIP_OFFICER"
  if (role === "BRANCH_SUPERVISOR") return "HEAD_RETAIL"
  return role
}

/** The member, then their new loan type, role and branch. */
function RoleBranchForm({ user, onDone }: { user: StaffUser; onDone: () => void }) {
  const name = fullName(user)
  const form = useForm<RoleBranchValues>({
    resolver: zodResolver(roleBranchFormSchema),
    defaultValues: {
      role: startingRole(user.role),
      branch_id: user.branch?.id ?? "",
    },
  })
  const { mutate: change, isPending } = useChangeUserRoleBranch()

  const onSubmit = (values: RoleBranchValues) => {
    change(
      { id: user.id, input: changesFrom(values, user) },
      {
        onSuccess: (saved) => {
          toast.success(changedText(name, saved))
          onDone()
        },
      },
    )
  }

  return (
    <>
      <ModalHeader
        icon={UserCog}
        title="Change role or branch"
        description="Change what they do, where they work, or both."
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody className="space-y-6">
            <MemberCard user={user} aside={STAFF_ROLE_LABELS[user.role]} />
            <ModalSection title="New role and branch">
              <LoanTypeRoleFields branchField={<BranchField />} />
            </ModalSection>
            <ModalNote tone="info">
              Applications they hold stay theirs; a branch manager or supervisor can reassign them. Their region follows
              the branch.
            </ModalNote>
          </ModalBody>
          <ModalFooter aside="Recorded in the activity log">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !form.formState.isDirty}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              Save changes
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
