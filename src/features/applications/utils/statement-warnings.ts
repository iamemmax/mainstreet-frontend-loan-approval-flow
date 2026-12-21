import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"

/**
 * How worrying a statement's analysis is: the account isn't the applicant's ("mismatch"), the analysis found
 * something odd ("warning"), or nothing ("clear"). A failed reading counts as a mismatch: nothing on it can be used.
 */
export type StatementFlag = "mismatch" | "warning" | "clear"

/** What the statement analysis found about one account, across its statements. */
export interface AccountFlag {
  flag: StatementFlag
  warnings: string[]
}

// The API sends warnings as text only, so the name check is recognised by its wording.
const NAME_MISMATCH = /account name.*(doesn't|does not|don't|do not) match/i

/** True for the warning that the statement is in someone else's name. */
export function isNameMismatch(warning: string): boolean {
  return NAME_MISMATCH.test(warning)
}

/** How worrying one statement is. */
export function statementFlag(statement: Pick<StatementDetail, "status" | "warnings">): StatementFlag {
  if (statement.status === "FAILED" || statement.warnings.some(isNameMismatch)) return "mismatch"
  if (statement.warnings.length > 0) return "warning"
  return "clear"
}

/** The more worrying of two flags. */
function worse(first: StatementFlag, second: StatementFlag): StatementFlag {
  if (first === "mismatch" || second === "mismatch") return "mismatch"
  if (first === "warning" || second === "warning") return "warning"
  return "clear"
}

/** Each account number's flag and warnings, from the active statements read for it. */
export function flagsByAccount(statements: StatementDetail[]): Map<string, AccountFlag> {
  const flags = new Map<string, AccountFlag>()
  for (const statement of statements) {
    if (!statement.is_active || statement.status !== "COMPLETED" || !statement.account_number) continue
    const current = flags.get(statement.account_number) ?? { flag: "clear", warnings: [] }
    flags.set(statement.account_number, {
      flag: worse(current.flag, statementFlag(statement)),
      warnings: [...current.warnings, ...statement.warnings],
    })
  }
  return flags
}
