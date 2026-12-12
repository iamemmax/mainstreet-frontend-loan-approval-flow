"use client"

import { useState } from "react"
import { verifyBvnRequest } from "@/features/api/identities/verify-bvn"
import { verifyNinRequest } from "@/features/api/identities/verify-nin"
import type { Identity } from "@/features/api/types/identities/identities.types"
import { SelectField, TextField } from "./form-fields"
import { IdentityField } from "./identity-field"
import { NameFields } from "./name-fields"
import { useFillPerson } from "./use-fill-person"

/** How a guarantor knows the applicant. The API takes the text, so the label is the value. */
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

/** Where a guarantor's fields sit in the form. */
type PersonPath = `guarantors.${number}`

/**
 * A guarantor's details: everything but the middle name and ID number is required, as the API asks for it. A
 * verified BVN fills in who they are from its record and fixes the name to it.
 */
export function PersonFields({ path }: { path: PersonPath }) {
  // The identity last verified for this person; their details are exactly what it says.
  const [identity, setIdentity] = useState<Identity | null>(null)
  const isVerified = identity !== null

  // Their BVN is the only source of these details, so a new BVN replaces everything the last one filled in.
  const fill = useFillPerson(path, { exact: true })

  /** Copies the verified person's name, date of birth, phone and email into their fields. */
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
        placeholder="11 digits, fills in their details"
        isCheckable={(value) => /^\d{11}$/.test(value)}
        request={(value) => verifyBvnRequest({ bvn_number: value })}
        onVerified={fillPerson}
        span
      />
      <fieldset aria-label="Details" className="grid gap-x-5 gap-y-5 sm:col-span-2 sm:grid-cols-2">
        <NameFields prefix={path} isEditable={!isVerified || isNameMissing} />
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
