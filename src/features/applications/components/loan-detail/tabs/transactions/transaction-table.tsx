import type { ReactNode } from "react"
import type { StatementTransaction } from "@/features/api/types/loans/loan-statements.types"
import { formatDate } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"

/** Naira from the statement as "₦12,500.00". */
function naira(value: string): string {
  return formatNaira(nairaToKobo(Number(value)), "full")
}

/** Money in as "+₦250,000.00" (green), money out as "−₦1,500,000.00". */
function SignedAmount({ transaction }: { transaction: StatementTransaction }) {
  if (transaction.credit !== null && Number(transaction.credit) > 0) {
    return <span className="font-medium text-success">+{naira(transaction.credit)}</span>
  }
  if (transaction.debit !== null && Number(transaction.debit) > 0) return <span>−{naira(transaction.debit)}</span>
  return null
}

const HEADINGS = [
  { label: "Date", className: "w-28" },
  { label: "Description", className: "" },
  { label: "Amount", className: "w-40 text-right" },
  { label: "Balance", className: "w-40 text-right" },
  { label: "Turnover", className: "w-36" },
]

/**
 * A statement's transactions as printed, each with whether it counts towards the bank turnover. `turnoverCell` draws
 * that last column, so the analyst's version can let them change it.
 */
export function TransactionTable({
  transactions,
  turnoverCell,
}: {
  transactions: StatementTransaction[]
  turnoverCell: (transaction: StatementTransaction) => ReactNode
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            {HEADINGS.map((heading) => (
              <th
                key={heading.label}
                scope="col"
                className={cn("px-3 py-2.5 font-medium first:pl-6 last:pr-6", heading.className)}
              >
                {heading.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {transactions.map((transaction) => (
            <tr key={transaction.id} className="align-top">
              <td className="py-3 pr-3 pl-6 whitespace-nowrap tabular-nums">{formatDate(transaction.date)}</td>
              <td className="px-3 py-3">
                <span className="line-clamp-2 break-words" title={transaction.description}>
                  {transaction.description || "—"}
                </span>
              </td>
              <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums">
                <SignedAmount transaction={transaction} />
              </td>
              <td className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                {transaction.balance === null ? "" : naira(transaction.balance)}
              </td>
              <td className="py-2.5 pr-6 pl-3">{turnoverCell(transaction)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
