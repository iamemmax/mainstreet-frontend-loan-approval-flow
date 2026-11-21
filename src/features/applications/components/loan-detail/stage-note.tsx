"use client"

import { MessageSquareText, Undo2 } from "lucide-react"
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
 * The note that came with the application to this stage: what to fix after a return, or the sender's note after
 * it was sent on. Nothing when there's no note.
 */
export function StageNote({ loan }: { loan: LoanDetail }) {
  const note = latestNote(loan)
  if (!note) return null
  const isReturn = note.action === "RETURN"
  const Icon = isReturn ? Undo2 : MessageSquareText
  const who = note.performed_by ? titleCase(nameOf(note.performed_by)) : "A colleague"
  const stage = LOAN_STAGE_LABELS[note.to_stage].toLowerCase()

  return (
    <section
      aria-label={isReturn ? "Returned with a note" : "Note for this stage"}
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-card py-4 pr-5 pl-6 shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]",
        "before:absolute before:inset-y-0 before:left-0 before:w-1",
        isReturn ? "border-warning/30 before:bg-warning" : "border-border/80 before:bg-primary",
      )}
    >
      <div className="flex items-start gap-3">
        <Avatar name={who} className="size-9 text-xs" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="text-sm">
              <span className="font-semibold">{who}</span>{" "}
              <span className="text-muted-foreground">
                {isReturn ? `returned it to ${stage}` : `sent it to ${stage}`}
              </span>
            </p>
            <time
              dateTime={note.created_at}
              title={formatDateTime(note.created_at)}
              className="text-xs whitespace-nowrap text-muted-foreground"
            >
              {formatRelative(note.created_at)}
            </time>
          </div>
          <div
            className={cn(
              "mt-2 flex gap-2.5 rounded-xl px-3.5 py-2.5 text-sm",
              isReturn ? "bg-warning/[0.08]" : "bg-muted/60",
            )}
          >
            <Icon className={cn("mt-0.5 size-4 shrink-0", isReturn ? "text-warning" : "text-primary")} aria-hidden />
            <p className="min-w-0 break-words whitespace-pre-line">{note.reason}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
