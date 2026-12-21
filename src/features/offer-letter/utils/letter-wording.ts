import type { OfferFee, OfferTemplate } from "../types/offer-letter"

/**
 * The bank's standard wording for each offer letter, from its own letters. The credit admin can change any of it
 * on a letter; these are only where each starts.
 */

export const HEADINGS: Record<OfferTemplate, string> = {
  term: "OFFER LETTER FOR CREDIT FACILITY OF {{amount}}",
  overdraft: "PROVISIONAL OFFER LETTER FOR AN OVERDRAFT FACILITY OF {{amount}}",
}

export const INTRO =
  "We refer to your application letter dated {{applicationDate}} for a credit facility of {{amount}} to be structured as {{facility}}. We are pleased to convey to you the Management's approval to grant you the FACILITY under the following terms and conditions:"

export const FEES: Record<OfferTemplate, OfferFee[]> = {
  term: [
    { label: "Administrative fee", kind: "percent", value: "1" },
    { label: "Processing fee", kind: "percent", value: "1" },
    { label: "Risk premium", kind: "percent", value: "1" },
    { label: "Application fee", kind: "amount", value: "1000" },
    { label: "Handling charge", kind: "percent", value: "0.1" },
    { label: "Credit search fee", kind: "amount", value: "1000" },
    { label: "Collateral registry", kind: "amount", value: "2000" },
    { label: "Default rate", kind: "text", value: "1% flat per month on unpaid instalment(s)" },
    { label: "Penalty rate", kind: "text", value: "7% on expiration of the loan monthly" },
    { label: "Pre-liquidation fee", kind: "text", value: "1% on outstanding principal" },
  ],
  overdraft: [
    { label: "Administrative fee", kind: "percent", value: "2" },
    { label: "Risk premium", kind: "percent", value: "1.5" },
    { label: "Application fee", kind: "amount", value: "2000" },
    { label: "Handling charge", kind: "percent", value: "0.1" },
    { label: "Credit search fee", kind: "amount", value: "1000" },
    { label: "Collateral registry", kind: "amount", value: "2000" },
    { label: "Default rate", kind: "text", value: "1% flat per month on unpaid instalment(s)" },
    { label: "Penalty rate", kind: "text", value: "6% on expiration of the loan monthly" },
  ],
}

export const CONDITIONS = [
  "Submission of duly signed offer letter.",
  "Submission of loan request form.",
  "Duly executed deed of guarantors.",
  "Payment of all upfront charges.",
].join("\n")

/** The default and penalty paragraph, with each letter's penalty rate. */
function defaultClause(penaltyPercent: number): string {
  return `In the event of failure by the borrower to pay any due instalment on the facility, interest shall be calculated on the unpaid instalment(s) at the Bank's default rate of an additional 1% flat per month and ${penaltyPercent}% penalty rate on expiration of the loan monthly.`
}

const SHARED_CLAUSES = [
  "Non-repayment of two (2) instalments amounts to a default of the entire facility agreement and such default entitles the Bank to call in the facility and/or take steps as it may think fit to recover its funds.",
  "The Bank shall be at liberty to review the rates applicable to this facility in line with prevailing money market conditions from time to time and such review shall be deemed acceptable to the borrower where the facility is not fully repaid immediately.",
  "All legal, statutory, regulatory and out of pocket expenses that may arise in the execution of this facility or in enforcing the terms and conditions in respect of same shall be for the account of the borrower.",
  "No failure or delay by the Bank in executing any remedy, power or right above shall operate as a waiver or impairment thereof nor shall it affect or impair any such remedies, powers or rights of any such subsequent default.",
  "The Bank reserves the right to alter, amend and vary the terms on which this offer is made without recourse to you.",
  "By signing this offer letter/loan agreement and by drawing on the loan, I covenant to repay the loan as and when due. In the event that I fail to repay the loan as agreed, and the loan becomes delinquent, the Bank shall have the right to report the delinquent loan to the CBN through the Credit Risk Management System (CRMS) or by any other means, and request the CBN exercise its regulatory power to direct all banks and other financial institutions under its regulatory purview to set-off my indebtedness from any money standing to my credit in any bank account and from any other financial assets they may be holding for my benefit.",
  "I covenant and warrant that the Bank shall have power to set-off my indebtedness under this loan agreement from all such monies and funds standing to my credit/benefit in any and all such accounts or from any other financial assets belonging to me and in the custody of any such bank.",
  "I hereby waive any right of confidentiality whether arising under common law or statute or in any other manner whatsoever and irrevocably agree that I shall not argue to the contrary before any court of law, tribunal, administrative authority or any other body acting in any judicial or quasi-judicial capacity.",
  "I, {{borrower}}, in furtherance of my existing facility with the Bank or loan application hereby authorise the Bank to execute a GSI Mandate authorising Mainstreet Microfinance Bank to recover any and all monies outstanding in my account including principal and accrued interest from any and all accounts maintained by me across all financial institutions. This shall be without any recourse to me or my guarantors.",
]

export const CLAUSES: Record<OfferTemplate, string> = {
  term: [defaultClause(7), ...SHARED_CLAUSES].join("\n\n"),
  overdraft: [defaultClause(6), ...SHARED_CLAUSES].join("\n\n"),
}

export const CLOSING =
  "If the above terms and conditions are acceptable to you, please sign the attached copy of this letter and return the same to the Bank."
