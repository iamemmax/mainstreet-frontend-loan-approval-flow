import { addLoanStatementsRequest } from "@/features/api/loans/add-loan-statements"
import { fetchLoanRecommendationRequest } from "@/features/api/loans/loan-recommendation"
import { fetchLoanStatementsRequest } from "@/features/api/loans/loan-statements"
import { removeLoanStatementsRequest } from "@/features/api/loans/remove-loan-statements"
import { saveLoanRecommendationRequest } from "@/features/api/loans/save-loan-recommendation"
import { adminAxios } from "@/lib/axios"

jest.mock("@/lib/axios", () => ({ adminAxios: { get: jest.fn(), put: jest.fn(), patch: jest.fn(), post: jest.fn() } }))

const FILE = { key: "statements/abc.pdf", file_name: "gtbank.pdf", content_type: "application/pdf", size: 120_000 }

/** One statement still waiting to be read. */
const STATEMENT = {
  id: "s1",
  file: { ...FILE, url: null },
  is_active: true,
  status: "PENDING",
  status_label: "Pending",
  processed_at: null,
  failure_reason: "",
  bank_name: "",
  account_name: "",
  account_number: "",
  period_start: null,
  period_end: null,
  opening_balance: null,
  closing_balance: null,
  total_credits: null,
  total_debits: null,
  average_monthly_credits: null,
  average_monthly_balance: null,
  warnings: [],
  created_at: "2026-11-14T10:00:00Z",
  transactions: [],
}

const STATEMENTS = {
  status: "success",
  response_code: 202,
  message: "Statements added.",
  data: {
    loan_id: "loan-1",
    reference: "LA-1",
    max_statements: 5,
    active_statements: 1,
    analysing: true,
    statements: [STATEMENT],
  },
}

describe("loan statements", () => {
  it("reads an application's statements", async () => {
    jest.mocked(adminAxios.get).mockResolvedValueOnce({ data: STATEMENTS })
    const statements = await fetchLoanStatementsRequest("loan-1")
    expect(adminAxios.get).toHaveBeenCalledWith("/api/v1/loans/loan-1/statements/")
    expect(statements).toMatchObject({ analysing: true, max_statements: 5 })
    expect(statements.statements[0].status).toBe("PENDING")
  })

  it("adds uploaded files as statements", async () => {
    jest.mocked(adminAxios.patch).mockResolvedValueOnce({ data: STATEMENTS })
    await addLoanStatementsRequest({ id: "loan-1", statements: [{ file: FILE }] })
    expect(adminAxios.patch).toHaveBeenCalledWith("/api/v1/loans/loan-1/statements/", {
      statements: [{ file: FILE }],
    })
  })

  it("removes statements by id", async () => {
    jest.mocked(adminAxios.post).mockResolvedValueOnce({ data: STATEMENTS })
    await removeLoanStatementsRequest({ id: "loan-1", statementIds: ["s0"] })
    expect(adminAxios.post).toHaveBeenCalledWith("/api/v1/loans/loan-1/statements/remove/", { statement_ids: ["s0"] })
  })
})

describe("loan recommendation", () => {
  const RECOMMENDATION = {
    decision: "APPROVE_WITH_CONDITIONS",
    decision_label: "Approve with conditions",
    reason: "Add a second guarantor.",
    recommended_by: null,
    saved_at: "2026-11-15T10:00:00Z",
  }

  it("reads none until one is saved", async () => {
    jest.mocked(adminAxios.get).mockResolvedValueOnce({ data: { ...STATEMENTS, data: null } })
    expect(await fetchLoanRecommendationRequest("loan-1")).toBeNull()
  })

  it("saves a recommendation with a trimmed reason", async () => {
    jest.mocked(adminAxios.put).mockResolvedValueOnce({ data: { ...STATEMENTS, data: RECOMMENDATION } })
    const saved = await saveLoanRecommendationRequest({
      id: "loan-1",
      input: { decision: "APPROVE_WITH_CONDITIONS", reason: "  Add a second guarantor.  " },
    })
    expect(adminAxios.put).toHaveBeenCalledWith("/api/v1/loans/loan-1/recommendation/", {
      decision: "APPROVE_WITH_CONDITIONS",
      reason: "Add a second guarantor.",
    })
    expect(saved.decision).toBe("APPROVE_WITH_CONDITIONS")
  })
})
