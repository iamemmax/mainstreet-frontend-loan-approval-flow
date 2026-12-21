"use client"

import { Controller, useFormContext } from "react-hook-form"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Label } from "@/components/ui/label"
import type { OfferLetter, OfferTemplate } from "../../types/offer-letter"
import type { EditorSectionId } from "./editor-sections"
import { FeesEditor } from "./fees-editor"
import { AreaField, DigitsField, FieldCard, FieldRow, NumberField, TextField } from "./letter-fields"
import { MarksEditor } from "./marks-editor"
import { ProductField } from "./product-field"
import { ScheduleEditor } from "./schedule-editor"
import { SignaturesEditor } from "./signatures-editor"

const PLACEHOLDER_HINT = "{{borrower}}, {{amount}}, {{facility}} and {{applicationDate}} fill in by themselves."

/** Months or days for the tenor. */
function TenorUnitField() {
  const { control } = useFormContext<OfferLetter>()
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-foreground/90">Counted in</Label>
      <Controller
        control={control}
        name="tenorUnit"
        render={({ field }) => (
          <SegmentedControl
            aria-label="Tenor counted in"
            options={[
              { value: "months", label: "Months" },
              { value: "days", label: "Days" },
            ]}
            value={field.value}
            onChange={field.onChange}
            className="flex h-10 [&>*]:flex-1"
          />
        )}
      />
    </div>
  )
}

/** The facility's fields. The term loan sets its first due date; the overdraft its expiry and what's payable. */
function FacilityFields({ template }: { template: OfferTemplate }) {
  return (
    <>
      <FieldCard title="The facility">
        <FieldRow>
          <ProductField />
          <TextField name="facilityType" label="Facility type" />
        </FieldRow>
        <TextField name="purpose" label="Purpose" />
        <NumberField name="amount" label="Amount" prefix="₦" />
        <FieldRow>
          <NumberField name="tenor" label="Tenor" />
          <TenorUnitField />
        </FieldRow>
      </FieldCard>
      <FieldCard title="Interest and repayment">
        <FieldRow className="@sm:grid-cols-[8rem_minmax(0,1fr)]">
          <TextField name="interestRate" label="Rate" suffix="%" />
          <TextField name="interestBasis" label="Applied" />
        </FieldRow>
        <TextField name="sourceOfRepayment" label="Source of repayment" />
        <TextField name="repaymentPattern" label="Repayment pattern" />
        {template === "term" ? (
          <TextField
            name="firstDueDate"
            label="First instalment due"
            type="date"
            hint="Each instalment after it is 30 days on, and the last one is the expiry date."
          />
        ) : (
          <FieldRow>
            <TextField name="expiryDate" label="Expires" type="date" />
            <TextField name="amountPayableNote" label="Amount payable" />
          </FieldRow>
        )}
      </FieldCard>
    </>
  )
}

/** The fields of one editor section. */
export function EditorSectionFields({ section, template }: { section: EditorSectionId; template: OfferTemplate }) {
  if (section === "letter") {
    return (
      <>
        <FieldCard>
          <FieldRow>
            <TextField name="date" label="Dated" type="date" />
            <TextField name="reference" label="Reference" />
          </FieldRow>
        </FieldCard>
        <FieldCard>
          <AreaField name="heading" label="Heading" rows={2} hint={PLACEHOLDER_HINT} />
          <AreaField name="intro" label="Opening paragraph" rows={5} />
        </FieldCard>
      </>
    )
  }
  if (section === "borrower") {
    return (
      <>
        <FieldCard title="Borrower">
          <TextField name="borrowerName" label="Name" />
          <FieldRow>
            <DigitsField name="borrowerBvn" label="BVN after the name" />
            <TextField name="applicationDate" label="Applied on" type="date" />
          </FieldRow>
          <TextField
            name="contactLine"
            label="For the attention of"
            hint="For a business: the director, with their BVN."
          />
        </FieldCard>
        <FieldCard title="Address">
          <AreaField name="address" label="Address" rows={4} hint="One line each, as it should print." />
        </FieldCard>
      </>
    )
  }
  if (section === "facility") return <FacilityFields template={template} />
  if (section === "charges") return <FeesEditor />
  if (section === "schedule") return <ScheduleEditor />
  if (section === "signatures") return <SignaturesEditor />
  if (section === "marks") return <MarksEditor />
  if (section === "securities") {
    return (
      <FieldCard>
        <AreaField name="securities" label="Securities" rows={7} hint="One per line; each prints as its own item." />
        <AreaField name="conditions" label="Conditions precedent to drawdown" rows={5} hint="One per line." />
      </FieldCard>
    )
  }
  return (
    <FieldCard>
      <AreaField
        name="clauses"
        label="Terms and conditions"
        rows={16}
        hint={`A blank line starts a new paragraph. ${PLACEHOLDER_HINT}`}
      />
      <AreaField name="closing" label="Closing paragraph" rows={3} />
    </FieldCard>
  )
}
