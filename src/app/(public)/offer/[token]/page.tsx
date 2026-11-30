import type { Metadata } from "next"
import { CounterOfferAnswerView } from "@/features/offer/components/counter-offer-answer"
import { linkedAnswer, linkedLoanId } from "@/features/offer/utils/linked-loan-id"

export const metadata: Metadata = { title: "Your loan offer" }

/**
 * The customer's offer link, `/offer/<loan id>`. Offers are answered through the API's counter offers, so this opens
 * the same page as `/counter-offer`, with the loan id from the link.
 */
export default async function OfferPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { token } = await params
  const query = await searchParams
  return <CounterOfferAnswerView loanId={linkedLoanId(token, query)} answer={linkedAnswer(query)} />
}
