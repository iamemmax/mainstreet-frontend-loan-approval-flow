"use client"

import { useFormContext } from "react-hook-form"
import { verifyCacRequest } from "@/features/api/identities/verify-cac"
import { verifyDriversLicenseRequest } from "@/features/api/identities/verify-drivers-license"
import { verifyNinRequest } from "@/features/api/identities/verify-nin"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { TextField } from "./form-fields"
import { IdentityField } from "./identity-field"
import { cacAddress } from "./identity-prefill"
import type { LoanApplicationFormValues } from "./schema"
import { useFillPerson } from "./use-fill-person"

const ELEVEN_DIGITS = /^\d{11}$/
const LICENCE = /^[A-Za-z0-9-]{5,30}$/
const RC_NUMBER = /^[A-Za-z0-9]{1,20}$/

/**
 * The applicant's NIN and ID number, and the RC number for SME, each checked with the identity service (the BVN sits
 * above, as it unlocks the rest). A verified NIN fills in the name, date of birth, phone and email; a verified CAC
 * record, the addresses.
 */
export function ApplicantIdentityFields({ isSme }: { isSme: boolean }) {
  const form = useFormContext<LoanApplicationFormValues>()
  const options = { shouldDirty: true, shouldValidate: true }

  const fillPerson = useFillPerson("loan_applicant")

  /** Copies a verified company's address into the registered address, and the business address if it's empty. */
  const fillCompany = (identity: Identity) => {
    const address = cacAddress(identity)
    if (!address) return
    form.setValue("loan_applicant.registered_address", address, options)
    if (!form.getValues("loan_applicant.business_address")) {
      form.setValue("loan_applicant.business_address", address, options)
    }
  }

  return (
    <>
      <IdentityField
        name="loan_applicant.nin"
        label="NIN"
        kind="digits"
        maxLength={11}
        isCheckable={(value) => ELEVEN_DIGITS.test(value)}
        request={(value) => verifyNinRequest({ nin_number: value })}
        onVerified={fillPerson}
      />
      <TextField
        name="loan_applicant.id_number"
        label="ID number (optional)"
        autoComplete="off"
        placeholder="Passport or voter's card"
      />
      <IdentityField
        name="loan_applicant.drivers_license_number"
        label="Driver's licence (optional)"
        placeholder="e.g. ABC12345AA01"
        isCheckable={(value) => LICENCE.test(value)}
        // A licence is checked against the holder's name, so the name fields must be filled first.
        request={(value) =>
          verifyDriversLicenseRequest({
            license_number: value,
            first_name: form.getValues("loan_applicant.first_name"),
            last_name: form.getValues("loan_applicant.last_name"),
          })
        }
      />
      {isSme && (
        <IdentityField
          name="loan_applicant.rc_number"
          label="RC number"
          isCheckable={(value) => RC_NUMBER.test(value)}
          // The CAC record is matched on the company's name, which is the business account's name.
          request={(value) =>
            verifyCacRequest({ rc_number: value, company_name: form.getValues("loan_applicant.account_name") })
          }
          onVerified={fillCompany}
        />
      )}
    </>
  )
}
