import type { Metadata } from "next"
import { CounterOfferAnswerView } from "@/features/offer/components/counter-offer-answer"

export const metadata: Metadata = { title: "Answer your counter offer" }

/** The link in the counter-offer email. It may carry the loan id as `?loan_id=`, `?loan=` or `?id=`. */
export default async function CounterOfferPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const linked = params.loan_id ?? params.loan ?? params.id
  return <CounterOfferAnswerView loanId={typeof linked === "string" ? linked : ""} />
}
