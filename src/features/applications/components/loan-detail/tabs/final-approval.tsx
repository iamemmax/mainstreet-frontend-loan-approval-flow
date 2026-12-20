import { BadgeCheck } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import { Row, Section } from "../../detail/ui"
import { nameOf, titleCase } from "../format"

/** Who gave the final approval, e.g. "MCC · Ada Obi". */
function approvedBy(loan: LoanDetail): string {
  const desk = loan.final_approval_stage ? LOAN_STAGE_LABELS[loan.final_approval_stage] : "Committee"
  return loan.final_approved_by ? `${desk} · ${titleCase(nameOf(loan.final_approved_by))}` : desk
}

/** What happens next, in a line: with the credit admin to disburse, or paid out. */
function nextLine(loan: LoanDetail): string {
  if (loan.status === "DISBURSED") return "The credit admin has disbursed it."
  return "It's with the credit admin to disburse, return or cancel."
}

/** The final approval: who gave it and when. Shown only once MCC or BCC has finally approved the application. */
export function FinalApproval({ loan }: { loan: LoanDetail }) {
  if (!loan.final_approval) return null
  return (
    <Section
      title="Final approval"
      description={nextLine(loan)}
      action={
        <ToneBadge tone="success" icon={<BadgeCheck aria-hidden />}>
          Approved
        </ToneBadge>
      }
      flush
    >
      <dl className="divide-y text-sm">
        <Row label="Approved by">{approvedBy(loan)}</Row>
        {loan.final_approved_at && <Row label="Approved">{formatDateTime(loan.final_approved_at)}</Row>}
      </dl>
    </Section>
  )
}
