import type { AccountVerification } from "@/features/api/types/account-verification/account-verification.types"
import type { FileOut, StoredFile } from "@/features/api/types/uploads/uploads.types"
import { isCollateralType } from "@/features/api/schemas/loans/loans.schema"
import type { Guarantor, LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatCoordinates } from "../../utils/coordinates"
import { fromDescription } from "../../utils/document-types"
import type { CollateralValues, DocumentValues, GuarantorValues, LoanApplicationFormValues } from "./schema"

/** A file as the form keeps it: without the signed link, which expires and is never sent back. */
function toStoredFile({ key, file_name, content_type, size }: FileOut): StoredFile {
  return { key, file_name, content_type, size }
}

/** "1500000.00" → "1500000": the form keeps whole naira as typed digits. */
function wholeNaira(amount: string): string {
  return String(Math.round(Number(amount)))
}

/** A guarantor as the form holds them. */
function toGuarantorValues(person: Guarantor): GuarantorValues {
  return {
    record_id: person.id,
    first_name: person.first_name,
    middle_name: person.middle_name,
    last_name: person.last_name,
    email: person.email,
    phone: person.phone,
    date_of_birth: person.date_of_birth,
    address: person.address,
    id_number: person.id_number,
    bvn: person.bvn,
    nin: person.nin,
    occupation: person.occupation,
    monthly_income: person.monthly_income ? wholeNaira(person.monthly_income) : "",
    relationship_to_applicant: person.relationship_to_applicant,
  }
}

/** The collateral as the form holds it. */
function toCollateralValues(loan: LoanDetail): CollateralValues[] {
  return loan.collaterals.map((collateral) => ({
    record_id: collateral.id,
    owner: collateral.owner,
    guarantor: collateral.guarantor,
    // A type the form doesn't offer is left blank, so the officer picks one of the current types.
    collateral_type: isCollateralType(collateral.collateral_type)
      ? collateral.collateral_type
      : ("" as CollateralValues["collateral_type"]),
    name: collateral.name,
    description: collateral.description,
    estimated_value: wholeNaira(collateral.estimated_value),
    minimum_estimated_value: collateral.minimum_estimated_value ? wholeNaira(collateral.minimum_estimated_value) : "",
    address: collateral.address ?? "",
    location: locationText(collateral.latitude, collateral.longitude),
    documents: collateral.documents.map(toStoredFile),
  }))
}

/** The pinned location as the form shows it, "6.5244, 3.3792", or empty when there's none. */
function locationText(latitude: number | null | undefined, longitude: number | null | undefined): string {
  if (typeof latitude !== "number" || typeof longitude !== "number") return ""
  return formatCoordinates({ latitude, longitude })
}

/** The supporting documents as the form holds them. */
function toDocumentValues(loan: LoanDetail): DocumentValues[] {
  return loan.documents.map((document) => {
    const { type, note } = fromDescription(document.description)
    return {
      record_id: document.id,
      owner: document.owner,
      guarantor: document.guarantor,
      document_type: type,
      description: note,
      file: toStoredFile(document.file),
    }
  })
}

/**
 * A booked application as the form's starting values, for editing it. The segment comes from the product's category,
 * which the application itself doesn't carry.
 */
export function formValuesFromLoan(loan: LoanDetail, segment: LoanApplicationFormValues["segment"]) {
  const applicant = loan.loan_applicant
  const values: LoanApplicationFormValues = {
    segment,
    loan: {
      loan_product_id: loan.loan_product.id,
      amount: wholeNaira(loan.amount),
      tenor_months: String(loan.tenor_months),
      purpose: loan.purpose,
    },
    loan_applicant: {
      first_name: applicant.first_name,
      middle_name: applicant.middle_name,
      last_name: applicant.last_name,
      email: applicant.email,
      phone: applicant.phone,
      date_of_birth: applicant.date_of_birth,
      address: applicant.address,
      id_number: applicant.id_number,
      account_number: applicant.account_number,
      account_name: applicant.account_name,
      bvn: applicant.bvn,
      nin: applicant.nin,
      drivers_license_number: applicant.drivers_license_number,
      sector_id: applicant.sector.id,
      type_of_work_id: applicant.type_of_work.id,
      rc_number: applicant.rc_number,
      tin_number: applicant.tin_number,
      years_in_operation: String(applicant.years_in_operation),
      state: applicant.state,
      registered_address: applicant.registered_address,
      business_address: applicant.business_address,
    },
    guarantors: [...loan.guarantors].sort((a, b) => a.position - b.position).map(toGuarantorValues),
    collaterals: toCollateralValues(loan),
    documents: toDocumentValues(loan),
    statements: loan.statements.map((statement) => toStoredFile(statement.file)),
  }
  return values
}

/**
 * The booked applicant as an already-verified account, so the applicant step opens unlocked. Changing the account
 * number locks it again until the new one is verified.
 */
export function verifiedFromLoan(loan: LoanDetail): AccountVerification {
  const { sector, type_of_work: typeOfWork, ...applicant } = loan.loan_applicant
  return { ...applicant, sector_id: sector.id, type_of_work_id: typeOfWork.id }
}
