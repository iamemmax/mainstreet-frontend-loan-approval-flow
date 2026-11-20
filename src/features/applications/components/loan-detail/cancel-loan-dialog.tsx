"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Ban, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader, ModalNote } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useCancelLoan } from "@/features/api/loans/cancel-loan"
import { loanCancelInputSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanCancelInput, LoanDetail } from "@/features/api/types/loans/loans.types"

interface CancelLoanDialogProps {
  loan: LoanDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Cancels a submitted application, with an optional reason that goes on record. It can't be undone. */
export function CancelLoanDialog({ loan, open, onOpenChange }: CancelLoanDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the reason starts empty each time. */}
        {open && <CancelLoanForm loan={loan} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** The reason form inside the dialog. */
function CancelLoanForm({ loan, onDone }: { loan: LoanDetail; onDone: () => void }) {
  const form = useForm<LoanCancelInput>({ resolver: zodResolver(loanCancelInputSchema), defaultValues: { reason: "" } })
  const { mutate: cancelLoan, isPending } = useCancelLoan()

  const onSubmit = (input: LoanCancelInput) =>
    cancelLoan(
      { id: loan.id, input },
      {
        onSuccess: () => {
          toast.success(`${loan.reference} cancelled`)
          onDone()
        },
      },
    )

  return (
    <>
      <ModalHeader icon={Ban} tone="danger" title={`Cancel ${loan.reference}?`} description={loan.loan_product.name} />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            <ModalNote>A cancelled application can&apos;t be changed or reopened.</ModalNote>
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} autoFocus placeholder="e.g. The customer withdrew the request" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </ModalBody>
          <ModalFooter aside="Recorded in the activity log">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Keep it
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              Cancel application
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
