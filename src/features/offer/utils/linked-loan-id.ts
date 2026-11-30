/** A loan id as the API issues them: a UUID. */
const LOAN_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type SearchParams = Record<string, string | string[] | undefined>

/** The first plain string value, for a search param that may repeat. */
function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

/**
 * The loan id a counter-offer link carries, wherever the email put it: in the path (`/counter-offer/<id>`,
 * `/offer/<id>`) or as `?loan_id=` (also `?load_id=`, a misspelling emails have used, `?loan=` and `?id=`). Empty
 * when there's none, or it isn't a loan id, so the applicant types the one from the email instead.
 */
export function linkedLoanId(pathValue: string | undefined, params: SearchParams): string {
  const candidates = [
    pathValue,
    firstValue(params.loan_id),
    firstValue(params.load_id),
    firstValue(params.loan),
    firstValue(params.id),
  ]
  for (const candidate of candidates) {
    const value = candidate?.trim()
    if (value && LOAN_ID.test(value)) return value
  }
  return ""
}

/** The answer the applicant chose in the email. */
export type LinkedAnswer = "accept" | "decline"

/** Each word an email button may use for the answer, as the API's `status`. */
const ANSWER_WORDS: Record<string, LinkedAnswer> = {
  accept: "accept",
  accepted: "accept",
  decline: "decline",
  declined: "decline",
  reject: "decline",
  rejected: "decline",
}

/**
 * The button the applicant pressed in the email (Accept or Decline), from `?status=`, `?action=` or `?answer=`.
 * Null when the link doesn't say, so the page offers both.
 */
export function linkedAnswer(params: SearchParams): LinkedAnswer | null {
  const word = firstValue(params.status) ?? firstValue(params.action) ?? firstValue(params.answer)
  return ANSWER_WORDS[word?.trim().toLowerCase() ?? ""] ?? null
}
