import type { Metadata } from "next"
import { CounterOfferAnswerView } from "@/features/offer/components/counter-offer-answer"
import { linkedAnswer, linkedLoanId } from "@/features/offer/utils/linked-loan-id"

export const metadata: Metadata = { title: "Answer your counter offer" }

/**
 * The link behind the counter-offer email's Accept and Decline buttons: `?loan_id=<id>&status=accept` (or decline).
 * The PIN dialog opens straight away for the answer the button chose.
 */
export default async function CounterOfferPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = await searchParams
  return <CounterOfferAnswerView loanId={linkedLoanId(undefined, query)} answer={linkedAnswer(query)} />
}
