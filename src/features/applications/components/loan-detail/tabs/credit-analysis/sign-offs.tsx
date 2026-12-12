"use client"

import { MoneyText } from "@/components/shared/money-text"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { useLoanVotes } from "@/features/api/loans/list-loan-votes"
import { useLoanRecommendation } from "@/features/api/loans/loan-recommendation"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { useLoanRoute } from "../../../../hooks/use-loan-route"
import { hasReachedStep, LOAN_ROUTES } from "../../../../utils/loan-route"
import { nameOf, titleCase } from "../../format"

/** One line of the sign-off table: who, in what role, what they decided, for how much, and when. */
interface SignOff {
  key: string
  designation: string
  who: string | null
  /** e.g. "Recommended, sent on", "Approve with conditions". */
  decision: string
  tone: Tone
  /** Naira; null when the role doesn't put a figure on it. */
  amount: number | null
  note: string
  /** ISO date-time; null while it's waiting. */
  at: string | null
}

/** The move that sent the application on from a stage, if it has left it. */
function sentOnFrom(loan: LoanDetail, stage: LoanStage) {
  return loan.stage_actions.filter((action) => action.from_stage === stage && action.action === "ADVANCE").at(-1)
}

/** Where a stage's desk stands: sent it on, has it now, or hasn't had it yet. */
function stageDecision(hasSentOn: boolean, hasReached: boolean): string {
  if (hasSentOn) return "Recommended, sent on"
  if (hasReached) return "With them now"
  return "Not reached"
}

/** The badge colour for the analyst's recommendation: red to decline, green otherwise, grey before one is saved. */
function recommendationTone(decision: string | undefined): Tone {
  if (!decision) return "neutral"
  return decision === "DECLINE" ? "danger" : "success"
}

/** A stage's sign-off: who sent the application on from it, or where it stands until they do. */
function stageSignOff(loan: LoanDetail, stage: LoanStage, route: readonly LoanStage[], amount: number | null): SignOff {
  const move = sentOnFrom(loan, stage)
  const reached = route.indexOf(loan.stage) >= route.indexOf(stage)
  return {
    key: stage,
    designation: LOAN_STAGE_LABELS[stage],
    who: move?.performed_by ? titleCase(nameOf(move.performed_by)) : null,
    decision: stageDecision(Boolean(move), reached),
    tone: move ? "success" : "neutral",
    amount: move ? amount : null,
    note: move?.reason ?? "",
    at: move?.created_at ?? null,
  }
}

/** The branch desks before the analyst on a route: e.g. branch manager, then branch supervisor. */
function branchStages(route: readonly LoanStage[]): LoanStage[] {
  return route.filter((stage) => stage !== "CREDIT_ANALYST" && stage !== "MCC")
}

/**
 * Every desk's sign-off on the application, the bottom of the bank's CAM sheet, built from what actually happened:
 * each branch desk's move on, the analyst's saved recommendation, and the MCC votes.
 */
export function SignOffs({ loan, recommendedAmount }: { loan: LoanDetail; recommendedAmount: number }) {
  const { data: recommendation = null } = useLoanRecommendation(loan.id)
  const { category } = useLoanRoute(loan)
  const requested = Number(loan.amount)
  // Until the category is known, only the relationship officer's line can be told.
  const route = category ? LOAN_ROUTES[category] : (["RELATIONSHIP_OFFICER"] as const)
  const rows: SignOff[] = branchStages(route).map((stage) => stageSignOff(loan, stage, route, requested))
  rows.push({
    key: "analyst",
    designation: "Credit analyst",
    who: recommendation?.recommended_by ? titleCase(nameOf(recommendation.recommended_by)) : null,
    decision: recommendation?.decision_label ?? "No recommendation yet",
    tone: recommendationTone(recommendation?.decision),
    amount: recommendation ? recommendedAmount : null,
    note: recommendation?.reason ?? "",
    at: recommendation?.saved_at ?? null,
  })
  const hasReachedCommittee = hasReachedStep(loan, "committee")

  return (
    <div className="overflow-x-auto rounded-xl border border-border/80">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Designation
            </th>
            <th scope="col" className="px-2 py-2 font-medium">
              Recommendation
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              Amount
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row) => (
            <SignOffRow key={row.key} row={row} />
          ))}
          {hasReachedCommittee && <VoteRows loanId={loan.id} amount={recommendedAmount} />}
        </tbody>
      </table>
    </div>
  )
}

/** The MCC members' votes, one row each; asked for only once the application has reached MCC. */
function VoteRows({ loanId, amount }: { loanId: string; amount: number }) {
  const { data } = useLoanVotes(loanId)
  if (!data) return null
  const rows: SignOff[] = data.votes.map((vote) => ({
    key: vote.id,
    designation: "MCC member",
    who: titleCase(nameOf(vote.voter)),
    decision: vote.decision_label,
    tone: vote.decision === "APPROVE" ? "success" : "danger",
    amount: vote.decision === "APPROVE" ? amount : null,
    note: vote.comment,
    at: vote.updated_at,
  }))
  const left = Math.max(data.tally.voters - data.tally.total, 0)
  for (let seat = 0; seat < left; seat += 1) {
    rows.push({
      key: `left-${seat}`,
      designation: "MCC member",
      who: null,
      decision: "Not voted",
      tone: "neutral",
      amount: null,
      note: "",
      at: null,
    })
  }
  return rows.map((row) => <SignOffRow key={row.key} row={row} />)
}

/** One desk's line in the sign-off table. */
function SignOffRow({ row }: { row: SignOff }) {
  return (
    <tr className="align-top">
      <td className="px-3 py-2.5">
        <div className="font-medium">{row.designation}</div>
        <div className="text-xs text-muted-foreground">{row.who ?? "—"}</div>
      </td>
      <td className="px-2 py-2.5">
        <ToneBadge tone={row.tone}>{row.decision}</ToneBadge>
        {row.note && <p className="mt-1 text-xs text-muted-foreground">{row.note}</p>}
        {row.at && <p className="mt-0.5 text-[11px] text-muted-foreground">{formatDate(row.at, "d MMM yyyy")}</p>}
      </td>
      <td className="px-3 py-2.5 text-right font-medium tabular-nums">
        {row.amount === null ? "—" : <MoneyText value={nairaToKobo(row.amount)} />}
      </td>
    </tr>
  )
}
