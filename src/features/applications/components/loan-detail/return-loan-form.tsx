"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Undo2 } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { ModalBody, ModalFooter, ModalHeader, ModalNote } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useReturnLoan } from "@/features/api/loans/return-loan"
import { LOAN_STAGE_LABELS, loanReturnInputSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanReturnInput, LoanStage } from "@/features/api/types/loans/loans.types"
import { useLoanRoute } from "../../hooks/use-loan-route"
import { STAGE_HOLDER } from "../../utils/loan-access"
import { useConfirmMoveWithPin, type PinProblem } from "./move-pin"

interface ReturnLoanFormProps {
  loan: LoanDetail
  onDone: () => void
  /** The PIN isn't set, or is locked: the dialog sets one before the return can go ahead. */
  onPinProblem: (problem: PinProblem) => void
}

/**
 * Sends the application back to any earlier stage of its flow, the one just before by default, with what to fix.
 * The choices depend on whether it's retail or SME, so the form waits until that's known.
 */
export function ReturnLoanForm({ loan, onDone, onPinProblem }: ReturnLoanFormProps) {
  const { earlier } = useLoanRoute(loan)
  if (earlier.length === 0) {
    return (
      <>
        <ModalHeader icon={Undo2} tone="warning" title="Return this application?" description={loan.reference} />
        <ModalBody>
          <Skeleton className="h-40 w-full" />
        </ModalBody>
      </>
    )
  }
  return <ReturnForm loan={loan} earlier={earlier} onDone={onDone} onPinProblem={onPinProblem} />
}

/** The form itself, once the stages it can go back to are known. */
function ReturnForm({ loan, earlier, onDone, onPinProblem }: ReturnLoanFormProps & { earlier: LoanStage[] }) {
  const form = useForm<LoanReturnInput>({
    resolver: zodResolver(loanReturnInputSchema),
    defaultValues: { stage: earlier[0], reason: "" },
  })
  const { mutateAsync: sendBack, isPending } = useReturnLoan()
  const confirmWithPin = useConfirmMoveWithPin(onPinProblem)
  const target = useWatch({ control: form.control, name: "stage" })

  const onSubmit = (input: LoanReturnInput) => {
    confirmWithPin({
      title: `Return to ${STAGE_HOLDER[input.stage]}`,
      icon: Undo2,
      facts: [
        { label: "Application", value: <span className="font-mono">{loan.reference}</span> },
        { label: "Goes back to", value: STAGE_HOLDER[input.stage] },
      ],
      confirmLabel: "Return",
      destructive: true,
      run: async (pin) => {
        const moved = await sendBack({ id: loan.id, input: { ...input, pin } })
        toast.success(`${moved.reference} returned to ${STAGE_HOLDER[moved.stage]}`)
        onDone()
      },
    })
  }

  return (
    <>
      <ModalHeader icon={Undo2} tone="warning" title="Return this application?" description={loan.reference} />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            <ModalNote tone="warning">
              It goes back to {STAGE_HOLDER[target]}. After that you can view it, but not change it.
            </ModalNote>
            <FormField
              control={form.control}
              name="stage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Return to</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {earlier.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {LOAN_STAGE_LABELS[stage]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>What needs fixing</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      autoFocus
                      placeholder="e.g. The statement is older than 6 months: attach a recent one."
                    />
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
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Undo2 aria-hidden />}
              Return to {STAGE_HOLDER[target]}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
