"use client"

import { differenceInYears } from "date-fns"
import { Banknote, ChevronRight, Eye, FileText, SearchX, ShieldCheck, UserRound, Users, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoan } from "@/features/api/loans/get-loan"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { getApiErrorDetails } from "@/lib/api/errors"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { Masked, naira, nameOf, ownerName } from "../loan-detail/format"
import { InfoGrid, SheetSection } from "../preview/sheet-ui"
import { LoanIdentityCheck } from "./loan-identity"
import { LoanStatusBadge } from "./loan-status-badge"
import { flatRepayment } from "./repayment"

/** Every file on the application: supporting documents, statements and collateral papers. */
function allFiles(loan: LoanDetail) {
  const files = [
    ...loan.documents.map((document) => ({ key: document.file.key, name: document.description })),
    ...loan.statements.map((statement) => ({ key: statement.file.key, name: "Statement of account" })),
  ]
  for (const collateral of loan.collaterals) {
    for (const file of collateral.documents) files.push({ key: file.key, name: collateral.name })
  }
  return files
}

/** Quick look at an application from the list: who, what, the files, and a way into the full page. */
export function LoanSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data: loan, isPending, error, refetch } = useLoan(id ?? "")
  return (
    <Sheet open={Boolean(id)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" showCloseButton={false} className="w-full gap-0 bg-background p-0 sm:max-w-[28rem]">
        {error && <SheetError error={error} onRetry={() => void refetch()} onClose={onClose} />}
        {!error && (isPending || !loan) && <SheetSkeleton />}
        {!error && loan && <SheetBody loan={loan} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

/** Why the application didn't open: one the user can't see reads as not found; anything else can be retried. */
function SheetError({ error, onRetry, onClose }: { error: unknown; onRetry: () => void; onClose: () => void }) {
  const { status } = getApiErrorDetails(error)
  const isNotFound = status === 403 || status === 404
  return (
    <div className="flex h-full flex-col">
      <div className="flex justify-end p-3">
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
          <X aria-hidden />
        </Button>
      </div>
      <SheetTitle className="sr-only">Couldn&apos;t open this application</SheetTitle>
      {isNotFound ? (
        <EmptyState
          icon={<SearchX aria-hidden />}
          title="Application not found"
          description="It doesn't exist, or it isn't one you have access to."
        />
      ) : (
        <ErrorState error={error} onRetry={onRetry} title="Couldn't open this application" />
      )}
    </div>
  )
}

/** The sheet's content once the application has loaded. */
function SheetBody({ loan, onClose }: { loan: LoanDetail; onClose: () => void }) {
  const router = useRouter()
  const name = nameOf(loan.loan_applicant)
  const applicant = loan.loan_applicant
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  const files = allFiles(loan)

  return (
    <>
      <header className="flex shrink-0 items-start gap-3 border-b bg-card px-5 py-4">
        <InitialsAvatar name={name} className="size-11 text-sm" />
        <div className="min-w-0 flex-1 space-y-1">
          <SheetTitle className="truncate text-base font-bold">{name}</SheetTitle>
          <SheetDescription className="truncate text-xs">
            <span className="font-mono">{loan.reference}</span> · {loan.branch.name} branch
          </SheetDescription>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            <LoanStatusBadge loan={loan} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 [scrollbar-width:thin]">
        <LoanIdentityCheck />

        <SheetSection
          icon={FileText}
          title="Documents"
          aside={files.length > 0 && <span className="text-xs text-muted-foreground">{files.length} uploaded</span>}
        >
          {files.length === 0 ? (
            <p className="text-sm text-muted-foreground">No documents uploaded.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {files.map((file) => (
                <li key={file.key} className="flex items-center gap-2">
                  <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="truncate">{file.name}</span>
                </li>
              ))}
            </ul>
          )}
        </SheetSection>

        <SheetSection icon={Banknote} title="The loan">
          <div className="mb-3 border-b pb-3">
            <MoneyText value={nairaToKobo(Number(loan.amount))} className="text-2xl font-bold tracking-tight" />
            <div className="mt-0.5 text-xs text-muted-foreground">
              {loan.loan_product.name} · {loan.purpose}
            </div>
          </div>
          <InfoGrid
            items={[
              { label: "Term", value: `${loan.tenor_months} months` },
              { label: "Monthly repayment", value: <MoneyText value={repayment.monthly} /> },
              { label: "Total interest", value: <MoneyText value={repayment.interest} /> },
              { label: "Total repayable", value: <MoneyText value={repayment.total} /> },
              { label: "Relationship officer", value: nameOf(loan.relationship_officer) },
              { label: "Agent", value: "Direct" },
              { label: "Applied", value: formatDate(loan.created_at, "MMM d, yyyy h:mm a"), span: true },
            ]}
          />
        </SheetSection>

        <SheetSection icon={UserRound} title="Borrower">
          <InfoGrid
            items={[
              { label: "Phone", value: applicant.phone },
              { label: "Email", value: applicant.email },
              { label: "Age", value: `${differenceInYears(new Date(), new Date(applicant.date_of_birth))} years` },
              { label: "Type of work", value: applicant.type_of_work.name },
              { label: "BVN", value: <Masked value={applicant.bvn} /> },
              { label: "State", value: applicant.state },
              { label: "Address", value: applicant.address, span: true },
            ]}
          />
        </SheetSection>

        <SheetSection icon={ShieldCheck} title="Collateral">
          <ul className="space-y-2.5">
            {loan.collaterals.map((collateral) => (
              <li key={collateral.id} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{collateral.name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {collateral.collateral_type_label} · {ownerName(collateral, loan.guarantors)}
                  </div>
                </div>
                <span className="shrink-0 font-semibold">{naira(collateral.estimated_value)}</span>
              </li>
            ))}
          </ul>
        </SheetSection>

        <SheetSection icon={Users} title={`Guarantors (${loan.guarantors.length})`}>
          <ul className="space-y-2.5">
            {loan.guarantors.map((guarantor) => (
              <li key={guarantor.id} className="flex items-center gap-3">
                <InitialsAvatar name={nameOf(guarantor)} className="size-8 text-[11px]" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{nameOf(guarantor)}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {guarantor.relationship_to_applicant} · {guarantor.occupation} · {guarantor.phone}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </SheetSection>
      </div>

      <footer className="shrink-0 border-t bg-card p-4">
        <Button className="group h-11 w-full" onClick={() => router.push(`/applications/${loan.id}`)}>
          <Eye aria-hidden /> View application
          <ChevronRight className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Button>
      </footer>
    </>
  )
}

/** The sheet's shape while the application loads. */
function SheetSkeleton() {
  return (
    <div className="space-y-4 p-6" aria-busy="true">
      <SheetTitle className="sr-only">Loading application</SheetTitle>
      <div className="flex gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-14 w-full rounded-2xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  )
}
