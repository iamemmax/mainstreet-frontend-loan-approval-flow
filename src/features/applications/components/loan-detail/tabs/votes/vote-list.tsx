import { CircleCheck, CircleX, UserRound } from "lucide-react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { ToneBadge } from "@/components/shared/status-badge"
import type { LoanVote, VoteDecision } from "@/features/api/types/loans/loan-votes.types"
import { formatDateTime, formatRelative } from "@/lib/format/date"
import { nameOf, titleCase } from "../../format"
import { stillToVoteLine, wasChanged } from "./vote-rules"

/** How each decision reads. */
const DECISION_BADGE: Record<VoteDecision, { tone: "success" | "danger"; icon: typeof CircleCheck }> = {
  APPROVE: { tone: "success", icon: CircleCheck },
  DECLINE: { tone: "danger", icon: CircleX },
}

/** One vote: who, what they decided, when (and whether they changed it), and what they said. */
function VoteRow({ vote, isMine }: { vote: LoanVote; isMine: boolean }) {
  const name = titleCase(nameOf(vote.voter))
  const { tone, icon: Icon } = DECISION_BADGE[vote.decision]
  const changed = wasChanged(vote)
  return (
    <li className="flex items-start gap-3 py-3">
      <InitialsAvatar name={name} className="size-8 text-[11px]" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-medium">{name}</span>
          {isMine && <span className="text-xs text-muted-foreground">(you)</span>}
          <ToneBadge tone={tone} icon={<Icon aria-hidden />} className="h-5 text-[11px]">
            {vote.decision_label}
          </ToneBadge>
          <time
            dateTime={vote.updated_at}
            title={formatDateTime(vote.updated_at)}
            className="ml-auto text-xs whitespace-nowrap text-muted-foreground"
          >
            {changed ? "Changed " : ""}
            {formatRelative(vote.updated_at)}
          </time>
        </div>
        {vote.comment && <p className="mt-1 text-sm wrap-break-word whitespace-pre-line">{vote.comment}</p>}
      </div>
    </li>
  )
}

/** The final approvers still to vote, shown as empty seats; the API gives how many, not who. */
function StillToVote({ count, includesMe }: { count: number; includesMe: boolean }) {
  // A few seats are enough to read as "people"; the line gives the exact number.
  const seats = Math.min(count, 4)
  return (
    <div className="flex items-center gap-3 rounded-lg border border-dashed border-border px-3 py-2.5">
      {count > 0 && (
        <div aria-hidden className="flex -space-x-2">
          {Array.from({ length: seats }, (_, index) => (
            <span
              key={index}
              className="flex size-7 items-center justify-center rounded-full border border-dashed border-muted-foreground/40 bg-card text-muted-foreground ring-2 ring-card"
            >
              <UserRound className="size-3.5" />
            </span>
          ))}
        </div>
      )}
      <p className="text-sm text-muted-foreground">{stillToVoteLine({ count, includesMe })}</p>
    </div>
  )
}

/** Who voted, oldest first, then who is still to vote. */
export function VoteList({
  votes,
  myId,
  left,
}: {
  votes: readonly LoanVote[]
  myId: string | undefined
  left: { count: number; includesMe: boolean }
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Voted</h3>
      {votes.length > 0 ? (
        <ul className="divide-y divide-border/70">
          {votes.map((vote) => (
            <VoteRow key={vote.id} vote={vote} isMine={vote.voter.id === myId} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No votes yet.</p>
      )}
      <StillToVote count={left.count} includesMe={left.includesMe} />
    </div>
  )
}
