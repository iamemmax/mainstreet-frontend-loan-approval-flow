import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"
import { flagsByAccount, isNameMismatch, statementFlag } from "../statement-warnings"

const NAME = "The account name on the statement doesn't match the applicant's name."
const BALANCE = "26 of 1830 rows don't agree with the running balance."

/** A read statement for an account, with its warnings. */
function statement(account: string, warnings: string[], extra: Partial<StatementDetail> = {}): StatementDetail {
  return { account_number: account, warnings, status: "COMPLETED", is_active: true, ...extra } as StatementDetail
}

describe("statement warnings", () => {
  it("recognises the name check by its wording, and nothing else", () => {
    expect(isNameMismatch(NAME)).toBe(true)
    expect(isNameMismatch(BALANCE)).toBe(false)
  })

  it("flags a statement red for another name or a failed reading, amber for other warnings", () => {
    expect(statementFlag(statement("1", [BALANCE, NAME]))).toBe("mismatch")
    expect(statementFlag(statement("1", [], { status: "FAILED" }))).toBe("mismatch")
    expect(statementFlag(statement("1", [BALANCE]))).toBe("warning")
    expect(statementFlag(statement("1", []))).toBe("clear")
  })

  it("gives each account its worst flag across its read, active statements", () => {
    const flags = flagsByAccount([
      statement("9069003426", [BALANCE]),
      statement("9069003426", [NAME]),
      statement("8067071959", [BALANCE]),
      statement("1952489695", [NAME], { is_active: false }),
    ])
    expect(flags.get("9069003426")).toEqual({ flag: "mismatch", warnings: [BALANCE, NAME] })
    expect(flags.get("8067071959")?.flag).toBe("warning")
    expect(flags.has("1952489695")).toBe(false)
  })
})
