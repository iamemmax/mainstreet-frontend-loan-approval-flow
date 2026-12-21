import { addDays, format } from "date-fns"
import { COLLATERAL_TYPE_LABELS, isCollateralType } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { nameOf } from "@/features/applications/components/loan-detail/format"
import { isSmeLoan } from "@/features/applications/components/loan-detail/tabs/verification/loan-checks"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import type { OfferLetter, OfferTemplate, OfferWatermark } from "../types/offer-letter"
import { DEFAULT_YEARS } from "./anniversary-mark"
import { INSTALMENT_DAYS } from "./letter-figures"
import { CLAUSES, CLOSING, CONDITIONS, FEES, HEADINGS, INTRO } from "./letter-wording"

/** A signatory not yet named or signed. */
const UNSIGNED = { name: "", title: "Authorised signatory", signature: "" }

/** Both letters start with the bank's anniversary mark, as its headed paper has; the overdraft's words are ready. */
const WATERMARKS: Record<OfferTemplate, OfferWatermark> = {
  term: { kind: "bank", text: "CONFIDENTIAL", image: "", years: DEFAULT_YEARS, strength: "medium" },
  overdraft: { kind: "bank", text: "PROVISIONAL", image: "", years: DEFAULT_YEARS, strength: "medium" },
}

/**
 * A saved letter on top of the one filled in from the application, so a letter saved before a part was added
 * (such as the signatures) still has every part.
 */
export function withDefaults(saved: OfferLetter | null, filledIn: OfferLetter): OfferLetter {
  if (!saved) return filledIn
  // Saved letters are JSON, so a part they don't have is simply missing and the filled-in one shows through.
  return { ...filledIn, ...saved }
}

/** "yyyy-MM-dd", as the date inputs take it. */
function isoDay(date: Date): string {
  return format(date, "yyyy-MM-dd")
}

/** "NAME (BVN)", or just the name without one. */
function withBvn(name: string, bvn: string): string {
  return bvn ? `${name} (${bvn})` : name
}

/** The address split at its commas, one part a line. */
function addressLines(address: string): string {
  return address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .join("\n")
}

/** One line for a guarantor deed: "Duly executed deeds of guarantee by A (BVN) and B (BVN)." */
function guaranteeLine(loan: LoanDetail): string | null {
  const names = loan.guarantors.map((guarantor) => withBvn(nameOf(guarantor), guarantor.bvn))
  if (names.length === 0) return null
  const joined = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
  return `Duly executed deeds of guarantee by ${joined}.`
}

/** A collateral as a security line, with its type and forced-sale value. */
function collateralLine(collateral: LoanDetail["collaterals"][number]): string {
  const type = isCollateralType(collateral.collateral_type)
    ? COLLATERAL_TYPE_LABELS[collateral.collateral_type]
    : collateral.collateral_type_label
  const value = Number(collateral.estimated_value)
  const valued = value > 0 ? `, valued at ${formatNaira(nairaToKobo(value), "full")}` : ""
  return `${collateral.name}: ${type.toLowerCase()}${valued}.`
}

/** The securities from the application: the guarantees, a 10% cash collateral, and each collateral pledged. */
function securitiesOf(loan: LoanDetail): string {
  const cashCollateral = formatNaira(nairaToKobo(Number(loan.amount) * 0.1), "full")
  const lines = [
    guaranteeLine(loan),
    `10% cash collateral (${cashCollateral}).`,
    ...loan.collaterals.map(collateralLine),
  ]
  return lines.filter((line): line is string => line !== null).join("\n")
}

/**
 * A letter in this design, filled in from the application: the borrower, the facility as approved, the standard
 * charges and wording, and the securities from its guarantors and collateral.
 */
export function offerLetterFrom(loan: LoanDetail, template: OfferTemplate, today: Date): OfferLetter {
  const applicant = loan.loan_applicant
  const personName = nameOf(applicant).toUpperCase()
  const isBusiness = isSmeLoan(loan) && applicant.account_name.trim() !== ""
  const isTerm = template === "term"
  const tenorDays = loan.tenor_months * INSTALMENT_DAYS
  return {
    date: isoDay(today),
    reference: loan.reference,
    borrowerName: isBusiness ? applicant.account_name.toUpperCase() : personName,
    borrowerBvn: isBusiness ? "" : applicant.bvn,
    contactLine: isBusiness ? withBvn(personName, applicant.bvn) : "",
    address: addressLines((isBusiness && applicant.business_address) || applicant.address),
    heading: HEADINGS[template],
    intro: INTRO,
    applicationDate: isoDay(new Date(loan.created_at)),
    loanProduct: loan.loan_product.name.toUpperCase(),
    facilityType: isTerm ? "TERM LOAN FACILITY" : "OVERDRAFT",
    purpose: loan.purpose.toUpperCase(),
    amount: String(Math.round(Number(loan.amount))),
    tenor: String(isTerm ? loan.tenor_months : tenorDays),
    tenorUnit: isTerm ? "months" : "days",
    interestRate: String(Number(loan.interest_rate)),
    interestBasis: isTerm ? "FLAT MONTHLY" : "FLAT MONTHLY ON UTILIZED BALANCE",
    sourceOfRepayment: "PROCEEDS FROM BUSINESS",
    repaymentPattern: isTerm ? "MONTHLY (SEE REPAYMENT SCHEDULE)" : "BASED ON UTILIZED BALANCE",
    amountPayableNote: "BASED ON UTILIZED BALANCE",
    firstDueDate: isoDay(addDays(today, INSTALMENT_DAYS)),
    instalments: [],
    expiryDate: isoDay(addDays(today, tenorDays)),
    fees: FEES[template].map((fee) => ({ ...fee })),
    securities: securitiesOf(loan),
    conditions: CONDITIONS,
    clauses: CLAUSES[template],
    closing: CLOSING,
    signatories: [UNSIGNED, UNSIGNED].map((signatory) => ({ ...signatory })),
    stamp: "",
    watermark: { ...WATERMARKS[template] },
  }
}
