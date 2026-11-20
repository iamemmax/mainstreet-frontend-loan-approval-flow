"use client"

import { BadgeCheck, Loader2, Search } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { useVerifyAccount } from "@/features/api/account-verification/verify-account"
import type { AccountVerification } from "@/features/api/types/account-verification/account-verification.types"
import { errorMessage } from "@/lib/api/errors"
import { TextField } from "./form-fields"
import type { LoanApplicationFormValues } from "./schema"

/**
 * The verified details copied into the form, identity numbers in full. The officer then verifies the BVN, NIN
 * and ID with the identity service.
 */
const PREFILLED = [
  "first_name",
  "last_name",
  "email",
  "phone",
  "date_of_birth",
  "address",
  "account_name",
  "rc_number",
  "tin_number",
  "state",
  "registered_address",
  "business_address",
  "bvn",
  "nin",
  "id_number",
  "middle_name",
  "drivers_license_number",
] as const

/** Copies a verified account's details into the applicant fields. */
function prefill(form: ReturnType<typeof useFormContext<LoanApplicationFormValues>>, account: AccountVerification) {
  const options = { shouldDirty: true, shouldValidate: false }
  for (const key of PREFILLED) form.setValue(`loan_applicant.${key}`, account[key], options)
  form.setValue("loan_applicant.years_in_operation", String(account.years_in_operation), options)
  // The sector and type of work may be unknown; keep what the officer picked if so.
  if (account.sector_id) form.setValue("loan_applicant.sector_id", account.sector_id, options)
  if (account.type_of_work_id) form.setValue("loan_applicant.type_of_work_id", account.type_of_work_id, options)
}

/** The API's message without the field it names first: "account_number: No account…" → "No account…". */
function plainMessage(error: unknown) {
  return errorMessage(error).replace(/^[a-z_]+: /, "")
}

interface AccountVerifyProps {
  /** The last verified account, or null. */
  verified: AccountVerification | null
  onVerified: (account: AccountVerification) => void
}

/** The account number and its Verify button. A verified account fills in the applicant's details. */
export function AccountVerify({ verified, onVerified }: AccountVerifyProps) {
  const form = useFormContext<LoanApplicationFormValues>()
  const accountNumber = useWatch({ control: form.control, name: "loan_applicant.account_number" })
  const { mutate: verifyAccount, isPending, error, reset } = useVerifyAccount()
  const isCurrent = verified?.account_number === accountNumber

  const verify = () => {
    if (!/^\d{10}$/.test(accountNumber)) {
      void form.trigger("loan_applicant.account_number", { shouldFocus: true })
      return
    }
    verifyAccount(
      { account_number: accountNumber },
      {
        onSuccess: (account) => {
          prefill(form, account)
          onVerified(account)
        },
      },
    )
  }

  return (
    <div className="grid items-start gap-x-5 gap-y-3 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_auto]">
      <TextField
        name="loan_applicant.account_number"
        label="Account number"
        kind="digits"
        maxLength={10}
        autoComplete="off"
        placeholder="10 digits"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            verify()
          }
        }}
        onInput={() => error && reset()}
        hint={isCurrent ? { text: `Verified: ${verified.account_name}` } : undefined}
      />
      <Button
        type="button"
        variant={isCurrent ? "outline" : "default"}
        className="sm:mt-[1.375rem]"
        onClick={verify}
        disabled={isPending}
      >
        {isPending && <Loader2 className="animate-spin" aria-hidden />}
        {!isPending && isCurrent && <BadgeCheck className="text-success" aria-hidden />}
        {!isPending && !isCurrent && <Search aria-hidden />}
        {isCurrent ? "Verified" : "Verify account"}
      </Button>
      {error && <p className="text-sm text-destructive sm:col-span-2">{plainMessage(error)}</p>}
    </div>
  )
}
