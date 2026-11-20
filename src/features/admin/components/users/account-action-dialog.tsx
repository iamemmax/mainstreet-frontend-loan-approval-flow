"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, UserCheck, UserX } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader, ModalNote } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { accountActionInputSchema } from "@/features/api/schemas/users/users.schema"
import type { AccountActionInput, StaffUser } from "@/features/api/types/users/users.types"
import { useSuspendUser } from "@/features/api/users/suspend-user"
import { useUnsuspendUser } from "@/features/api/users/unsuspend-user"
import { fullName } from "./user-name"

interface AccountActionDialogProps {
  /** An active user is suspended; a suspended one is let back in. */
  user: StaffUser
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Suspend an account, or lift a suspension, with the reason that goes on record. */
export function AccountActionDialog({ user, open, onOpenChange }: AccountActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the reason starts empty each time. */}
        {open && <AccountActionForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The reason form inside the dialog. */
function AccountActionForm({ user, onDone }: { user: StaffUser; onDone: () => void }) {
  const isSuspending = user.is_active
  const name = fullName(user)
  const form = useForm<AccountActionInput>({
    resolver: zodResolver(accountActionInputSchema),
    defaultValues: { reason: "" },
  })
  const { mutate: suspendUser, isPending: isSuspendPending } = useSuspendUser()
  const { mutate: unsuspendUser, isPending: isUnsuspendPending } = useUnsuspendUser()
  const isPending = isSuspendPending || isUnsuspendPending

  const onSubmit = (input: AccountActionInput) => {
    if (isSuspending) {
      suspendUser({ id: user.id, input }, { onSuccess: () => finish(`${name} suspended`, onDone) })
      return
    }
    unsuspendUser({ id: user.id, input }, { onSuccess: () => finish(`${name} can sign in again`, onDone) })
  }

  return (
    <>
      <ModalHeader
        icon={isSuspending ? UserX : UserCheck}
        tone={isSuspending ? "danger" : "primary"}
        title={isSuspending ? `Suspend ${name}?` : `Unsuspend ${name}?`}
        description={user.email}
      />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            {isSuspending && (
              <ModalNote>
                They&apos;re signed out everywhere at once and can&apos;t sign in until unsuspended.
              </ModalNote>
            )}
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      autoFocus
                      placeholder={isSuspending ? "e.g. On extended leave" : "e.g. Back from leave"}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </ModalBody>
          <ModalFooter aside="Recorded in the activity log">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" variant={isSuspending ? "destructive" : "default"} disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {isSuspending ? "Suspend" : "Unsuspend"}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}

/** Confirms the change and closes the dialog. */
function finish(message: string, onDone: () => void) {
  toast.success(message)
  onDone()
}
