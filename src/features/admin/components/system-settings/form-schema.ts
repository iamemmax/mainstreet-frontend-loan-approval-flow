import { z } from "zod"
import type { SystemConstants, SystemConstantsPatch } from "@/features/api/types/constants/system-constants.types"

/** An email address, or nothing: empty sends that team's emails to each member instead. */
const teamEmail = z
  .string()
  .trim()
  .max(254, "Keep the address under 254 characters")
  .refine((value) => value === "" || z.email().safeParse(value).success, "Enter an email address, or leave it empty")

/** The system settings form. The amount is whole naira, kept as digits while typing. */
export const systemSettingsSchema = z.object({
  credit_analyst_general_mail: teamEmail,
  mcc_general_mail: teamEmail,
  bcc_general_mail: teamEmail,
  credit_admin_general_mail: teamEmail,
  head_retail_loan_assessment_amount: z.string().regex(/^\d*$/, "Enter an amount"),
})

export type SystemSettingsValues = z.infer<typeof systemSettingsSchema>

export type TeamEmailField = Exclude<keyof SystemSettingsValues, "head_retail_loan_assessment_amount">

/** The team inboxes, in the order applications reach them. */
export const TEAM_EMAIL_FIELDS: { name: TeamEmailField; label: string; description: string }[] = [
  {
    name: "credit_analyst_general_mail",
    label: "Credit analysts",
    description: "Emailed when an application is sent on or returned to the credit analysts.",
  },
  {
    name: "mcc_general_mail",
    label: "MCC",
    description: "Emailed when an application is sent on or returned to MCC, or recommended to the next MCC level.",
  },
  {
    name: "bcc_general_mail",
    label: "BCC",
    description: "Emailed when an application is sent on to BCC.",
  },
  {
    name: "credit_admin_general_mail",
    label: "Credit admins",
    description: "Emailed when MCC or BCC gives an application the final approval, for the credit admin to disburse.",
  },
]

/** "5000000.00" → "5000000": the form works in whole naira. */
function wholeDigits(decimal: string | null): string {
  if (decimal === null) return ""
  return String(Math.round(Number(decimal)))
}

/** The saved constants as form values. */
export function constantsToForm(constants: SystemConstants): SystemSettingsValues {
  return {
    credit_analyst_general_mail: constants.credit_analyst_general_mail,
    mcc_general_mail: constants.mcc_general_mail,
    bcc_general_mail: constants.bcc_general_mail,
    credit_admin_general_mail: constants.credit_admin_general_mail,
    head_retail_loan_assessment_amount: wholeDigits(constants.head_retail_loan_assessment_amount),
  }
}

/** Only the fields the administrator changed, ready to send. */
export function formToPatch(values: SystemSettingsValues, saved: SystemSettingsValues): SystemConstantsPatch {
  const patch: SystemConstantsPatch = {}
  for (const field of TEAM_EMAIL_FIELDS) {
    if (values[field.name] !== saved[field.name]) patch[field.name] = values[field.name]
  }
  const amount = values.head_retail_loan_assessment_amount
  if (amount !== saved.head_retail_loan_assessment_amount) {
    patch.head_retail_loan_assessment_amount = amount === "" ? null : `${amount}.00`
  }
  return patch
}
