"use client"

import { ToneBadge } from "@/components/shared/status-badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import { formatDateTime } from "@/lib/format/date"
import { activityTone } from "./activity-tone"

const HEADINGS = [
  { label: "When", className: "w-44" },
  { label: "Who", className: "" },
  { label: "Action", className: "" },
  { label: "Record", className: "hidden md:table-cell" },
  { label: "Details", className: "hidden lg:table-cell" },
]

/** Activity entries as rows; choosing one opens its details. */
export function ActivityTable({ logs, onOpen }: { logs: ActivityLog[]; onOpen: (log: ActivityLog) => void }) {
  return (
    <Table aria-label="Activity" containerClassName="max-h-[min(70vh,52rem)] overflow-auto">
      <TableHeader className="sticky top-0 z-10 bg-muted/60 shadow-[inset_0_-1px_0_var(--border)] backdrop-blur [&_tr]:border-b-0">
        <TableRow className="hover:bg-transparent">
          {HEADINGS.map((heading) => (
            <TableHead key={heading.label} className={heading.className}>
              {heading.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow
            key={log.id}
            tabIndex={0}
            onClick={() => onOpen(log)}
            onKeyDown={(event) => event.key === "Enter" && onOpen(log)}
            className="cursor-pointer focus-visible:bg-muted/50 focus-visible:outline-none"
          >
            <TableCell>
              <time dateTime={log.created_at} className="tabular whitespace-nowrap text-muted-foreground">
                {formatDateTime(log.created_at)}
              </time>
            </TableCell>
            <TableCell>
              <div className="font-medium whitespace-nowrap">{log.actor_name || "The system"}</div>
              {log.actor_email && <div className="text-xs text-muted-foreground">{log.actor_email}</div>}
            </TableCell>
            <TableCell>
              <ToneBadge tone={activityTone(log.action)}>{log.sub_category_label}</ToneBadge>
            </TableCell>
            <TableCell className="hidden md:table-cell">{log.target_label || "—"}</TableCell>
            <TableCell className="hidden max-w-md lg:table-cell">
              <span className="line-clamp-2 text-muted-foreground">{log.description}</span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
