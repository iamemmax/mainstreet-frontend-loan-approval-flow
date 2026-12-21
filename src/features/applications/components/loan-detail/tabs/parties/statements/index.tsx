"use client"

import { FileUp, Landmark, Loader2 } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanStatements } from "@/features/api/loans/loan-statements"
import { useRemoveLoanStatements } from "@/features/api/loans/remove-loan-statements"
import type { LoanStatements } from "@/features/api/types/loans/loan-statements.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useLoanAccess } from "../../../../../hooks/use-loan-access"
import { Section } from "../../../../detail/ui"
import { PickFileButton } from "./pick-file-button"
import { StatementRow, type StatementActions } from "./statement-row"
import { useStatementUpload, type StatementUpload } from "./use-statement-upload"

/** Statements the bank takes: the PDF the bank issued. */
const ACCEPT = ".pdf,application/pdf"

/** "2 of 5 statements · reading 1". */
function countLine(data: LoanStatements): string {
  const reading = data.statements.filter((item) => item.status === "PENDING" || item.status === "PROCESSING").length
  const count = `${data.active_statements} of ${data.max_statements} statements`
  return reading > 0 ? `${count} · reading ${reading}` : count
}

/** The file on its way, and how far it got. */
function UploadLine({ upload }: { upload: StatementUpload }) {
  return (
    <li className="flex items-center gap-4 px-6 py-3.5">
      <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="truncate text-sm">
          {upload.replacesId ? "Replacing with " : "Adding "}
          {upload.fileName}
        </div>
        {upload.progress !== null && <Progress value={upload.progress} className="h-1.5" />}
      </div>
    </li>
  )
}

/**
 * The application's statements of account, with how reading each one went. The relationship officer holding the
 * application can add, replace and remove them while it's with them; the bank turnover is rebuilt from them.
 */
export function StatementsCard({ loan }: { loan: LoanDetail }) {
  const { data, error, isPending, refetch } = useLoanStatements(loan.id)
  const { canEdit } = useLoanAccess(loan)
  const remove = useRemoveLoanStatements()
  const activeCount = data?.active_statements ?? 0
  const maxCount = data?.max_statements ?? 5
  const { upload, start } = useStatementUpload({ loanId: loan.id, activeCount, maxCount })
  const isBusy = upload !== null || remove.isPending
  const isFull = activeCount >= maxCount

  const actionsFor = (statementId: string): StatementActions | null => {
    if (!canEdit) return null
    return {
      accept: ACCEPT,
      isBusy,
      onReplace: (file) => void start(file, statementId),
      onRemove: async () => {
        await remove.mutateAsync({ id: loan.id, statementIds: [statementId] })
      },
      cannotRemoveReason: activeCount <= 1 ? "An application needs at least one statement. Replace it instead." : null,
    }
  }

  const addButton = canEdit && (
    <PickFileButton
      accept={ACCEPT}
      onFile={(file) => void start(file)}
      disabled={isBusy || isFull || !data}
      title={isFull ? `An application can have at most ${maxCount} statements` : undefined}
    >
      <FileUp aria-hidden /> Add statement
    </PickFileButton>
  )

  if (error) {
    return (
      <Section title="Statements of account">
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the statements" />
      </Section>
    )
  }
  if (isPending) return <Skeleton className="h-40 w-full rounded-2xl" />

  const isEmpty = data.statements.length === 0 && upload === null
  return (
    <Section
      title="Statements of account"
      description={countLine(data)}
      action={addButton}
      flush={!isEmpty}
      className="overflow-hidden"
    >
      {isEmpty ? (
        <EmptyState
          icon={<Landmark aria-hidden />}
          title="No statements"
          description={
            canEdit
              ? "Add the applicant's bank statements. They're read automatically to build the bank turnover."
              : "The relationship officer adds the applicant's bank statements."
          }
        />
      ) : (
        <ul className="divide-y">
          {data.statements.map((statement) => (
            <StatementRow key={statement.id} statement={statement} actions={actionsFor(statement.id)} />
          ))}
          {upload && <UploadLine upload={upload} />}
        </ul>
      )}
    </Section>
  )
}
