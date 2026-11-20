"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { History, Loader2, Lock } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanActivity } from "@/features/api/loans/loan-activity"
import { getApiErrorDetails } from "@/lib/api/errors"
import { formatRelative } from "@/lib/format/date"
import { Section, TextLink } from "../../detail/ui"
import { ActivityIcon } from "./activity/activity-icon"
import { actorOf, ActivityItem } from "./activity/activity-item"
import { groupByDay, type ActivityDay } from "./activity/group-by-day"

/** True when the API refused because the role can't see an application's activity. */
function isForbidden(error: unknown) {
  return getApiErrorDetails(error).status === 403
}

/** Shown instead of the trail when the API refuses it to this role. */
function NotShared({ size }: { size?: "sm" }) {
  return (
    <EmptyState
      size={size}
      icon={<Lock aria-hidden />}
      title="Activity isn't shared with your role"
      description="Ask a system administrator if you need this application's history."
    />
  )
}

/** Rows of placeholder entries while the trail loads. */
function TrailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex gap-4">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** The application's full trail, newest first and grouped by day: who did what, when, and what it changed. */
export function ActivityTab({ id }: { id: string }) {
  const { data, isPending, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useLoanActivity(id)
  const logs = data?.pages.flatMap((page) => page.results) ?? []
  const days = groupByDay(logs)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>Every change to this application and the records on it, newest first</CardDescription>
      </CardHeader>
      <CardContent>
        {error && isForbidden(error) && <NotShared size="sm" />}
        {error && !isForbidden(error) && <ErrorState error={error} onRetry={() => refetch()} size="sm" />}
        {!error && isPending && <TrailSkeleton />}
        {!error && !isPending && logs.length === 0 && (
          <EmptyState size="sm" icon={<History aria-hidden />} title="No activity recorded" />
        )}
        <div className="space-y-7">
          {days.map((day) => (
            <ActivityDaySection key={day.key} day={day} />
          ))}
        </div>
        {hasNextPage && (
          <Button
            variant="outline"
            className="mt-6 w-full"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage && <Loader2 className="animate-spin" aria-hidden />}
            Show older activity
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

/** One day of the trail under its date. New entries ease in at the top. */
function ActivityDaySection({ day }: { day: ActivityDay }) {
  const [listRef] = useAutoAnimate<HTMLOListElement>()
  return (
    <section aria-label={day.label}>
      <h3 className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
        {day.label}
        <span aria-hidden className="h-px flex-1 bg-border" />
      </h3>
      <ol ref={listRef}>
        {day.logs.map((log, index) => (
          <ActivityItem key={log.id} log={log} isLast={index === day.logs.length - 1} />
        ))}
      </ol>
    </section>
  )
}

/** The latest five entries on the overview, with a way into the full trail. */
export function RecentActivity({ id, onViewAll }: { id: string; onViewAll: () => void }) {
  const { data, isPending, error, refetch } = useLoanActivity(id)
  const logs = (data?.pages[0]?.results ?? []).slice(0, 5)
  return (
    <Section title="Recent activity" action={<TextLink onClick={onViewAll}>View all</TextLink>} flush>
      {error && isForbidden(error) && <NotShared size="sm" />}
      {error && !isForbidden(error) && <ErrorState error={error} onRetry={() => refetch()} size="sm" />}
      {!error && isPending && <Skeleton className="mx-6 mb-5 h-32" />}
      {!error && !isPending && logs.length === 0 && (
        <p className="px-6 pb-5 text-sm text-muted-foreground">Nothing recorded yet.</p>
      )}
      {logs.length > 0 && (
        <ol className="divide-y pt-1">
          {logs.map((log) => (
            <li key={log.id} className="flex items-start gap-3 px-6 py-3">
              <ActivityIcon action={log.action} className="size-7 ring-0" />
              <div className="min-w-0 flex-1">
                <div className="line-clamp-2 text-sm font-medium">{log.description}</div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {actorOf(log)} · <time dateTime={log.created_at}>{formatRelative(log.created_at)}</time>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  )
}
