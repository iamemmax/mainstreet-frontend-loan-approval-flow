import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import { nameOf, titleCase } from "../../format"
import { sentOnFrom } from "./sign-off-rows"

/** Who wrote the assessment, by the stage they work: the credit analyst, or the branch supervisor for a small loan. */
const ASSESSOR_TITLE: Partial<Record<LoanStage, string>> = {
  CREDIT_ANALYST: "Credit analyst",
  HEAD_RETAIL: "Branch supervisor",
}

/** The comments section's title for whoever assessed the application. */
export function assessorCommentsTitle(assessorStage: LoanStage): string {
  return `${ASSESSOR_TITLE[assessorStage] ?? "Assessor"} comments`
}

/**
 * The assessor's comments on the CAM: the note they wrote when sending the application to MCC, with who and when.
 * Read-only, from the stage history.
 */
export function AnalystComments({ loan, assessorStage }: { loan: LoanDetail; assessorStage: LoanStage }) {
  const assessor = ASSESSOR_TITLE[assessorStage] ?? "Assessor"
  const move = sentOnFrom(loan, assessorStage)
  if (!move) {
    return (
      <p className="text-sm text-muted-foreground">
        No comments yet. The {assessor.toLowerCase()} adds them as the note when sending the application to MCC.
      </p>
    )
  }
  const name = move.performed_by ? titleCase(nameOf(move.performed_by)) : assessor
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-semibold">{name}</span>
        <time dateTime={move.created_at} className="ml-auto text-xs text-muted-foreground">
          Sent to MCC {formatDateTime(move.created_at)}
        </time>
      </div>
      <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm break-words whitespace-pre-line">
        {move.reason || "No note given."}
      </p>
    </div>
  )
}
