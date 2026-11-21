"use client"

import { useState } from "react"
import { useFormContext } from "react-hook-form"
import { verifyBvnRequest } from "@/features/api/identities/verify-bvn"
import { verifyNinRequest } from "@/features/api/identities/verify-nin"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { cn } from "@/lib/utils"
import { SelectField, TextField } from "./form-fields"
import { IdentityField } from "./identity-field"
import { NameFields } from "./name-fields"
import type { LoanApplicationFormValues } from "./schema"
import { useFillPerson } from "./use-fill-person"

/** How a guarantor or next of kin knows the applicant. The API takes the text, so the label is the value. */
const RELATIONSHIPS = [
  "Spouse",
  "Parent",
  "Child",
  "Sibling",
  "Other relative",
  "Friend",
  "Colleague",
  "Employer",
  "Business partner",
  "Neighbour",
  "Other",
]

const RELATIONSHIP_OPTIONS = RELATIONSHIPS.map((relationship) => ({ value: relationship, label: relationship }))

/** Where a person's fields sit in the form: the next of kin, or one guarantor. */
type PersonPath = "next_of_kin" | `guarantors.${number}`

/**
 * A guarantor's or next of kin's details, BVN first. Verifying the BVN fills in who they are and unlocks the rest.
 * People already on the application (when editing) are never locked, and neither is the form when the identity
 * service can't be reached, so the officer can fill it in by hand.
 */
export function PersonFields({ path }: { path: PersonPath }) {
  const form = useFormContext<LoanApplicationFormValues>()
  const isOnRecord = Boolean(form.getValues(`${path}.record_id`))
  // The identity last verified for this person; their details are exactly what it says.
  const [identity, setIdentity] = useState<Identity | null>(null)
  const isVerified = identity !== null
  const [isManual, setIsManual] = useState(false)
  const isUnlocked = isOnRecord || isVerified || isManual

  // Their BVN is the only source of these details, so a new BVN replaces everything the last one filled in.
  const fill = useFillPerson(path, { exact: true })

  /** Copies the verified person's name, date of birth, phone and email into their fields, and unlocks them. */
  const fillPerson = (verified: Identity) => {
    fill(verified)
    setIdentity(verified)
  }
  // A record without a first or last name can't fill them, so the officer types them in.
  const isNameMissing = isVerified && (!identity.first_name.trim() || !identity.last_name.trim())

  return (
    <>
      <IdentityField
        name={`${path}.bvn`}
        label="BVN"
        kind="digits"
        maxLength={11}
        placeholder="11 digits"
        isCheckable={(value) => /^\d{11}$/.test(value)}
        request={(value) => verifyBvnRequest({ bvn_number: value })}
        onVerified={fillPerson}
        onUnavailable={() => setIsManual(true)}
        span
      />
      {isManual && !isVerified && (
        <p className="-mt-2 text-sm text-muted-foreground sm:col-span-2">You can fill in the details yourself.</p>
      )}
      {/* Blurred and locked until the BVN is verified, as the details come from its record. */}
      <fieldset
        disabled={!isUnlocked}
        aria-label="Details"
        className={cn(
          "grid gap-x-5 gap-y-5 transition-[filter,opacity] duration-300 sm:col-span-2 sm:grid-cols-2",
          !isUnlocked && "pointer-events-none opacity-60 blur-[3px] select-none",
        )}
      >
        <NameFields prefix={path} isEditable={(isManual && !isVerified) || isNameMissing} />
        <SelectField
          name={`${path}.relationship_to_applicant`}
          label="Relationship to applicant"
          options={RELATIONSHIP_OPTIONS}
          placeholder="Choose the relationship"
        />
        <TextField name={`${path}.date_of_birth`} label="Date of birth" type="date" />
        <TextField name={`${path}.phone`} label="Phone" kind="digits" type="tel" autoComplete="off" />
        <TextField name={`${path}.email`} label="Email" type="email" autoComplete="off" />
        <TextField name={`${path}.address`} label="Address" span />
        <IdentityField
          name={`${path}.nin`}
          label="NIN"
          kind="digits"
          maxLength={11}
          placeholder="11 digits"
          isCheckable={(value) => /^\d{11}$/.test(value)}
          request={(value) => verifyNinRequest({ nin_number: value })}
        />
        <TextField
          name={`${path}.id_number`}
          label="ID number (optional)"
          autoComplete="off"
          placeholder="Passport or voter's card"
        />
        <TextField name={`${path}.occupation`} label="Occupation" />
        <TextField name={`${path}.monthly_income`} label="Monthly income (₦)" kind="amount" span />
      </fieldset>
    </>
  )
}
