import type {
  CollateralInput,
  LoanApplicationInput,
  LoanDetail,
  LoanDocumentInput,
  RelatedPersonInput,
} from "@/features/api/types/loans/loans.types"
import type { CollateralValues, DocumentValues, LoanApplicationFormValues, RelatedPersonValues } from "./schema"

/** `{ id }` for a record already on the application, so an update changes it instead of adding another. */
function idOf(recordId: string | undefined): { id?: string } {
  return recordId ? { id: recordId } : {}
}

/**
 * Optional identity numbers left out when blank: the API checks each one's pattern, so an empty value would be
 * refused rather than taken as none.
 */
function withoutBlankNumbers<T extends Record<string, unknown>>(record: T, keys: (keyof T)[]): T {
  const copy = { ...record }
  for (const key of keys) {
    if (copy[key] === "") delete copy[key]
  }
  return copy
}

/** A guarantor or the next of kin, trimmed. The income stays naira digits, as the API takes decimals as strings. */
function toPerson({ record_id, ...person }: RelatedPersonValues): RelatedPersonInput {
  return {
    ...idOf(record_id),
    ...withoutBlankNumbers(person, ["id_number"]),
    email: person.email.trim(),
    phone: person.phone.trim(),
  }
}

/** A collateral: the guarantor's position only for guarantor-owned ones, and no empty minimum value. */
function toCollateral({ record_id, ...item }: CollateralValues): CollateralInput {
  return {
    ...idOf(record_id),
    ...item,
    guarantor: item.owner === "GUARANTOR" ? item.guarantor : null,
    minimum_estimated_value: item.minimum_estimated_value || null,
  }
}

/** Documents with a file. The schema stops the form from submitting one without. */
function toDocuments(documents: DocumentValues[]): LoanDocumentInput[] {
  const result: LoanDocumentInput[] = []
  for (const document of documents) {
    if (!document.file) continue
    result.push({
      ...idOf(document.record_id),
      owner: document.owner,
      guarantor: document.owner === "GUARANTOR" ? document.guarantor : null,
      description: document.description,
      file: document.file,
    })
  }
  return result
}

/**
 * The form as the body of POST /loans/, or of PUT /loans/{id}/ when `existing` is the application being edited. A
 * new application leaves the branch out, so it's the relationship officer's own; an edit keeps the booked branch.
 * Statements are matched to the ones on record by their stored file.
 */
export function toLoanRequest(values: LoanApplicationFormValues, existing?: LoanDetail): LoanApplicationInput {
  const applicant = withoutBlankNumbers(values.loan_applicant, [
    "id_number",
    "drivers_license_number",
    "rc_number",
    "tin_number",
  ])
  const { loan } = values
  const statementIds = new Map(existing?.statements.map((statement) => [statement.file.key, statement.id]))
  return {
    loan: {
      ...(existing && { branch_id: existing.branch.id }),
      loan_product_id: loan.loan_product_id,
      purpose: loan.purpose.trim(),
      amount: loan.amount,
      tenor_months: Number(loan.tenor_months),
    },
    loan_applicant: { ...applicant, years_in_operation: Number(applicant.years_in_operation) },
    next_of_kin: toPerson(values.next_of_kin),
    guarantors: values.guarantors.map(toPerson),
    collaterals: values.collaterals.map(toCollateral),
    documents: toDocuments(values.documents),
    statements: values.statements.map((file) => ({ ...idOf(statementIds.get(file.key)), file })),
  }
}
