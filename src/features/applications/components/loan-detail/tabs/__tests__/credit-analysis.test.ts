import { appraisalAnalysisSchema } from "@/features/api/schemas/loans/appraisal-analysis.schema"
import type { AppraisalAnalysis } from "@/features/api/types/loans/appraisal-analysis.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { appraisalBodyFrom, appraisalFormValues } from "../credit-analysis/form-values"
import { seesCreditAnalysis } from "../tabs"

const MONTHS = ["2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"]

/** No figures worked out yet. */
const NO_FIGURES = {
  total_assets: null,
  average_monthly_turnover: null,
  monthly_gross_profit: null,
  monthly_net_profit: null,
  monthly_installment: null,
  total_interest: null,
  total_repayment: null,
  total_external_rentals: null,
  total_monthly_rentals: null,
  total_outstanding_loans: null,
  total_collateral_value: null,
  debt_to_income_percent: null,
  gearing_percent: null,
  asset_to_loan_ratio: null,
  tangible_collateral_coverage: null,
}

/** An application's appraisal before the analyst saves anything; its statements built one turnover version. */
const ANALYSIS: AppraisalAnalysis = appraisalAnalysisSchema.parse({
  loan_id: "loan-1",
  reference: "LA-20261113-0001",
  stage: "CREDIT_ANALYST",
  status: "ACTIVE",
  credit_analyst: null,
  loan_terms: { amount: "1500000.00", tenor_months: 6, interest_rate: "3.50", monthly_repayment: "302500.00" },
  saved: false,
  up_to_date: false,
  calculated_at: null,
  turnover_months: MONTHS,
  appraisal: null,
  internal_borrowings: [],
  external_borrowings: [
    {
      id: "b1",
      institution: "Access Bank",
      start_date: "2025-01-10",
      end_date: null,
      amount: "800000.00",
      monthly_rental: "75000.00",
      tenor_months: 12,
      outstanding_balance: "300000.00",
      classification: "PERFORMING",
      classification_label: "Performing",
      counts_as_rental: true,
    },
  ],
  bank_turnovers: [
    {
      id: "v1",
      version: 1,
      is_active: true,
      source: "STATEMENT_ANALYSIS",
      created_by: null,
      created_at: "2026-11-14T10:00:00Z",
      accounts: [
        {
          position: 0,
          bank_name: "Mainstreet MFB",
          account_number: "0123456789",
          // October wasn't covered by the statement.
          months: MONTHS.slice(0, 5).map((month) => ({ month, inflow: "1250000.40", transaction_count: 30 })),
        },
      ],
    },
  ],
  bank_turnover_summary: {
    version: 1,
    months: [],
    total_inflow: null,
    average_monthly_inflow: null,
    total_transactions: null,
    average_monthly_transactions: null,
    months_counted: 6,
  },
  collaterals: [
    {
      id: "c1",
      collateral_type: "VEHICLE",
      collateral_type_label: "Vehicle",
      owner: "BORROWER",
      owner_label: "Borrower",
      guarantor_id: null,
      guarantor_name: null,
      name: "Toyota Camry 2018",
      description: "",
      estimated_value: "4000000.00",
      forced_sale_value: null,
      address: "",
      chassis_number: "",
      registration_number: "",
      colour: "",
      year: null,
      counts_towards_cover: false,
    },
  ],
  calculated: NO_FIGURES,
  assessment: {
    status: "NEEDS_FIGURES",
    status_label: "Needs figures",
    summary: "Some figures are missing.",
    failed_parameters: [],
    missing_figures: [{ field: "cash_at_bank", label: "Cash at bank" }],
    parameters: [],
    note: "The analysis doesn't approve or decline the loan.",
  },
})

describe("appraisal form values", () => {
  const values = appraisalFormValues(ANALYSIS)

  it("starts the appraisal from the terms applied for until one is saved", () => {
    expect(values.appraisal).toMatchObject({ recommended_amount: "1500000", interest_rate: "3.50", tenor_months: "6" })
    expect(values.appraisal.cash_at_bank).toBe("")
  })

  it("takes the active turnover version, in whole naira, with a blank for a month it lacks", () => {
    expect(values.accounts).toHaveLength(1)
    expect(values.accounts[0].months.map((month) => month.inflow)).toEqual([
      "1250000",
      "1250000",
      "1250000",
      "1250000",
      "1250000",
      "",
    ])
  })

  it("has no accounts until the statements have built the turnover", () => {
    expect(appraisalFormValues({ ...ANALYSIS, bank_turnovers: [] }).accounts).toEqual([])
  })
})

describe("saving the appraisal", () => {
  const loaded = appraisalFormValues(ANALYSIS)

  it("sends the appraisal on the first save, and only the sections that changed", () => {
    const values = structuredClone(loaded)
    values.collaterals[0].forced_sale_value = "3,000,000"
    values.collaterals[0].address = " 12 Allen Avenue, Ikeja "
    const body = appraisalBodyFrom(values, loaded, true)
    expect(Object.keys(body).sort()).toEqual(["appraisal", "collaterals"])
    expect(body.appraisal).toMatchObject({ recommended_amount: "1500000", cash_at_bank: null, tenor_months: 6 })
    expect(body.collaterals?.[0]).toMatchObject({
      id: "c1",
      forced_sale_value: "3000000",
      address: "12 Allen Avenue, Ikeja",
      year: null,
    })
  })

  it("sends a borrowing list whole: saved rows with their id, new ones without", () => {
    const values = structuredClone(loaded)
    values.external_borrowings.push({
      institution: " First Bank ",
      start_date: "",
      end_date: "",
      amount: "500000",
      monthly_rental: "50000",
      tenor_months: "",
      outstanding_balance: "0",
      classification: "",
      status: "OPEN",
    })
    const body = appraisalBodyFrom(values, loaded, false)
    expect(Object.keys(body)).toEqual(["external_borrowings"])
    expect(body.external_borrowings).toEqual([
      expect.objectContaining({ id: "b1", institution: "Access Bank", amount: "800000" }),
      {
        institution: "First Bank",
        start_date: null,
        end_date: null,
        amount: "500000",
        monthly_rental: "50000",
        tenor_months: null,
        outstanding_balance: "0",
        classification: "",
        status: "OPEN",
      },
    ])
  })

  it("sends nothing when nothing changed after the first save", () => {
    expect(appraisalBodyFrom(loaded, loaded, false)).toEqual({})
  })
})

describe("who sees the appraisal sheet", () => {
  const atAnalyst = { stage: "CREDIT_ANALYST" } as LoanDetail

  it("shows it to the credit analyst and the MCC, from the analyst's stage on", () => {
    expect(seesCreditAnalysis(atAnalyst, "CREDIT_ANALYST", false)).toBe(true)
    expect(seesCreditAnalysis(atAnalyst, "MCC", false)).toBe(true)
    expect(seesCreditAnalysis(atAnalyst, "HEAD_SME", false)).toBe(false)
    expect(seesCreditAnalysis({ stage: "BRANCH_SUPERVISOR" } as LoanDetail, "CREDIT_ANALYST", false)).toBe(false)
  })

  it("shows it to the branch supervisor only when they assess it, and to MCC after them", () => {
    const atSupervisor = { stage: "HEAD_RETAIL" } as LoanDetail
    expect(seesCreditAnalysis(atSupervisor, "HEAD_RETAIL", true)).toBe(true)
    expect(seesCreditAnalysis(atSupervisor, "HEAD_RETAIL", false)).toBe(false)
    expect(seesCreditAnalysis({ stage: "MCC" } as LoanDetail, "MCC", true)).toBe(true)
  })
})
