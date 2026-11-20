import type { VerificationResult } from "../../types"
import { scoreLoan, type LoanScoreInput } from "../loan-scorecard"

const at = "2026-11-19T10:00:00Z"
const passed = (kind: VerificationResult["kind"]): VerificationResult => ({
  kind,
  status: "passed",
  detail: "",
  provider: "",
  at,
})

/** A comfortable Retail loan: ₦300k take-home, ₦100k costs, ₦40k repayment, clean checks, four years in work. */
function input(overrides: Partial<LoanScoreInput> = {}): LoanScoreInput {
  return {
    monthlyIncome: 300_000_00,
    monthlyExpenses: 100_000_00,
    existingRepayments: 0,
    repayment: 40_000_00,
    checks: new Map([
      ["bvn", passed("bvn")],
      ["bureau_crc", passed("bureau_crc")],
    ]),
    isSme: false,
    yearsInOperation: 4,
    collateralCover: 1.2,
    guarantorCount: 2,
    ...overrides,
  }
}

describe("scoreLoan", () => {
  it("scores an affordable loan with clean checks as low risk and approves it", () => {
    const result = scoreLoan(input())
    expect(result.dti).toBeCloseTo(0.2)
    expect(result.riskRating).toBe("low")
    expect(result.recommendation).toBe("approve")
  })

  it("declines when repayments take over 60% of what's left, or a check failed", () => {
    expect(scoreLoan(input({ existingRepayments: 100_000_00 })).recommendation).toBe("decline")
    const failed = new Map(input().checks)
    failed.set("nin", { ...passed("nin"), status: "failed" })
    expect(scoreLoan(input({ checks: failed })).recommendation).toBe("decline")
  })

  it("flags a bureau reporting arrears and having no income left", () => {
    const late = new Map(input().checks)
    late.set("bureau_crc", { ...passed("bureau_crc"), status: "review" })
    expect(scoreLoan(input({ checks: late })).factors.map((factor) => factor.label)).toContain("Credit bureau")
    expect(scoreLoan(input({ monthlyExpenses: 400_000_00 })).dti).toBeNull()
  })
})
