"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { Loader2, MessageSquareText, RefreshCw } from "lucide-react"
import { useState } from "react"
import { ErrorState } from "@/components/shared/empty-state"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanComments } from "@/features/api/loans/loan-comments"
import { usePostLoanComment } from "@/features/api/loans/post-loan-comment"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import { STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { LoanComment } from "@/features/api/types/loans/loan-review.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { formatDateTime, formatRelative } from "@/lib/format/date"
import { initials } from "@/lib/format/name"
import { cn } from "@/lib/utils"
import { RailSection } from "../detail/rail/ui"
import { nameOf } from "./format"

const MAX_LENGTH = 2000

interface Entry {
  id: string
  authorId: string | null
  authorName: string
  /** Blank when unknown, e.g. for a stage move. */
  role: string
  at: string
  body: string
  tag: { label: string; tone: Tone } | null
}

/** A staff comment as an entry. */
function commentEntry(comment: LoanComment): Entry {
  return {
    id: comment.id,
    authorId: comment.author_id,
    authorName: comment.author_name,
    role: STAFF_ROLE_LABELS[comment.author_role],
    at: comment.created_at,
    body: comment.body,
    tag: null,
  }
}

/** Comments, plus the note left with every stage move, oldest first so they read like the file's history. */
function entries(loan: LoanDetail, comments: LoanComment[]): Entry[] {
  const moves: Entry[] = loan.stage_actions
    .filter((move) => move.reason)
    .map((move) => ({
      id: move.id,
      authorId: move.performed_by?.id ?? null,
      authorName: move.performed_by ? nameOf(move.performed_by) : "System",
      role: "",
      at: move.created_at,
      body: move.reason,
      tag:
        move.action === "RETURN"
          ? { label: `Returned · ${LOAN_STAGE_LABELS[move.to_stage]}`, tone: "warning" }
          : { label: `Sent on · ${LOAN_STAGE_LABELS[move.to_stage]}`, tone: "info" },
    }))
  return [...comments.map(commentEntry), ...moves].sort((a, b) => a.at.localeCompare(b.at))
}

/** One comment: who, their role, when, any stage tag, then the text. */
function CommentRow({ entry, isMine }: { entry: Entry; isMine: boolean }) {
  return (
    <li className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
      <span
        aria-hidden
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/[0.08] text-[10px] font-semibold text-primary"
      >
        {initials(entry.authorName)}
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-1.5 text-xs">
          <span className="font-semibold text-foreground">{isMine ? "You" : entry.authorName}</span>
          {entry.role && <span className="text-muted-foreground">{entry.role}</span>}
          <time dateTime={entry.at} title={formatDateTime(entry.at)} className="text-muted-foreground">
            · {formatRelative(entry.at)}
          </time>
        </div>
        {entry.tag && (
          <ToneBadge tone={entry.tag.tone} dot>
            {entry.tag.label}
          </ToneBadge>
        )}
        <p className="text-[13px] leading-relaxed whitespace-pre-line text-pretty">{entry.body}</p>
      </div>
    </li>
  )
}

/** The box for a new comment. Posted with the button, not Enter, so a comment can run to several lines. */
export function CommentComposer({ loanId }: { loanId: string }) {
  const [body, setBody] = useState("")
  const {
    authState: { user },
  } = useAuth()
  const { mutate: postComment, isPending } = usePostLoanComment()
  const text = body.trim()

  const submit = () => {
    if (!text || !user || isPending) return
    const author = { id: user.id, name: `${user.first_name} ${user.last_name}`.trim(), role: user.role }
    postComment({ loanId, author, input: { body: text } }, { onSuccess: () => setBody("") })
  }

  return (
    <form
      className="space-y-2 border-t bg-card px-4 py-3"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value.slice(0, MAX_LENGTH))}
        rows={2}
        aria-label="Add a comment"
        placeholder="Add a comment…"
        className="field-sizing-content max-h-32 min-h-16 w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={!text || isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Comment
        </Button>
      </div>
    </form>
  )
}

/** Comments staff leave on the application, with a refresh button and the box to add one below. */
export function LoanComments({ loan }: { loan: LoanDetail }) {
  return (
    <div>
      <LoanCommentList loan={loan} />
      <CommentComposer loanId={loan.id} />
    </div>
  )
}

/** Comments staff leave on the application, oldest first, with a refresh button. */
export function LoanCommentList({ loan }: { loan: LoanDetail }) {
  // A new comment slides into the list instead of appearing.
  const [listRef] = useAutoAnimate<HTMLOListElement>()
  const { data: comments, isPending, error, refetch, isFetching } = useLoanComments(loan.id)
  const {
    authState: { user },
  } = useAuth()
  const items = entries(loan, comments ?? [])
  return (
    <RailSection
      title={items.length > 0 ? `Comments · ${items.length}` : "Comments"}
      aside={
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Refresh comments"
          title="Refresh comments"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCw className={cn(isFetching && "animate-spin")} aria-hidden />
        </Button>
      }
    >
      {error && <ErrorState error={error} onRetry={() => refetch()} size="sm" />}
      {!error && isPending && <Skeleton className="h-20 w-full" />}
      {!error && !isPending && items.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center">
          <MessageSquareText className="size-5 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium">No comments yet</p>
          <p className="text-xs text-pretty text-muted-foreground">Leave a comment for the team working on it.</p>
        </div>
      )}
      {items.length > 0 && (
        <ol ref={listRef} className="divide-y divide-border/70">
          {items.map((entry) => (
            <CommentRow key={entry.id} entry={entry} isMine={entry.authorId === user?.id} />
          ))}
        </ol>
      )}
    </RailSection>
  )
}
