"use client"

import { ArrowLeft, SearchX } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoan } from "@/features/api/loans/get-loan"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { getApiErrorDetails } from "@/lib/api/errors"
import { cn } from "@/lib/utils"
import { CancelLoanDialog } from "./cancel-loan-dialog"
import { LoanComments } from "./loan-comments"
import { LoanActions, LoanRail, type LoanAction } from "./loan-rail"
import { LoanSummary } from "./loan-summary"
import { MoveLoanDialog } from "./move-loan-dialog"
import { StageNote } from "./stage-note"
import { ActivityTab } from "./tabs/activity-tab"
import { AssessmentTab } from "./tabs/assessment-tab"
import { CounterOffersTab } from "./tabs/counter-offers-tab"
import { OverviewTab } from "./tabs/overview-tab"
import { PartiesTab } from "./tabs/parties-tab"
import { LOAN_TAB_LABELS, visibleLoanTabs, type LoanTab } from "./tabs/tabs"
import { VerificationTab } from "./tabs/verification-tab"
import { VotesTab } from "./tabs/votes-tab"

const BACK_LINK = (
  <Link
    href="/applications"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft className="size-4" aria-hidden /> Back to applications
  </Link>
)

/** One loan application from the API, laid out like the workflow application page: summary, tabs and a side panel. */
export function LoanDetail({ id }: { id: string }) {
  const { data: loan, isPending, error, refetch } = useLoan(id)
  const {
    authState: { user },
  } = useAuth()
  const [tab, setTab] = useState<LoanTab>("overview")
  // The action being confirmed in a dialog, if any.
  const [action, setAction] = useState<LoanAction | null>(null)

  // Voting happens on its tab; every other action is confirmed in a dialog.
  const onAction = (next: LoanAction) => (next === "vote" ? setTab("votes") : setAction(next))

  if (error) return <LoanError error={error} onRetry={() => refetch()} />
  if (isPending) return <DetailSkeleton />
  const tabs = visibleLoanTabs(loan, user?.role)
  // A tab that no longer applies (e.g. after a stage change) falls back to the overview.
  const shownTab = tabs.includes(tab) ? tab : "overview"

  return (
    <div className="space-y-5">
      {/* On wider screens the breadcrumb leads back to the list; phones show only its last crumb. */}
      <div className="sm:hidden">{BACK_LINK}</div>

      {/* The panel's top lines up with the summary card. */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-5">
          <LoanSummary
            loan={loan}
            actions={
              // On wide screens the actions live at the top of the side panel.
              <div className="mt-4 xl:hidden">
                <LoanActions loan={loan} onAction={onAction} />
              </div>
            }
            footer={<StageNote loan={loan} />}
          />

          <nav aria-label="Application sections" className="flex gap-6 overflow-x-auto border-b">
            {tabs.map((name) => (
              <button
                key={name}
                type="button"
                aria-current={name === shownTab ? "page" : undefined}
                onClick={() => setTab(name)}
                className={cn(
                  "relative shrink-0 pt-1 pb-3.5 text-sm font-medium transition-colors outline-none focus-visible:text-foreground",
                  name === shownTab ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {LOAN_TAB_LABELS[name]}
                {name === shownTab && (
                  <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </nav>

          {/* Tabs size themselves to this column, not the screen, since the side panel shares the row. */}
          <div className="@container min-w-0">
            {shownTab === "overview" && <OverviewTab loan={loan} onOpenTab={setTab} />}
            {shownTab === "parties" && <PartiesTab loan={loan} />}
            {shownTab === "verification" && <VerificationTab loan={loan} onAction={onAction} />}
            {shownTab === "assessment" && <AssessmentTab loan={loan} />}
            {shownTab === "offers" && <CounterOffersTab loan={loan} />}
            {shownTab === "votes" && <VotesTab loan={loan} />}
            {shownTab === "activity" && <ActivityTab id={loan.id} />}
          </div>

          {/* The side panel, comments included, is hidden on smaller screens, so the comments follow the tabs. */}
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card xl:hidden">
            <LoanComments loan={loan} />
          </div>
        </div>

        <LoanRail
          loan={loan}
          onAction={onAction}
          className="max-xl:hidden xl:sticky xl:top-[6.5rem] xl:max-h-[calc(100svh-9.5rem)]"
        />
      </div>

      <CancelLoanDialog
        loan={loan}
        open={action === "cancel"}
        onOpenChange={(open) => setAction(open ? "cancel" : null)}
      />
      <MoveLoanDialog
        loan={loan}
        move={action === "advance" || action === "return" ? action : null}
        onClose={() => setAction(null)}
      />
    </div>
  )
}

/** Why the application didn't load. One the user can't see and a missing one look the same. */
function LoanError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { status } = getApiErrorDetails(error)
  // The API answers 403 when an officer opens another officer's application, and 404 when it doesn't exist.
  const isNotFound = status === 403 || status === 404
  return (
    <div className="space-y-5">
      {BACK_LINK}
      <Card>
        {isNotFound ? (
          <EmptyState
            icon={<SearchX aria-hidden />}
            title="Application not found"
            description="It doesn't exist, or it isn't one you have access to."
          />
        ) : (
          <ErrorState error={error} onRetry={onRetry} title="Couldn't open this application" />
        )}
      </Card>
    </div>
  )
}

/** The page's shape while it loads, like the workflow application page's. */
function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-4 w-24" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-6 w-96" />
      </div>
      <Skeleton className="h-9 w-96" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
    </div>
  )
}
