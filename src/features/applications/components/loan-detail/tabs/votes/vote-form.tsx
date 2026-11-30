"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheck, CircleX, Loader2, Pencil, Vote, type LucideIcon } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { usePinConfirm } from "@/components/shared/pin-confirm"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useCastLoanVote } from "@/features/api/loans/cast-loan-vote"
import { useChangeLoanVote } from "@/features/api/loans/change-loan-vote"
import { loanVoteInputSchema, VOTE_DECISIONS } from "@/features/api/schemas/loans/loan-votes.schema"
import type { LoanVote, LoanVoteInput, VoteDecision } from "@/features/api/types/loans/loan-votes.types"
import { cn } from "@/lib/utils"

/** How each choice looks when picked. */
const CHOICE: Record<VoteDecision, { label: string; icon: LucideIcon; picked: string }> = {
  APPROVE: { label: "Approve", icon: CircleCheck, picked: "border-success bg-success/10 text-success" },
  DECLINE: { label: "Decline", icon: CircleX, picked: "border-destructive bg-destructive/10 text-destructive" },
}

/** Approve or decline, as two large buttons. */
function DecisionChoice({
  value,
  onChange,
}: {
  value: VoteDecision | undefined
  onChange: (next: VoteDecision) => void
}) {
  return (
    <div role="radiogroup" aria-label="Your decision" className="grid grid-cols-2 gap-2">
      {VOTE_DECISIONS.map((decision) => {
        const { label, icon: Icon, picked } = CHOICE[decision]
        const isPicked = value === decision
        return (
          <button
            key={decision}
            type="button"
            role="radio"
            aria-checked={isPicked}
            onClick={() => onChange(decision)}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isPicked ? picked : "border-border text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        )
      })}
    </div>
  )
}

/** What the PIN dialog shows about the vote being confirmed. */
function voteFacts(reference: string, input: LoanVoteInput) {
  const facts = [
    { label: "Application", value: <span className="font-mono">{reference}</span> },
    { label: "Your vote", value: CHOICE[input.decision].label },
  ]
  if (input.comment.trim()) facts.push({ label: "Comment", value: <span>{input.comment.trim()}</span> })
  return facts
}

/** The form to cast a vote, or to change `mine`. Either goes through the PIN confirm, like every decision. */
function VoteForm({
  loanId,
  reference,
  mine,
  onDone,
}: {
  loanId: string
  reference: string
  mine: LoanVote | null
  onDone: () => void
}) {
  const pin = usePinConfirm()
  const form = useForm<LoanVoteInput>({
    resolver: zodResolver(loanVoteInputSchema),
    defaultValues: { decision: mine?.decision, comment: mine?.comment ?? "" },
  })
  const cast = useCastLoanVote()
  const change = useChangeLoanVote()
  const isPending = cast.isPending || change.isPending

  // The dialog waits for the vote to save; a failure shows in the error modal and the dialog stays open.
  const onSubmit = (input: LoanVoteInput) => {
    const word = CHOICE[input.decision].label.toLowerCase()
    pin.confirm({
      title: mine ? "Change your vote" : "Cast your vote",
      icon: Vote,
      description: "Your vote is recorded against your name for the final approval decision.",
      facts: voteFacts(reference, input),
      confirmLabel: mine ? "Change vote" : `Vote to ${word}`,
      destructive: input.decision === "DECLINE",
      run: async () => {
        if (mine) {
          await change.mutateAsync({ id: loanId, voteId: mine.id, input })
          toast.success(`Vote changed to ${word}`)
          onDone()
          return
        }
        await cast.mutateAsync({ id: loanId, input })
        toast.success(`You voted to ${word}`)
      },
    })
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="decision"
          render={({ field }) => (
            <FormItem>
              <DecisionChoice value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="comment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Comment (optional)</FormLabel>
              <FormControl>
                <Textarea {...field} rows={2} placeholder="e.g. Affordable, and the guarantors are strong." />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          {mine && (
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Keep my vote
            </Button>
          )}
          <Button type="submit" disabled={isPending || (mine !== null && !form.formState.isDirty)}>
            {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Vote aria-hidden />}
            {mine ? "Change vote" : "Cast vote"}
          </Button>
        </div>
      </form>
    </Form>
  )
}

/**
 * The signed-in final approver's own vote: the form until they've voted, then what they voted with a way to change
 * it while the application is still at approval.
 */
export function YourVote({ loanId, reference, mine }: { loanId: string; reference: string; mine: LoanVote | null }) {
  const [isChanging, setIsChanging] = useState(false)
  const showForm = mine === null || isChanging

  return (
    <section aria-label="Your vote" className="rounded-xl border border-primary/20 bg-primary/[0.03] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Your vote</h3>
        {!showForm && (
          <Button variant="ghost" size="sm" onClick={() => setIsChanging(true)}>
            <Pencil aria-hidden /> Change
          </Button>
        )}
      </div>
      {showForm ? (
        // Mounted fresh each time, so it starts from the saved vote.
        <VoteForm loanId={loanId} reference={reference} mine={mine} onDone={() => setIsChanging(false)} />
      ) : (
        <p className="text-sm text-muted-foreground">
          You voted to <span className="font-medium text-foreground">{mine.decision_label.toLowerCase()}</span>. You can
          change it while the application is at final approval.
        </p>
      )}
    </section>
  )
}
