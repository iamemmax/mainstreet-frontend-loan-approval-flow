import { appraisalAssessment } from "../appraisal-assessment"
import { appraisalFigures, type AppraisalSources } from "../appraisal-figures"

const MONTHS = ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"]

/** The API docs' worked example: its figures are the ones the API returns for it. */
const SOURCES: AppraisalSources = {
  appraisal: {
    cash_at_bank: "850000",
    stock: "2400000",
    prepayment: "150000",
    fixed_assets: "3600000",
    profit_margin_percent: "30",
    monthly_expenses: "250000",
    recommended_amount: "1500000",
    interest_rate: "3.50",
    tenor_months: "6",
    stock_hypothecation_value: "1000000",
  },
  external_borrowings: [
    { monthly_rental: "95000", outstanding_balance: "380000" },
    // Settled: its rental no longer counts.
    { monthly_rental: "40000", outstanding_balance: "0" },
  ],
  accounts: [
    { months: MONTHS.map((month) => ({ month, inflow: "2000000" })) },
    { months: MONTHS.map((month) => ({ month, inflow: "850000" })) },
  ],
  collaterals: [{ forced_sale_value: "6000000" }, { forced_sale_value: "5500000" }, { forced_sale_value: "" }],
  turnoverMonths: MONTHS,
}

describe("appraisal figures", () => {
  it("matches the API's worked example", () => {
    expect(appraisalFigures(SOURCES)).toEqual({
      total_assets: "7000000.00",
      average_monthly_turnover: "2850000.00",
      monthly_gross_profit: "855000.00",
      monthly_net_profit: "605000.00",
      monthly_installment: "302500.00",
      total_interest: "315000.00",
      total_repayment: "1815000.00",
      total_external_rentals: "95000.00",
      total_monthly_rentals: "397500.00",
      total_outstanding_loans: "380000.00",
      total_collateral_value: "12500000.00",
      debt_to_income_percent: "65.70",
      gearing_percent: "26.86",
      asset_to_loan_ratio: "4.67",
      tangible_collateral_coverage: "833.33",
    })
  })

  it("judges each parameter against its limit, as the API does", () => {
    const figures = appraisalFigures(SOURCES)
    const assessment = appraisalAssessment(SOURCES, figures, "")
    expect(assessment.parameters.map((parameter) => [parameter.display, parameter.status])).toEqual([
      ["65.70%", "OUTSIDE_LIMIT"],
      ["4.67 : 1", "WITHIN_LIMIT"],
      ["26.86%", "WITHIN_LIMIT"],
      ["833.33%", "WITHIN_LIMIT"],
    ])
    expect(assessment.status).toBe("OUTSIDE_LIMIT")
    expect(assessment.summary).toBe(
      "Outside the limit: Debt to income. Within the limit: Asset to loan, Gearing, Collateral cover.",
    )
  })

  it("waits for every month and every asset before working them out", () => {
    const sources = structuredClone(SOURCES)
    sources.accounts = sources.accounts.map((account) => ({
      months: account.months.map((month) => (month.month === "2026-10" ? { ...month, inflow: "" } : month)),
    }))
    sources.appraisal.prepayment = ""
    const figures = appraisalFigures(sources)
    expect(figures.average_monthly_turnover).toBeNull()
    expect(figures.total_assets).toBeNull()
    const assessment = appraisalAssessment(sources, figures, "")
    expect(assessment.status).toBe("NEEDS_FIGURES")
    expect(assessment.missing_figures.map((missing) => missing.label)).toEqual(["Prepayment", "Turnover for Oct 2026"])
  })

  it("can't work out debt to income without a net profit", () => {
    const sources = structuredClone(SOURCES)
    sources.appraisal.monthly_expenses = "900000"
    const assessment = appraisalAssessment(sources, appraisalFigures(sources), "")
    expect(assessment.parameters[0]).toMatchObject({ status: "NOT_CALCULATED", display: null })
  })
})
