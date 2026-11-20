"use client"

import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query"
import { History, Loader2 } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import type { ActivityLogPage } from "@/features/api/types/activity-logs/activity-logs.types"
import { ActivityEntry } from "./activity-entry"

interface RecordActivitySheetProps {
  /** e.g. "Ikeja history". */
  title: string
  description: string
  /** The record's activity query, from e.g. `useBranchActivity(id, { enabled: open })`. */
  activity: UseInfiniteQueryResult<InfiniteData<ActivityLogPage>>
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** One record's history, newest first, in a side sheet: who created, changed, switched on or off. */
export function RecordActivitySheet({ title, description, activity, open, onOpenChange }: RecordActivitySheetProps) {
  const { data, isPending, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = activity
  const logs = data?.pages.flatMap((page) => page.results)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-5">
          {isPending ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : error ? (
            <ErrorState error={error} onRetry={() => refetch()} size="sm" />
          ) : logs?.length ? (
            <ol className="divide-y">
              {logs.map((log) => (
                <ActivityEntry key={log.id} log={log} />
              ))}
            </ol>
          ) : (
            <EmptyState size="sm" icon={<History aria-hidden />} title="No history yet" />
          )}
          {hasNextPage && (
            <Button
              variant="outline"
              className="mt-5 w-full"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage && <Loader2 className="animate-spin" aria-hidden />}
              Show older changes
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
