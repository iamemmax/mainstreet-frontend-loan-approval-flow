import { fetchLoanAssessmentRequest } from "@/features/api/loans/loan-assessment"
import { saveLoanRecommendationRequest } from "@/features/api/loans/save-loan-recommendation"
import { adminAxios } from "@/lib/axios"

jest.mock("@/lib/axios", () => ({ adminAxios: { get: jest.fn(), put: jest.fn() } }))

/** GET /loans/{id}/assessment/ as the API documents it (the "AssessmentRetrieved" example). */
const ASSESSMENT = {
  status: "success",
  response_code: 200,
  message: "Loan assessment retrieved successfully.",
  data: {
    loan_id: "8091a2b3-c4d5-4e6f-8a7b-9c0d1e2f3a4b",
    reference: "LA-20261113-0001",
    stage: "ASSESSMENT",
    credit_score: {
      credit_score: 770,
      base_score: 500,
      max_score: 1000,
      risk_band: "LOW",
      risk_band_label: "Low risk",
      statement_ids: ["e5f60718-293a-44b5-86d7-e8f9012a3b4c"],
      analysed_at: "2026-11-15T14:40:00+01:00",
      scorecard: [
        {
          factor: "AFFORDABILITY",
          factor_label: "Affordability",
          points: 80,
          max_points: 80,
          note: "Debt service is 26% of disposable income, within the 40% limit",
        },
        {
          factor: "IDENTITY_KYC",
          factor_label: "Identity & KYC",
          points: 60,
          max_points: 80,
          note: "BVN, NIN and phone verified",
        },
        {
          factor: "CREDIT_BUREAU",
          factor_label: "Credit bureau",
          points: 70,
          max_points: 80,
          note: "Clean report from all bureaus",
        },
        {
          factor: "BUSINESS_TENURE",
          factor_label: "Business tenure",
          points: 50,
          max_points: 80,
          note: "12 years in operation",
        },
        {
          factor: "COLLATERAL",
          factor_label: "Collateral",
          points: 10,
          max_points: 80,
          note: "Collateral covers 78% of the loan",
        },
      ],
    },
    affordability: {
      net_monthly_income: "8210000.00",
      monthly_living_costs: "2791400.00",
      other_loan_repayments: "10000.00",
      bureau_loan_repayments: "0.00",
      repayment_limit_percent: "40.00",
      disposable_income: "5418600.00",
      this_loan_repayment: "1393667.00",
      total_loan_repayments: "1403667.00",
      repayment_limit: "2167440.00",
      repayment_ratio_percent: "25.90",
      spare_before_limit: "763773.00",
      free_after_repayments: "4014933.00",
      is_affordable: true,
    },
    recommendation: {
      decision: "APPROVE_WITH_CONDITIONS",
      reason: "Affordable at 26% of disposable income; add a second guarantor with a vehicle as collateral.",
      decision_label: "Approve with conditions",
      recommended_by: {
        id: "8091a2b3-c4d5-4e6f-9071-8293a4b5c6d7",
        email: "musa.danjuma@example.com",
        first_name: "Musa",
        last_name: "Danjuma",
      },
      saved_at: "2026-11-15T15:12:00+01:00",
    },
  },
}

describe("loan assessment", () => {
  it("reads the documented assessment", async () => {
    jest.mocked(adminAxios.get).mockResolvedValueOnce({ data: ASSESSMENT })
    const assessment = await fetchLoanAssessmentRequest("loan-1")
    expect(adminAxios.get).toHaveBeenCalledWith("/api/v1/loans/loan-1/assessment/")
    expect(assessment.credit_score?.risk_band).toBe("LOW")
    expect(assessment.affordability?.is_affordable).toBe(true)
    expect(assessment.recommendation?.decision).toBe("APPROVE_WITH_CONDITIONS")
  })

  it("reads an application whose statements aren't analysed yet", async () => {
    const empty = { ...ASSESSMENT.data, credit_score: null, affordability: null, recommendation: null }
    jest.mocked(adminAxios.get).mockResolvedValueOnce({ data: { ...ASSESSMENT, data: empty } })
    expect(await fetchLoanAssessmentRequest("loan-1")).toMatchObject({ credit_score: null, recommendation: null })
  })

  it("saves a recommendation with a trimmed reason, and refuses an empty one", async () => {
    jest.mocked(adminAxios.put).mockResolvedValueOnce({ data: { ...ASSESSMENT, data: ASSESSMENT.data.recommendation } })
    await saveLoanRecommendationRequest({ id: "loan-1", input: { decision: "DECLINE", reason: "  Over the limit. " } })
    expect(adminAxios.put).toHaveBeenCalledWith("/api/v1/loans/loan-1/recommendation/", {
      decision: "DECLINE",
      reason: "Over the limit.",
    })
    await expect(
      saveLoanRecommendationRequest({ id: "loan-1", input: { decision: "APPROVE", reason: "   " } }),
    ).rejects.toThrow()
  })
})
