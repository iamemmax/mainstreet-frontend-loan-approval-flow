import { CircleCheck, CircleX, MailCheck } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { ApplicantResponse as ApplicantAnswer, LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import { Row, Section } from "../../detail/ui"
import { nameOf, titleCase } from "../format"

/** How each answer is shown once the offer is out: waiting, accepted or declined. */
const ANSWER_STYLE: Record<ApplicantAnswer, { tone: Tone; icon: typeof MailCheck; label: string }> = {
  PENDING: { tone: "neutral", icon: MailCheck, label: "Not sent" },
  SENT: { tone: "warning", icon: MailCheck, label: "Awaiting answer" },
  APPROVED: { tone: "success", icon: CircleCheck, label: "Accepted" },
  DECLINED: { tone: "danger", icon: CircleX, label: "Declined" },
}

/** What the answer means for the application, in a line. */
function answerLine(answer: ApplicantAnswer): string {
  if (answer === "APPROVED") return "The applicant accepted the loan offer. It's with disbursement."
  if (answer === "DECLINED") return "The applicant declined the loan offer. The approver can return or cancel it."
  return "The applicant has been emailed the loan offer and a PIN to accept or decline it."
}

/** Who gave the final approval, e.g. "MCC · Ada Obi". */
function approvedBy(loan: LoanDetail): string {
  const desk = loan.final_approval_stage ? LOAN_STAGE_LABELS[loan.final_approval_stage] : "Committee"
  return loan.final_approved_by ? `${desk} · ${titleCase(nameOf(loan.final_approved_by))}` : desk
}

/**
 * The applicant's answer to the loan offer. Shown only once MCC or BCC has given the final approval and the offer has
 * been sent; before that there's nothing for the applicant to answer.
 */
export function ApplicantResponse({ loan }: { loan: LoanDetail }) {
  if (!loan.offer_sent_at && loan.applicant_response === "PENDING") return null
  const style = ANSWER_STYLE[loan.applicant_response]
  const Icon = style.icon
  return (
    <Section
      title="Applicant response"
      description={answerLine(loan.applicant_response)}
      action={
        <ToneBadge tone={style.tone} icon={<Icon aria-hidden />}>
          {style.label}
        </ToneBadge>
      }
      flush
    >
      <dl className="divide-y text-sm">
        <Row label="Final approval">{approvedBy(loan)}</Row>
        {loan.offer_sent_at && <Row label="Offer sent">{formatDateTime(loan.offer_sent_at)}</Row>}
        {loan.applicant_responded_at && <Row label="Answered">{formatDateTime(loan.applicant_responded_at)}</Row>}
      </dl>
    </Section>
  )
}
