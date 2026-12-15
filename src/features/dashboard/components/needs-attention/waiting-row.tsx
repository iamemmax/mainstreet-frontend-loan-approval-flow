import Link from "next/link"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { ToneBadge } from "@/components/shared/status-badge"
import type { MyLoan } from "@/features/api/types/dashboard/dashboard.types"
import { amountKobo } from "../../utils/totals"
import { daysWaiting, waitingText, waitingTone } from "./waiting-age"

/** One waiting application: who and which, how much, and how long it has sat at the stage, coloured once it's slow. */
export function WaitingRow({ loan, now }: { loan: MyLoan; now: Date }) {
  const days = daysWaiting(loan.updated_at, now)
  return (
    <li>
      <Link
        href={`/applications/${loan.id}`}
        className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/50"
      >
        <InitialsAvatar name={loan.applicant_name} className="size-8 text-[10px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{loan.applicant_name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            <span className="font-mono">{loan.reference}</span> · {loan.loan_product.name}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <MoneyText value={amountKobo(loan.amount)} className="text-sm font-semibold" />
          <ToneBadge tone={waitingTone(days)} dot className="h-5 px-2 text-[11px]" title="Since it last moved">
            {waitingText(days)}
          </ToneBadge>
        </span>
      </Link>
    </li>
  )
}
