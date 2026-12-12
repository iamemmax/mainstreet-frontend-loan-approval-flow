import { borrowingTotals, monthLabel, turnoverSummary } from "../credit-analysis"

/** Two accounts over three months; the third month has no figures anywhere. */
const ACCOUNTS = [
  {
    months: [
      { month: "2026-09", inflow: "2000000", transaction_count: "40" },
      { month: "2026-10", inflow: "3000000", transaction_count: "50" },
      { month: "2026-11", inflow: "", transaction_count: "" },
    ],
  },
  {
    months: [
      { month: "2026-09", inflow: "1000000", transaction_count: "10" },
      { month: "2026-10", inflow: "0", transaction_count: "" },
      { month: "2026-11", inflow: "500000", transaction_count: "5" },
    ],
  },
]

describe("turnover", () => {
  it("names months", () => {
    expect(monthLabel("2026-05")).toBe("May 2026")
  })

  it("consolidates the accounts, averaging only once every month has a figure", () => {
    const summary = turnoverSummary(ACCOUNTS)
    expect(summary.consolidated.map((month) => month.inflow)).toEqual([3000000, 3000000, 500000])
    expect(summary.total).toEqual({ inflow: 6500000, count: 105, averageInflow: 6500000 / 3, averageCount: 35 })
    // The first account is missing November, so it has no average yet.
    expect(summary.perAccount[0].averageInflow).toBeNull()
    expect(turnoverSummary([]).total.averageInflow).toBeNull()
  })
})

describe("credit history totals", () => {
  const row = (monthly_rental: string, outstanding_balance: string, status = "") => ({
    monthly_rental,
    outstanding_balance,
    status,
  })

  it("counts Mainstreet's running loans only", () => {
    expect(borrowingTotals([row("50000", "300000", "RUNNING"), row("90000", "0", "CLOSED")], "internal")).toEqual({
      rental: 50000,
      outstanding: 300000,
    })
  })

  it("counts other lenders' rentals only while a balance is owed, and every balance", () => {
    expect(borrowingTotals([row("50000", "300000"), row("90000", "0")], "external")).toEqual({
      rental: 50000,
      outstanding: 300000,
    })
  })
})
