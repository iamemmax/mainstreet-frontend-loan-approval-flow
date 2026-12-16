"use client"

import { MoneyText } from "@/components/shared/money-text"
import { ToneBadge } from "@/components/shared/status-badge"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { useLoanRoute } from "../../../../hooks/use-loan-route"
import { LOAN_ROUTES } from "../../../../utils/loan-route"
import { committeeSignOffs, stageSignOff, type SignOff } from "./sign-off-rows"
import { SHEET_HEAD } from "./sheet-section"

/** The branch desks before the analyst on a route: e.g. branch manager, then branch supervisor. */
function branchStages(route: readonly LoanStage[]): LoanStage[] {
  const analyst = route.indexOf("CREDIT_ANALYST")
  return analyst === -1 ? [...route] : route.slice(0, analyst)
}

/**
 * Every desk's sign-off on the application, the bottom of the bank's CAM sheet, built from what actually happened:
 * each branch desk's move on, the assessor's move to MCC (at the recommended amount), then each MCC level's, BCC's and
 * the applicant's decision. The assessor is the credit analyst, or the branch supervisor for a loan that skips them.
 */
export function SignOffs({
  loan,
  recommendedAmount,
  assessorStage,
}: {
  loan: LoanDetail
  recommendedAmount: number
  assessorStage: LoanStage
}) {
  const { category } = useLoanRoute(loan)
  const requested = Number(loan.amount)
  // Until the category is known, only the relationship officer's line can be told.
  const route = category ? LOAN_ROUTES[category] : (["RELATIONSHIP_OFFICER"] as const)
  const rows: SignOff[] = branchStages(route).map((stage) =>
    stageSignOff(loan, stage, route, stage === assessorStage ? recommendedAmount : requested),
  )
  if (category && assessorStage === "CREDIT_ANALYST") {
    rows.push(stageSignOff(loan, "CREDIT_ANALYST", route, recommendedAmount))
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border/80">
      <table className="w-full min-w-[40rem] text-sm">
        <thead className={`${SHEET_HEAD} text-left`}>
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
          {committeeSignOffs(loan).map((row) => (
            <SignOffRow key={row.key} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  )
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
