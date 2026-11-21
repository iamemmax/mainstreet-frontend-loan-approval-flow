import { useFormContext } from "react-hook-form"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { personPrefill } from "./identity-prefill"
import type { LoanApplicationFormValues } from "./schema"

/** Where a person's fields sit in the form: the applicant, the next of kin, or one guarantor. */
export type PersonPrefix = "loan_applicant" | "next_of_kin" | `guarantors.${number}`

/**
 * Copies a verified identity's name, date of birth, phone and email into one person's fields. With `exact`, fields the
 * record leaves blank are cleared rather than kept, so only what the response says is shown.
 */
export function useFillPerson(prefix: PersonPrefix, { exact = false }: { exact?: boolean } = {}) {
  const form = useFormContext<LoanApplicationFormValues>()
  return (identity: Identity) => {
    for (const [key, value] of Object.entries(personPrefill(identity, { exact }))) {
      form.setValue(`${prefix}.${key as keyof ReturnType<typeof personPrefill>}`, value, {
        shouldDirty: true,
        shouldValidate: true,
      })
    }
  }
}
