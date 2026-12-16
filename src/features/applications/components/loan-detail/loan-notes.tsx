"use client"

import { MessageSquareText } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { formatDateTime, formatRelative } from "@/lib/format/date"
import { initials } from "@/lib/format/name"
import { RailSection } from "../detail/rail/ui"
import { nameOf } from "./format"

/** The tag on a note: a return in amber, anything else (sent on, approved) in blue. */
function noteTag(move: LoanStageAction): { label: string; tone: Tone } {
  if (move.action === "RETURN") return { label: `Returned · ${LOAN_STAGE_LABELS[move.to_stage]}`, tone: "warning" }
  return { label: `Sent on · ${LOAN_STAGE_LABELS[move.to_stage]}`, tone: "info" }
}

/** One note: who left it, when, where the application went, then the text. */
function NoteRow({ move, isMine }: { move: LoanStageAction; isMine: boolean }) {
  const author = move.performed_by ? nameOf(move.performed_by) : "System"
  const tag = noteTag(move)
  return (
    <li className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
      <span
        aria-hidden
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-[10px] font-semibold text-primary"
      >
        {initials(author)}
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-1.5 text-xs">
          <span className="font-semibold text-foreground">{isMine ? "You" : author}</span>
          <time dateTime={move.created_at} title={formatDateTime(move.created_at)} className="text-muted-foreground">
            · {formatRelative(move.created_at)}
          </time>
        </div>
        <ToneBadge tone={tag.tone} dot>
          {tag.label}
        </ToneBadge>
        <p className="text-[13px] leading-relaxed whitespace-pre-line text-pretty">{move.reason}</p>
      </div>
    </li>
  )
}

/** The notes left each time the application was sent on or returned, oldest first, like the file's history. */
export function LoanNotes({ loan }: { loan: LoanDetail }) {
  const {
    authState: { user },
  } = useAuth()
  const notes = loan.stage_actions.filter((move) => move.reason)
  return (
    <RailSection title={notes.length > 0 ? `Notes · ${notes.length}` : "Notes"}>
      {notes.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center">
          <MessageSquareText className="size-5 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium">No notes yet</p>
          <p className="text-xs text-pretty text-muted-foreground">
            The note left when it&apos;s sent on or returned shows here.
          </p>
        </div>
      ) : (
        <ol className="divide-y divide-border/70">
          {notes.map((move) => (
            <NoteRow key={move.id} move={move} isMine={move.performed_by?.id === user?.id} />
          ))}
        </ol>
      )}
    </RailSection>
  )
}
