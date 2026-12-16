import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import { nameOf, titleCase } from "../../format"
import { sentOnFrom } from "./sign-off-rows"

/**
 * The credit analyst's comments on the CAM: the note they wrote when sending the application to MCC, with who and
 * when. Read-only, from the stage history.
 */
export function AnalystComments({ loan }: { loan: LoanDetail }) {
  const move = sentOnFrom(loan, "CREDIT_ANALYST")
  if (!move) {
    return (
      <p className="text-sm text-muted-foreground">
        No comments yet. The credit analyst adds them as the note when sending the application to MCC.
      </p>
    )
  }
  const analyst = move.performed_by ? titleCase(nameOf(move.performed_by)) : "Credit analyst"
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-semibold">{analyst}</span>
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
