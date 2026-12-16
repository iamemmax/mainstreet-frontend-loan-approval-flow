import {
  Ban,
  Banknote,
  Building2,
  ClipboardCheck,
  FileText,
  Hourglass,
  Landmark,
  ShieldCheck,
  UsersRound,
} from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import type { LoanListItem, LoanStage } from "@/features/api/types/loans/loans.types"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

/** The tone and icon each stage is shown with, wherever stages appear. */
export const STAGE_STYLE: Record<LoanStage, { tone: Tone; icon: typeof Ban }> = {
  RELATIONSHIP_OFFICER: { tone: "neutral", icon: FileText },
  BRANCH_MANAGER: { tone: "info", icon: ShieldCheck },
  TEAM_LEAD: { tone: "info", icon: ShieldCheck },
  BRANCH_SUPERVISOR: { tone: "warning", icon: Building2 },
  HEAD_RETAIL: { tone: "warning", icon: Building2 },
  HEAD_SME: { tone: "warning", icon: Building2 },
  CREDIT_ANALYST: { tone: "accent", icon: ClipboardCheck },
  MCC: { tone: "success", icon: UsersRound },
  BCC: { tone: "success", icon: Landmark },
  PENDING_APPROVAL: { tone: "warning", icon: Hourglass },
  DISBURSEMENT: { tone: "info", icon: Banknote },
}

/** Where a loan application from the API stands: its stage, or Cancelled or Disbursed once it's closed. */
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
  if (loan.status === "DISBURSED") {
    return (
      <ToneBadge tone="success" className={className} icon={<Banknote aria-hidden />}>
        {loan.status_label}
      </ToneBadge>
    )
  }
  const { tone, icon: Icon } = STAGE_STYLE[loan.stage]
  return (
    <ToneBadge tone={tone} className={className} icon={<Icon aria-hidden />}>
      {LOAN_STAGE_LABELS[loan.stage]}
    </ToneBadge>
  )
}
