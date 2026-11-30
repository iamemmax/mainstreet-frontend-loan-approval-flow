"use client"

import { Info } from "lucide-react"
import { ErrorState } from "@/components/shared/empty-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanVotes } from "@/features/api/loans/list-loan-votes"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { YourVote } from "./votes/vote-form"
import { VoteList } from "./votes/vote-list"
import { myVote, stillToVote } from "./votes/vote-rules"
import { VoteTally } from "./votes/vote-tally"

/**
 * The final approval vote: where it stands, the signed-in approver's own vote while it's at approval, then who voted
 * and how many are still to vote. Everyone who can open the application can read it.
 */
export function VotesTab({ loan }: { loan: LoanDetail }) {
  const { canVote } = useLoanAccess(loan)
  const {
    authState: { user },
  } = useAuth()
  const { data, error, isPending, refetch } = useLoanVotes(loan.id)

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the votes" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-80 w-full rounded-2xl" />

  const mine = myVote(data.votes, user?.id)
  const left = stillToVote(data, user ? { id: user.id, canVote } : null)
  const isOpen = loan.stage === "APPROVAL" && loan.status === "ACTIVE"

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Final approval votes</CardTitle>
        <CardDescription>
          {isOpen
            ? "Each final approver votes once and can change it while the application is here"
            : "Voting has closed for this application"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <VoteTally tally={data.tally} />
        {canVote && (
          <YourVote key={mine?.updated_at ?? "new"} loanId={loan.id} reference={loan.reference} mine={mine} />
        )}
        <VoteList votes={data.votes} myId={user?.id} left={left} />
        <p className="flex gap-2 text-xs text-muted-foreground">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />
          Votes are recorded for the decision; they don&apos;t move the application on their own.
        </p>
      </CardContent>
    </Card>
  )
}
