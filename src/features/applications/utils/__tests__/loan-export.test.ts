import type { LoanDetail, LoanListItem } from "@/features/api/types/loans/loans.types"
import { fetchAllPages } from "@/lib/api/fetch-all-pages"
import { borrowerSummary } from "../borrower-summary"
import { LOAN_EXPORT_HEADER, loanExportRow } from "../loan-export"

const person = (first: string, last: string) => ({ id: `${first}-id`, email: "", first_name: first, last_name: last })

/** A list row with only what the export reads. */
const listItem = {
  reference: "LA-20261113-0001",
  applicant_name: "AZUBIKE OKAFOR",
  loan_product: { id: "p1", code: "SAL", name: "Salary Advance" },
  branch: { id: "b1", name: "Ikeja" },
  region: { id: "r1", name: "Lagos" },
  relationship_officer: person("ada", "obi"),
  credit_analyst: null,
  amount: "1500000.00",
  tenor_months: 6,
  interest_rate: "3.50",
  stage_label: "Credit analyst",
  status_label: "Active",
  applicant_response_label: "Pending",
  created_at: "2026-11-13T09:00:00Z",
  updated_at: "2026-12-01T09:00:00Z",
} as unknown as LoanListItem

describe("fetchAllPages", () => {
  it("walks the pages until there's no next one", async () => {
    const pages = [
      { count: 3, next: "page-2", results: [1, 2] },
      { count: 3, next: null, results: [3] },
    ]
    const asked: number[] = []
    const rows = await fetchAllPages(async (page) => {
      asked.push(page)
      return pages[page - 1]
    })
    expect(rows).toEqual([1, 2, 3])
    expect(asked).toEqual([1, 2])
  })

  it("stops at the limit", async () => {
    const rows = await fetchAllPages(async () => ({ count: 1000, next: "more", results: [1, 2, 3] }), 5)
    expect(rows).toHaveLength(5)
  })
})

describe("loanExportRow", () => {
  it("lines up with the header, with plain naira amounts and the repayment worked out", () => {
    const row = loanExportRow(listItem)
    expect(row).toHaveLength(LOAN_EXPORT_HEADER.length)
    const cell = (column: string) => row[LOAN_EXPORT_HEADER.indexOf(column)]
    expect(cell("Applicant")).toBe("Azubike Okafor")
    expect(cell("Amount (NGN)")).toBe(1500000)
    expect(cell("Monthly repayment (NGN)")).toBe(302500)
    expect(cell("Credit analyst")).toBe("")
    expect(cell("Applied")).toBe("2026-11-13")
  })
})

describe("borrower summary", () => {
  const loan = {
    ...listItem,
    purpose: "Restock",
    final_approved_at: null,
    offer_sent_at: null,
    disbursed_at: null,
    loan_applicant: {
      first_name: "AZUBIKE",
      middle_name: "",
      last_name: "OKAFOR",
      phone: "+2348031234567",
      email: "",
      date_of_birth: "",
      bvn: "22123456748",
      nin: "",
      address: "",
      account_name: "",
      account_number: "0123456789",
      sector: { id: "s1", name: "Agriculture" },
      type_of_work: { id: "w1", name: "Poultry farming" },
      business_address: "",
      years_in_operation: 4,
      state: "Lagos",
    },
    guarantors: [],
    collaterals: [],
  } as unknown as LoanDetail

  it("masks the BVN as the screen does", () => {
    const summary = borrowerSummary(loan)
    expect(summary.applicant).toContainEqual(["BVN", "22•••••••48"])
  })

  it("lists the guarantors and collateral, saying so when there are none", () => {
    const [guarantors, collateral] = borrowerSummary(loan).tables
    expect(guarantors).toMatchObject({ title: "Guarantors", rows: [], empty: "No guarantors on this application." })
    expect(collateral.rows).toEqual([])
  })
})
