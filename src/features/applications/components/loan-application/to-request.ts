import type {
  CollateralInput,
  LoanApplicationInput,
  LoanDetail,
  LoanDocumentInput,
  GuarantorInput,
} from "@/features/api/types/loans/loans.types"
import { isRealEstate, parseCoordinates } from "../../utils/coordinates"
import { toDescription } from "../../utils/document-types"
import type { CollateralValues, DocumentValues, GuarantorValues, LoanApplicationFormValues } from "./schema"

/** `{ id }` for a record already on the application, so an update changes it instead of adding another. */
function idOf(recordId: string | undefined): { id?: string } {
  return recordId ? { id: recordId } : {}
}

/**
 * Optional fields left out when blank: the API checks each one's pattern, so an empty value would be refused rather
 * than taken as none.
 */
function withoutBlanks<T extends Record<string, unknown>>(record: T, keys: (keyof T)[]): T {
  const copy = { ...record }
  for (const key of keys) {
    if (copy[key] === "") delete copy[key]
  }
  return copy
}

/** The guarantor's optional details, each left out when blank; the form requires the rest. */
const OPTIONAL_GUARANTOR_FIELDS: (keyof Omit<GuarantorValues, "record_id">)[] = ["middle_name", "id_number"]

/** A guarantor, trimmed, with blank details left out. The income stays naira digits, as the API takes decimals as strings. */
function toGuarantor({ record_id, ...guarantor }: GuarantorValues): GuarantorInput {
  const trimmed = { ...guarantor, email: guarantor.email.trim(), phone: guarantor.phone.trim() }
  return { ...idOf(record_id), ...withoutBlanks(trimmed, OPTIONAL_GUARANTOR_FIELDS) }
}

/**
 * A collateral: the guarantor's position only for guarantor-owned ones, and no empty minimum value. Real estate adds
 * its address and, when given, its location as latitude and longitude.
 */
function toCollateral({ record_id, address, location, ...item }: CollateralValues): CollateralInput {
  const base = {
    ...idOf(record_id),
    ...item,
    guarantor: item.owner === "GUARANTOR" ? item.guarantor : null,
    minimum_estimated_value: item.minimum_estimated_value || null,
  }
  if (!isRealEstate(item.collateral_type)) return base
  const point = parseCoordinates(location)
  return {
    ...base,
    address,
    latitude: point ? point.latitude.toFixed(6) : null,
    longitude: point ? point.longitude.toFixed(6) : null,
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
      // The API has no type field, so the type leads the description.
      description: toDescription(document.document_type, document.description),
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
  const applicant = withoutBlanks(values.loan_applicant, [
    "id_number",
    "drivers_license_number",
    "rc_number",
    "tin_number",
  ])
  const { loan } = values
  const statementIds = new Map(existing?.statements.map((statement) => [statement.file.key, statement.id]))
  return {
    loan: {
      loan_product_id: loan.loan_product_id,
      purpose: loan.purpose.trim(),
      amount: loan.amount,
      tenor_months: Number(loan.tenor_months),
    },
    loan_applicant: { ...applicant, years_in_operation: Number(applicant.years_in_operation) },
    guarantors: values.guarantors.map(toGuarantor),
    collaterals: values.collaterals.map(toCollateral),
    documents: toDocuments(values.documents),
    statements: values.statements.map((file) => ({ ...idOf(statementIds.get(file.key)), file })),
  }
}
