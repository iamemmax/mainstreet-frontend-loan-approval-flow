"use client"

import { ChevronDown } from "lucide-react"
import { useState } from "react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { ChangesList } from "@/features/admin/components/activity/changes-list"
import { STAFF_ROLE_LABELS } from "@/features/api/schemas/users/users.schema"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { formatDate, formatRelative } from "@/lib/format/date"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { ActivityIcon } from "./activity-icon"

/** Who did it: their name, or the system. */
export function actorOf(log: ActivityLog) {
  return log.actor_name || "System"
}

/** The actor's role as the app names it; blank for the system or a role it doesn't know. */
function roleOf(log: ActivityLog) {
  return STAFF_ROLE_LABELS[log.actor_role as StaffRole] ?? ""
}

/**
 * One entry on the trail: what happened, who did it and when, with the fields it changed folded away under a toggle.
 * `isLast` ends the line that joins entries.
 */
export function ActivityItem({ log, isLast }: { log: ActivityLog; isLast: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const changeCount = Object.keys(log.changes).length
  const role = roleOf(log)
  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!isLast && <span aria-hidden className="absolute top-9 bottom-1 left-4 w-px bg-border" />}
      <ActivityIcon action={log.action} />
      <div className="min-w-0 flex-1 pt-1">
        <div className="flex items-start justify-between gap-4">
          <p className="min-w-0 text-sm font-medium">{log.description}</p>
          <time
            dateTime={log.created_at}
            title={`${formatDate(log.created_at, "d MMM yyyy, HH:mm")} · ${formatRelative(log.created_at)}`}
            className="tabular shrink-0 pt-0.5 text-xs text-muted-foreground"
          >
            {formatDate(log.created_at, "HH:mm")}
          </time>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <InitialsAvatar name={actorOf(log)} className="size-5 text-[9px]" />
          <span className="font-medium text-foreground">{actorOf(log)}</span>
          {role && <span>· {role}</span>}
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium">{log.sub_category_label}</span>
        </div>
        {changeCount > 0 && (
          <div className="mt-2.5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setIsOpen((open) => !open)}
              className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isOpen ? "Hide" : "Show"} {pluralize(changeCount, "change")}
              <ChevronDown className={cn("size-3.5 transition-transform", isOpen && "rotate-180")} aria-hidden />
            </button>
            {isOpen && (
              <div className="mt-2">
                <ChangesList changes={log.changes} />
              </div>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
