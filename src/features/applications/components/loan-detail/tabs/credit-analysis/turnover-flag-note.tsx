import { AlertTriangle, OctagonAlert } from "lucide-react"
import { pluralize } from "@/lib/format/money"
import type { AccountFlag } from "../../../../utils/statement-warnings"

/** How many of the accounts carry each flag. */
function countFlags(accountFlags: (AccountFlag | undefined)[]) {
  let mismatched = 0
  let warned = 0
  for (const accountFlag of accountFlags) {
    if (accountFlag?.flag === "mismatch") mismatched += 1
    if (accountFlag?.flag === "warning") warned += 1
  }
  return { mismatched, warned }
}

/**
 * A line over the turnover table when a statement behind it needs checking: red for an account in someone else's
 * name, amber for other warnings. Each account's badge opens its warnings.
 */
export function TurnoverFlagNote({ accountFlags }: { accountFlags: (AccountFlag | undefined)[] }) {
  const { mismatched, warned } = countFlags(accountFlags)
  return (
    <>
      {mismatched > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2 text-xs text-destructive">
          <OctagonAlert className="mt-px size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">
              {pluralize(mismatched, "account is", "accounts are")} not in the applicant&apos;s name.
            </span>{" "}
            Shown in red: confirm the account is theirs before relying on its turnover.
          </span>
        </p>
      )}
      {warned > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/35 bg-warning/[0.08] px-3 py-2 text-xs text-warning">
          <AlertTriangle className="mt-px size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">
              {pluralize(warned, "account's statement has", "accounts' statements have")} warnings.
            </span>{" "}
            Check them before relying on the turnover built from them.
          </span>
        </p>
      )}
    </>
  )
}
