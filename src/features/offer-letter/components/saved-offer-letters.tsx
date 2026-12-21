"use client"

import { ExternalLink, FileText } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useOfferTemplates } from "@/features/api/loans/list-offer-templates"
import type { LoanOfferTemplate } from "@/features/api/types/loans/offer-templates.types"
import { formatDateTime } from "@/lib/format/date"

/** "Saved by Yusuf Garba · 27 Nov 2026, 09:00". */
function savedLine(template: LoanOfferTemplate): string {
  const by = template.created_by ? `${template.created_by.first_name} ${template.created_by.last_name}`.trim() : ""
  const when = formatDateTime(template.created_at)
  return by ? `Saved by ${by} · ${when}` : `Saved ${when}`
}

/** One saved letter, with a link to open it while the server's link lasts. */
function SavedLetterRow({ template }: { template: LoanOfferTemplate }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary">
        <FileText className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold [overflow-wrap:anywhere]">
          {template.description || template.file.file_name}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          {template.file.file_name} · {savedLine(template)}
        </div>
      </div>
      {template.file.url && (
        <Button asChild variant="ghost" size="sm" className="text-primary">
          <a href={template.file.url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden /> Open
          </a>
        </Button>
      )}
    </li>
  )
}

/** The offer letters already kept on the application, newest first. */
export function SavedOfferLetters({ loanId }: { loanId: string }) {
  const { data, isPending, error, refetch } = useOfferTemplates(loanId)
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold">Saved to the application</h3>
      {isPending ? (
        <Skeleton className="h-16 w-full rounded-xl" />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the saved letters." size="sm" />
      ) : data.length === 0 ? (
        <EmptyState
          size="sm"
          title="No letter saved yet"
          description="Save the letter to the application once it's ready, so the team can open the offer that was made."
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {[...data].reverse().map((template) => (
            <SavedLetterRow key={template.id} template={template} />
          ))}
        </ul>
      )}
    </section>
  )
}
