import { ToneBadge } from "@/components/shared/status-badge"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import { formatDateTime } from "@/lib/format/date"
import { activityTone } from "./activity-tone"
import { ChangesList } from "./changes-list"

/** One entry in a record's history: what happened, who did it and when, and what changed. */
export function ActivityEntry({ log }: { log: ActivityLog }) {
  return (
    <li className="space-y-2.5 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <ToneBadge tone={activityTone(log.action)}>{log.sub_category_label}</ToneBadge>
        <time dateTime={log.created_at} className="text-xs text-muted-foreground">
          {formatDateTime(log.created_at)}
        </time>
      </div>
      <p className="text-sm leading-relaxed text-pretty">{log.description}</p>
      <p className="text-xs text-muted-foreground">{log.actor_name ? `By ${log.actor_name}` : "By the system"}</p>
      <ChangesList changes={log.changes} />
    </li>
  )
}
