import type { Metadata } from "next"
import { CounterOfferAnswerView } from "@/features/offer/components/counter-offer-answer"
import { linkedAnswer, linkedLoanId } from "@/features/offer/utils/linked-loan-id"

export const metadata: Metadata = { title: "Answer your counter offer" }

/** The counter-offer link with the loan id in the path: `/counter-offer/<loan id>`. */
export default async function CounterOfferForLoanPage({
  params,
  searchParams,
}: {
  params: Promise<{ loanId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { loanId } = await params
  const query = await searchParams
  return <CounterOfferAnswerView loanId={linkedLoanId(loanId, query)} answer={linkedAnswer(query)} />
}
