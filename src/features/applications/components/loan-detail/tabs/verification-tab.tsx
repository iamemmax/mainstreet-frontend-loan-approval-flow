"use client"

import { Send } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { useLoanRoute } from "../../../hooks/use-loan-route"
import { useLoanVerification } from "../../../hooks/use-loan-verification"
import { SEND_TO_LABEL } from "../../../utils/loan-access"
import type { LoanAction } from "../loan-rail"
import { ApplicantChecks } from "./verification/applicant-checks"
import { CheckSummary } from "./verification/check-summary"
import { OPTIONAL_LOAN_CHECKS, pendingNote } from "./verification/loan-checks"
import { PeopleChecks } from "./verification/people-checks"
import { RunChecksButton } from "./verification/run-checks-button"
import { RunOneButton, useRunOneCheck } from "./verification/run-one-check"
import { singleCheckFor } from "./verification/single-check"

/**
 * The application's verification checks: a summary with the identity checker's next step (the branch manager for
 * retail, the team lead for SME: run the checks, then send it on), every check on the applicant by group, then the
 * guarantors', all in one style.
 */
export function VerificationTab({ loan, onAction }: { loan: LoanDetail; onAction: (action: LoanAction) => void }) {
  const { canRunChecks, canAdvance } = useLoanAccess(loan)
  const { next } = useLoanRoute(loan)
  const runOne = useRunOneCheck(loan)
  const { required, results, tally, runnable, identityToRun, identityResults, othersFailed, isComplete } =
    useLoanVerification(loan)
  let action: ReactNode = null
  if (canRunChecks && runnable > 0) {
    action = <RunChecksButton loan={loan} identityChecks={identityToRun} />
  } else if (canRunChecks && canAdvance && isComplete) {
    action = (
      <Button className="shrink-0" onClick={() => onAction("advance")}>
        <Send aria-hidden /> {next ? SEND_TO_LABEL[next] : "Send on"}
      </Button>
    )
  }
  const lastRun = [...results.values()]
    .map((result) => result.at)
    .sort()
    .at(-1)
  return (
    <div className="space-y-5">
      <CheckSummary
        tally={tally}
        hasStarted={loan.stage !== "RELATIONSHIP_OFFICER"}
        lastRun={lastRun}
        action={action}
        otherFailures={othersFailed}
      />
      <ApplicantChecks
        loan={loan}
        required={required}
        optional={OPTIONAL_LOAN_CHECKS}
        results={results}
        noteFor={(kind) => pendingNote(kind, loan)}
        actionFor={(kind) => {
          const check = canRunChecks ? singleCheckFor(kind, loan, results) : null
          if (!check) return null
          return <RunOneButton hasFailed={results.get(kind)?.status === "failed"} onRun={() => runOne(check)} />
        }}
      />
      <PeopleChecks loan={loan} session={identityResults} onRun={canRunChecks ? runOne : undefined} />
    </div>
  )
}
