"use client"

import { MessageSquareText, Undo2 } from "lucide-react"
import type { LoanDetail, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { nameOf } from "./format"

/** The move that brought the application to its current stage, when it came with a note. */
function latestNote(loan: LoanDetail): LoanStageAction | null {
  const latest = loan.stage_actions.at(-1)
  if (!latest || loan.status !== "ACTIVE") return null
  if (latest.to_stage !== loan.stage || !latest.reason) return null
  return latest
}

/**
 * The note that came with the application to this stage: what to fix after a return, or the sender's note after
 * it was sent on. Nothing when there's no note.
 */
export function StageNote({ loan }: { loan: LoanDetail }) {
  const note = latestNote(loan)
  if (!note) return null
  const isReturn = note.action === "RETURN"
  const Icon = isReturn ? Undo2 : MessageSquareText
  const who = note.performed_by ? nameOf(note.performed_by) : "Someone"
  return (
    <section
      aria-label={isReturn ? "Returned" : "Note"}
      className={cn(
        "flex gap-3 rounded-2xl border px-5 py-4",
        isReturn ? "border-warning/30 bg-warning/[0.06]" : "border-primary/20 bg-primary/[0.04]",
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", isReturn ? "text-warning" : "text-primary")} aria-hidden />
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold">
          {isReturn ? `Returned by ${who}` : `Note from ${who}`}
          <span className="font-normal text-muted-foreground">
            {" "}
            · {formatDate(note.created_at, "d MMM yyyy, HH:mm")}
          </span>
        </p>
        <p className="text-sm whitespace-pre-line">{note.reason}</p>
      </div>
    </section>
  )
}
