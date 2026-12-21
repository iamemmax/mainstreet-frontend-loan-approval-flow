/** The two offer letter designs: a term loan with its repayment schedule, and a provisional overdraft. */
export type OfferTemplate = "term" | "overdraft"

/** How a charge is worked out: a percent of the amount, a fixed naira sum, or words as typed. */
export type FeeKind = "percent" | "amount" | "text"

/** One line in the letter's fees and charges. */
export interface OfferFee {
  label: string
  kind: FeeKind
  /** A percent ("1.5"), whole naira ("2000") or text, by `kind`. */
  value: string
}

/** One of the bank's two authorised signatories. */
export interface OfferSignatory {
  name: string
  /** Printed under the name, e.g. "Authorised signatory" or "Head, Credit Administration". */
  title: string
  /** The signature as a PNG data URL, drawn or uploaded; empty until signed. */
  signature: string
}

/** One instalment of a repayment schedule edited by hand. */
export interface OfferInstalment {
  /** "yyyy-MM-dd". */
  dueDate: string
  /** Naira as typed; commas and kobo allowed, e.g. "116,666.66". */
  principal: string
  /** Naira as typed, like `principal`. */
  interest: string
}

/**
 * What shows faintly in the middle of the first page: nothing, the bank's anniversary mark from its headed paper, a word or
 * two, or an uploaded image such as a logo.
 */
export type WatermarkKind = "none" | "bank" | "text" | "image"

/** How strongly the watermark shows. */
export type WatermarkStrength = "light" | "medium" | "strong"

export interface OfferWatermark {
  kind: WatermarkKind
  /** Used when `kind` is "text", e.g. "PROVISIONAL". */
  text: string
  /** Used when `kind` is "image": a PNG data URL, empty until uploaded. */
  image: string
  /** Used when `kind` is "bank": the number of years on the anniversary mark, e.g. "17". Missing on older letters. */
  years?: string
  strength: WatermarkStrength
}

/**
 * Everything an offer letter says, as the credit admin edits it. Dates are "yyyy-MM-dd". Free text may use
 * {{borrower}}, {{amount}}, {{facility}} and {{applicationDate}}, filled in when the letter is shown.
 */
export interface OfferLetter {
  /** The date on the letter. */
  date: string
  reference: string
  borrowerName: string
  /** Printed after the borrower's name; blank to leave out. */
  borrowerBvn: string
  /** For a business: who it's addressed to, e.g. "UGORJI UGOCHUKWU IFEANACHO (22150674395)". Blank for a person. */
  contactLine: string
  /** The address, one line each. */
  address: string
  heading: string
  intro: string
  /** The date of the application the letter answers. */
  applicationDate: string
  /** The loan product, as printed: "SME LOAN". Picked from the bank's products. */
  loanProduct: string
  facilityType: string
  purpose: string
  /** Whole naira, as typed. */
  amount: string
  /** A whole number of `tenorUnit`. */
  tenor: string
  tenorUnit: "months" | "days"
  /** Percent a month. */
  interestRate: string
  /** How the rate applies, e.g. "FLAT MONTHLY". */
  interestBasis: string
  sourceOfRepayment: string
  repaymentPattern: string
  /** Overdraft only: what's payable, e.g. "BASED ON UTILIZED BALANCE". */
  amountPayableNote: string
  /** Term loan: the first instalment's due date; the rest follow every 30 days, and the last is the expiry. */
  firstDueDate: string
  /**
   * Term loan: the schedule as edited by hand. Empty while it's worked out from the amount, tenor, rate and first
   * due date.
   */
  instalments: OfferInstalment[]
  /** Overdraft: when the facility expires. */
  expiryDate: string
  fees: OfferFee[]
  /** One security per line. */
  securities: string
  /** One condition per line. */
  conditions: string
  /** The terms and conditions, one paragraph each, separated by a blank line. */
  clauses: string
  /** The line before the signatures. */
  closing: string
  /** The bank's two authorised signatories. */
  signatories: OfferSignatory[]
  /** The bank's stamp as a PNG data URL, printed in the stamp box by the acceptance; empty for none. */
  stamp: string
  watermark: OfferWatermark
}
