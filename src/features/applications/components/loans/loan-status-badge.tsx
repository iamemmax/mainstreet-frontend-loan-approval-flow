import { Ban, BadgeCheck, Banknote, ClipboardCheck, FileSignature, FileText, ShieldCheck } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import type { LoanListItem, LoanStage } from "@/features/api/types/loans/loans.types"

/** The tone and icon each stage is shown with, wherever stages appear. */
export const STAGE_STYLE: Record<LoanStage, { tone: Tone; icon: typeof Ban }> = {
  APPLICATION: { tone: "neutral", icon: FileText },
  VERIFICATION: { tone: "info", icon: ShieldCheck },
  ASSESSMENT: { tone: "accent", icon: ClipboardCheck },
  OFFER: { tone: "warning", icon: FileSignature },
  APPROVAL: { tone: "success", icon: BadgeCheck },
  DISBURSEMENT: { tone: "success", icon: Banknote },
}

/** Where a loan application from the API stands: its stage, or Cancelled once it's cancelled. */
export function LoanStatusBadge({
  loan,
  className,
}: {
  loan: Pick<LoanListItem, "stage" | "stage_label" | "status" | "status_label">
  className?: string
}) {
  if (loan.status === "CANCELLED") {
    return (
      <ToneBadge tone="danger" className={className} icon={<Ban aria-hidden />}>
        {loan.status_label}
      </ToneBadge>
    )
  }
  const { tone, icon: Icon } = STAGE_STYLE[loan.stage]
  return (
    <ToneBadge tone={tone} className={className} icon={<Icon aria-hidden />}>
      {loan.stage_label}
    </ToneBadge>
  )
}
