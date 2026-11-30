"use client"

import { Send, Undo2 } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { formatDateTime, formatRelative } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { Avatar } from "../detail/ui"
import { nameOf, titleCase } from "./format"

/** The move that brought the application to its current stage, when it came with a note. */
function latestNote(loan: LoanDetail): LoanStageAction | null {
  const latest = loan.stage_actions.at(-1)
  if (!latest || loan.status !== "ACTIVE") return null
  if (latest.to_stage !== loan.stage || !latest.reason) return null
  return latest
}

/**
 * The note that came with the application to this stage, as a slim strip along the bottom of the summary card: who
 * wrote it, what they did with the application, when, and what they said. A return is tinted amber, since it asks for
 * something to be fixed.
 */
export function StageNote({ loan }: { loan: LoanDetail }) {
  const note = latestNote(loan)
  if (!note) return null
  const isReturn = note.action === "RETURN"
  const who = note.performed_by ? titleCase(nameOf(note.performed_by)) : "A colleague"
  const stage = LOAN_STAGE_LABELS[note.to_stage]

  return (
    <div
      role="note"
      aria-label={isReturn ? "Returned with a note" : "Note for this stage"}
      className={cn(
        "flex items-start gap-3 border-t px-5 py-3 sm:px-6",
        isReturn ? "border-warning/30 bg-warning/[0.06]" : "border-border/80 bg-muted/30",
      )}
    >
      <Avatar name={who} className="size-7 text-[10px]" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-medium">{who}</span>
          <ToneBadge
            tone={isReturn ? "warning" : "accent"}
            icon={isReturn ? <Undo2 aria-hidden /> : <Send aria-hidden />}
            className="h-5 text-[11px]"
          >
            {isReturn ? `Returned to ${stage.toLowerCase()}` : `Sent to ${stage.toLowerCase()}`}
          </ToneBadge>
          <time
            dateTime={note.created_at}
            title={formatDateTime(note.created_at)}
            className="ml-auto text-xs whitespace-nowrap text-muted-foreground"
          >
            {formatRelative(note.created_at)}
          </time>
        </div>
        <p className="mt-1 text-sm break-words whitespace-pre-line">{note.reason}</p>
      </div>
    </div>
  )
}
