import { format } from "date-fns"
import type { OfferLetter } from "../../types/offer-letter"
import { withDefaults } from "../letter-defaults"
import {
  feeText,
  fillPlaceholders,
  instalmentsFrom,
  letterFigures,
  letterFileName,
  repaymentSchedule,
} from "../letter-figures"

/** The bank's own letter to Lawan Adamu: ₦700,000 at 6% flat monthly over 6 months, first due 20 June 2025. */
const letter = {
  date: "2025-05-21",
  borrowerName: "LAWAN ADAMU",
  applicationDate: "2025-05-06",
  facilityType: "ENTERPRISE LOAN FACILITY",
  amount: "700000",
  tenor: "6",
  tenorUnit: "months",
  interestRate: "6",
  interestBasis: "FLAT MONTHLY",
  firstDueDate: "2025-06-20",
  instalments: [],
  expiryDate: "",
  fees: [],
  securities: "",
  conditions: "",
  clauses: "",
  address: "",
  heading: "",
  intro: "",
} as unknown as OfferLetter

describe("offer letter figures", () => {
  it("builds the repayment schedule as the bank does: 30 days apart, the last instalment taking the rounding", () => {
    const rows = repaymentSchedule(letter)
    expect(rows.map((row) => format(row.dueDate, "dd-MMM-yy"))).toEqual([
      "20-Jun-25",
      "20-Jul-25",
      "19-Aug-25",
      "18-Sep-25",
      "18-Oct-25",
      "17-Nov-25",
    ])
    expect(rows[0]).toMatchObject({ principal: 11_666_666, interest: 4_200_000, total: 15_866_666 })
    expect(rows[5]).toMatchObject({ principal: 11_666_670, total: 15_866_670 })
  })

  it("totals the schedule and takes the expiry from its last instalment", () => {
    const figures = letterFigures(letter)
    expect(figures.totalInterest).toBe("₦252,000.00")
    expect(figures.amountPayable).toBe("₦952,000.00")
    expect(figures.expiry).toBe("17th November, 2025")
    expect(figures.tenor).toBe("6 MONTHS")
  })

  it("has no schedule for an overdraft, whose expiry is set by hand", () => {
    const overdraft = { ...letter, tenor: "360", tenorUnit: "days" as const, expiryDate: "2027-11-24" }
    expect(repaymentSchedule(overdraft)).toEqual([])
    expect(letterFigures(overdraft).expiry).toBe("24th November, 2027")
  })

  it("prints a percent charge with its sum, a fixed one in naira, and words as typed", () => {
    expect(feeText({ label: "Processing fee", kind: "percent", value: "1" }, 70_000_000)).toBe("1% (₦7,000.00)")
    expect(feeText({ label: "Handling", kind: "percent", value: "0.1" }, 70_000_000)).toBe("0.1% (₦700.00)")
    expect(feeText({ label: "Application fee", kind: "amount", value: "1000" }, 0)).toBe("₦1,000.00")
    expect(feeText({ label: "Default", kind: "text", value: "1% a month" }, 0)).toBe("1% a month")
  })

  it("fills in the placeholders, leaving unknown ones alone", () => {
    expect(fillPlaceholders("{{borrower}} applied on {{applicationDate}} for {{amount}} {{other}}", letter)).toBe(
      "LAWAN ADAMU applied on 6th May, 2025 for ₦700,000.00 {{other}}",
    )
  })

  it("names the PDF after the borrower, without characters a file name can't hold", () => {
    expect(letterFileName({ borrowerName: "LAWAN ADAMU", reference: "LA-1" })).toBe("Lawan Adamu - Offer Letter.pdf")
    expect(letterFileName({ borrowerName: "A/B: TRADERS", reference: "LA-1" })).toBe("A B Traders - Offer Letter.pdf")
    expect(letterFileName({ borrowerName: " ", reference: "LA-1" })).toBe("LA-1 - Offer Letter.pdf")
  })

  it("gives a letter saved before the signatures were added the blank signatories", () => {
    const filledIn = { ...letter, signatories: [{ name: "", title: "Authorised signatory", signature: "" }] }
    const saved = { ...letter, borrowerName: "EDITED" } as OfferLetter
    delete (saved as Partial<OfferLetter>).signatories
    expect(withDefaults(saved, filledIn)).toMatchObject({ borrowerName: "EDITED", signatories: filledIn.signatories })
    expect(withDefaults(null, filledIn)).toBe(filledIn)
  })
})

describe("a repayment schedule edited by hand", () => {
  it("starts from the worked-out schedule, kobo and all", () => {
    const instalments = instalmentsFrom(repaymentSchedule(letter))
    expect(instalments[0]).toEqual({ dueDate: "2025-06-20", principal: "116,666.66", interest: "42,000.00" })
    expect(instalments.at(-1)?.principal).toBe("116,666.70")
  })

  it("prints the instalments as typed, and the expiry and totals follow them", () => {
    const edited: OfferLetter = {
      ...letter,
      instalments: [
        { dueDate: "2025-07-01", principal: "400,000", interest: "42,000" },
        { dueDate: "", principal: "1", interest: "1" },
        { dueDate: "2025-08-01", principal: "300,000.50", interest: "0" },
      ],
    }
    const figures = letterFigures(edited)
    expect(figures.schedule.map((row) => row.number)).toEqual([1, 2])
    expect(figures.scheduleTotals).toEqual({ principal: 70_000_050, interest: 4_200_000, total: 74_200_050 })
    expect(figures.expiry).toBe("1st August, 2025")
  })
})
