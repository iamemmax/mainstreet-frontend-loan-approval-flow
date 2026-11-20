import { isToday, isYesterday } from "date-fns"
import type { ActivityLog } from "@/features/api/types/activity-logs/activity-logs.types"
import { formatDate } from "@/lib/format/date"

export interface ActivityDay {
  /** e.g. 2026-11-16. */
  key: string
  /** "Today", "Yesterday" or "Thu, 12 Nov 2026". */
  label: string
  logs: ActivityLog[]
}

/** "Today", "Yesterday", or the date. */
function dayLabel(date: Date) {
  if (isToday(date)) return "Today"
  if (isYesterday(date)) return "Yesterday"
  return formatDate(date, "EEE, d MMM yyyy")
}

/** Entries grouped by the day they happened, keeping the API's newest-first order. */
export function groupByDay(logs: ActivityLog[]): ActivityDay[] {
  const days: ActivityDay[] = []
  for (const log of logs) {
    const date = new Date(log.created_at)
    const key = formatDate(date, "yyyy-MM-dd")
    const last = days.at(-1)
    if (last && last.key === key) last.logs.push(log)
    else days.push({ key, label: dayLabel(date), logs: [log] })
  }
  return days
}
