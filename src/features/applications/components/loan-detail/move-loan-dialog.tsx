"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send, Undo2, type LucideIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  MODAL_CONTENT,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalNote,
  type ModalTone,
} from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useAdvanceLoan } from "@/features/api/loans/advance-loan"
import { useReturnLoan } from "@/features/api/loans/return-loan"
import {
  LOAN_STAGE_LABELS,
  LOAN_STAGES,
  loanAdvanceInputSchema,
  loanReturnInputSchema,
} from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { SEND_TO_LABEL, STAGE_HOLDER } from "../../utils/loan-access"

export type LoanMove = "advance" | "return"

/** The stage before or after this one; the stage itself at either end. */
export function neighbourStage(stage: LoanStage, move: LoanMove): LoanStage {
  const index = LOAN_STAGES.indexOf(stage)
  const target = move === "advance" ? index + 1 : index - 1
  return LOAN_STAGES[Math.min(Math.max(target, 0), LOAN_STAGES.length - 1)]
}

/** How each move reads: the note is optional on the way forward and required on the way back. */
const MOVE_COPY: Record<
  LoanMove,
  { icon: LucideIcon; tone: ModalTone; verb: string; label: string; placeholder: string; done: string }
> = {
  advance: {
    icon: Send,
    tone: "primary",
    verb: "Send to",
    label: "Note for the next stage (optional)",
    placeholder: "e.g. All documents attached.",
    done: "sent to",
  },
  return: {
    icon: Undo2,
    tone: "warning",
    verb: "Return to",
    label: "What needs fixing",
    placeholder: "e.g. The statement is older than 6 months: attach a recent one.",
    done: "returned to",
  },
}

interface MoveLoanDialogProps {
  loan: LoanDetail
  /** The move to confirm; null keeps the dialog closed. */
  move: LoanMove | null
  onClose: () => void
}

/** Confirms moving an application to the next stage, or sending it back with what to fix. */
export function MoveLoanDialog({ loan, move, onClose }: MoveLoanDialogProps) {
  return (
    <Dialog open={move !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the note starts empty each time. */}
        {move && <MoveLoanForm loan={loan} move={move} onDone={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

/** The note form inside the dialog. */
function MoveLoanForm({ loan, move, onDone }: { loan: LoanDetail; move: LoanMove; onDone: () => void }) {
  const copy = MOVE_COPY[move]
  const target = neighbourStage(loan.stage, move)
  // "Send to analyst" on the way forward; "Return to application" on the way back.
  const actionLabel =
    move === "advance" ? SEND_TO_LABEL[target] : `${copy.verb} ${LOAN_STAGE_LABELS[target].toLowerCase()}`
  const form = useForm<{ reason: string }>({
    resolver: zodResolver(move === "advance" ? loanAdvanceInputSchema : loanReturnInputSchema),
    defaultValues: { reason: "" },
  })
  const advance = useAdvanceLoan()
  const sendBack = useReturnLoan()
  const isPending = advance.isPending || sendBack.isPending

  const onSubmit = (input: { reason: string }) => {
    const mutate = move === "advance" ? advance.mutate : sendBack.mutate
    mutate(
      { id: loan.id, input },
      {
        onSuccess: (moved) => {
          toast.success(`${moved.reference} ${copy.done} ${moved.stage_label.toLowerCase()}`)
          onDone()
        },
      },
    )
  }

  return (
    <>
      <ModalHeader icon={copy.icon} tone={copy.tone} title={`${actionLabel}?`} description={loan.reference} />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            <ModalNote tone="warning">
              It moves to {STAGE_HOLDER[target]}. After that you can view it, but not change it.
            </ModalNote>
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{copy.label}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} autoFocus placeholder={copy.placeholder} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </ModalBody>
          <ModalFooter aside="Recorded in the stage history">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Not now
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <copy.icon aria-hidden />}
              {actionLabel}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
