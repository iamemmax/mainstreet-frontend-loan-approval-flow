"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Copy, ExternalLink, Eye, History, MoreVertical, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { formatDate, formatRelative } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import type { ApplicationFlag, ApplicationListItem } from "../types"

const FLAG_LABEL: Record<ApplicationFlag, string> = {
  duplicate_applicant: "Possible duplicate applicant",
  bvn_failed: "BVN verification failed",
  pep_hit: "Politically exposed person",
  self_approval_attempt: "Self-approval was attempted",
  auto_escalated: "Auto-escalated after SLA breach",
}

const SLA_TEXT = {
  on_track: null,
  due_soon: { text: "Due soon", className: "text-warning" },
  breached: { text: "Overdue", className: "text-destructive" },
} as const

function Flags({ flags }: { flags: ApplicationFlag[] }) {
  if (!flags.length) return null
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="inline-flex text-warning" aria-label={flags.map((f) => FLAG_LABEL[f]).join(", ")}>
          <TriangleAlert className="size-3.5" aria-hidden />
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <ul>
          {flags.map((f) => (
            <li key={f}>{FLAG_LABEL[f]}</li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  )
}

interface ColumnActions {
  /** Opens the quick-look sheet. */
  onReview: (row: ApplicationListItem) => void
  /** Goes to the full application page, optionally on a tab. */
  onOpen: (row: ApplicationListItem, tab?: string) => void
}

/** Column ids match the API's sort fields where the column is sortable. */
export function applicationColumns({ onReview, onOpen }: ColumnActions): ColumnDef<ApplicationListItem>[] {
  return [
    {
      id: "applicantName",
      header: "Borrower",
      cell: ({ row: { original: a } }) => (
        <div className="flex min-w-52 items-center gap-3">
          <InitialsAvatar name={a.applicantName} className="size-9 text-[11px]" />
          <div className="min-w-0 whitespace-normal">
            <div className="flex items-center gap-1.5">
              <span className="text-sm leading-snug font-medium">{a.applicantName}</span>
              <Flags flags={a.flags} />
            </div>
            <div className="tabular text-xs text-muted-foreground">
              {a.reference} · {a.branchName}
            </div>
          </div>
        </div>
      ),
      meta: { skeletonWidth: "w-44" },
    },
    {
      id: "amountRequested",
      header: "Loan",
      cell: ({ row: { original: a } }) => (
        <div>
          <MoneyText value={a.amountRequested} className="text-sm font-semibold" />
          <div className="text-xs whitespace-nowrap text-muted-foreground">
            {a.productName} · {a.tenorMonths} months
          </div>
        </div>
      ),
      meta: { align: "right", skeletonWidth: "w-28" },
    },
    {
      id: "repayment",
      header: "Repayment",
      cell: ({ row: { original: a } }) => (
        <div>
          <MoneyText value={a.monthlyRepayment} className="text-sm" />
          <div className="text-xs text-muted-foreground">a month</div>
        </div>
      ),
      // Repayment joins in on wide screens; the sheet always shows it.
      meta: { align: "right", className: "hidden min-[1500px]:table-cell" },
    },
    {
      id: "status",
      header: "Stage",
      cell: ({ row: { original: a } }) => {
        const sla = a.sla ? SLA_TEXT[a.sla.state] : null
        return (
          <div className="space-y-1">
            <StatusBadge status={a.status} />
            {(a.currentStageName || sla) && (
              <div className="pl-0.5 text-xs text-muted-foreground">
                {a.currentStageName}
                {sla && (
                  <span className={cn("font-medium", sla.className)}>
                    {a.currentStageName ? " · " : ""}
                    {sla.text}
                  </span>
                )}
              </div>
            )}
          </div>
        )
      },
    },
    {
      id: "createdAt",
      header: "Applied",
      cell: ({ row: { original: a } }) => (
        <div>
          <div className="tabular text-sm">{formatDate(a.createdAt, "d MMM yyyy")}</div>
          <time dateTime={a.createdAt} className="text-xs text-muted-foreground">
            {formatRelative(a.createdAt)}
          </time>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row: { original: a } }) => (
        // Clicks here act on the buttons, not the row.
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {/* Clicking the row opens the review; the menu holds everything else. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                aria-label={`More actions for ${a.applicantName}`}
              >
                <MoreVertical aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => onReview(a)}>
                <Eye aria-hidden /> Review
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onOpen(a)}>
                <ExternalLink aria-hidden /> Open full details
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onOpen(a, "activity")}>
                <History aria-hidden /> View activity
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  void navigator.clipboard?.writeText(a.reference)
                  toast.success(`Copied ${a.reference}`)
                }}
              >
                <Copy aria-hidden /> Copy reference
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      meta: { align: "right" },
    },
  ]
}
