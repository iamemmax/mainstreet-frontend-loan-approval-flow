import { useFormContext } from "react-hook-form"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { personPrefill } from "./identity-prefill"
import type { LoanApplicationFormValues } from "./schema"

/** Where a person's fields sit in the form: the applicant, the next of kin, or one guarantor. */
export type PersonPrefix = "loan_applicant" | "next_of_kin" | `guarantors.${number}`

/** Copies a verified identity's name, date of birth, phone and email into one person's fields. */
export function useFillPerson(prefix: PersonPrefix) {
  const form = useFormContext<LoanApplicationFormValues>()
  return (identity: Identity) => {
    for (const [key, value] of Object.entries(personPrefill(identity))) {
      form.setValue(`${prefix}.${key as keyof ReturnType<typeof personPrefill>}`, value, {
        shouldDirty: true,
        shouldValidate: true,
      })
    }
  }
}
