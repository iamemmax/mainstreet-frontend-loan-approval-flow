"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { verifyBvnRequest } from "@/features/api/identities/verify-bvn"
import { useSectors } from "@/features/api/sectors/list-sectors"
import type { AccountVerification } from "@/features/api/types/account-verification/account-verification.types"
import { cn } from "@/lib/utils"
import { Section } from "../new-application/fields"
import { AccountVerify } from "./account-verify"
import { ApplicantIdentityFields } from "./applicant-identity-fields"
import { SelectField, TextField } from "./form-fields"
import { IdentityField } from "./identity-field"
import { NameFields } from "./name-fields"
import { useFillPerson } from "./use-fill-person"
import { WorkTypeSelect } from "./work-type-select"
import type { LoanApplicationFormValues } from "./schema"

interface ApplicantStepProps {
  /** The last verified account, or null. Until the current number is verified, the details stay locked. */
  verified: AccountVerification | null
  onVerified: (account: AccountVerification) => void
  /** Editing a booked application: its applicant was verified when it was booked, so nothing is locked. */
  isEditing: boolean
}

/** "Blurred and locked" styling for a part of the step that waits on a verification. */
function lockedClass(isLocked: boolean) {
  return cn(
    "transition-[filter,opacity] duration-300",
    isLocked && "pointer-events-none opacity-60 blur-[3px] select-none",
  )
}

/** What a picker says before its options are ready. */
function pickerPlaceholder(isPending: boolean, isError: boolean, ready: string) {
  if (isPending) return "Loading…"
  if (isError) return "Couldn't load"
  return ready
}

/**
 * Step 2: the bank account first. The applicant banks with us, so their BVN was verified when the account was
 * opened: a verified account fills in their details and unlocks the step straight away. Names come from the account
 * and can't be changed; verifying the BVN again is optional and adds the middle name from its record.
 */
export function ApplicantStep({ verified, onVerified, isEditing }: ApplicantStepProps) {
  const form = useFormContext<LoanApplicationFormValues>()
  const [segment, accountNumber, sectorId] = useWatch({
    control: form.control,
    name: ["segment", "loan_applicant.account_number", "loan_applicant.sector_id"],
  })
  const isVerified = verified?.account_number === accountNumber
  // A booked application's account was verified when it was booked.
  const isUnlocked = isEditing || isVerified
  const fillApplicant = useFillPerson("loan_applicant")
  const isSme = segment === "SME"
  const sectors = useSectors({ is_active: true, page_size: 100 })

  return (
    <>
      <Section title="Bank account" description="Verify the applicant's account to fill in their details.">
        <AccountVerify verified={verified} onVerified={onVerified} />
      </Section>
      {/* Blurred and locked until the account is verified, as everything in it comes from the account. */}
      <fieldset disabled={!isUnlocked} className={cn("flex flex-col gap-5", lockedClass(!isUnlocked))}>
        <Section
          title={isSme ? "Business owner" : "Applicant"}
          description={
            isUnlocked ? "Check the details from the account and complete the rest." : "Verify the account first."
          }
        >
          <IdentityField
            name="loan_applicant.bvn"
            label="BVN"
            kind="digits"
            maxLength={11}
            placeholder="11 digits"
            isCheckable={(value) => /^\d{11}$/.test(value)}
            request={(value) => verifyBvnRequest({ bvn_number: value })}
            onVerified={fillApplicant}
            span
          />
          <NameFields prefix="loan_applicant" isEditable={false} />
          <TextField name="loan_applicant.account_name" label="Account name" span />
          <TextField name="loan_applicant.email" label="Email" type="email" autoComplete="off" />
          <TextField name="loan_applicant.phone" label="Phone" kind="digits" type="tel" autoComplete="off" />
          <TextField name="loan_applicant.date_of_birth" label="Date of birth" type="date" />
          <TextField name="loan_applicant.state" label="State" />
          <TextField name="loan_applicant.address" label="Home address" span />
          <ApplicantIdentityFields isSme={isSme} />
        </Section>
        <Section title={isSme ? "Business" : "Work"} description="What the applicant does, and where.">
          <SelectField
            name="loan_applicant.sector_id"
            label="Sector"
            options={sectors.data?.results.map((sector) => ({ value: sector.id, label: sector.name })) ?? []}
            disabled={!isUnlocked || sectors.isPending || sectors.isError}
            placeholder={pickerPlaceholder(sectors.isPending, sectors.isError, "Choose a sector")}
            onChange={() => form.setValue("loan_applicant.type_of_work_id", "")}
          />
          <WorkTypeSelect
            sectorId={sectorId}
            sectorName={sectors.data?.results.find((sector) => sector.id === sectorId)?.name}
            disabled={!isUnlocked}
          />
          <TextField
            name="loan_applicant.years_in_operation"
            label={isSme ? "Years in operation" : "Years in this work"}
            kind="amount"
          />
          {isSme && <TextField name="loan_applicant.tin_number" label="TIN" autoComplete="off" />}
          <TextField name="loan_applicant.business_address" label={isSme ? "Business address" : "Work address"} span />
          {isSme && <TextField name="loan_applicant.registered_address" label="Registered address" span />}
        </Section>
      </fieldset>
    </>
  )
}
