import type { SystemConstants } from "@/features/api/types/constants/system-constants.types"
import { constantsToForm, formToPatch, systemSettingsSchema } from "../form-schema"

const CONSTANTS: SystemConstants = {
  credit_analyst_general_mail: "credit.analysts@mainstreetbank.ng",
  mcc_general_mail: "mcc@mainstreetbank.ng",
  bcc_general_mail: "",
  head_retail_loan_assessment_amount: "5000000.00",
  explanations: {},
  updated_by: null,
  updated_at: "2026-12-13T10:00:00Z",
}

describe("system settings form", () => {
  it("shows the amount in whole naira", () => {
    expect(constantsToForm(CONSTANTS).head_retail_loan_assessment_amount).toBe("5000000")
  })

  it("sends only what changed", () => {
    const saved = constantsToForm(CONSTANTS)
    const patch = formToPatch({ ...saved, mcc_general_mail: "", head_retail_loan_assessment_amount: "7500000" }, saved)
    expect(patch).toEqual({ mcc_general_mail: "", head_retail_loan_assessment_amount: "7500000.00" })
  })

  it("clears the amount when it's emptied", () => {
    const saved = constantsToForm(CONSTANTS)
    expect(formToPatch({ ...saved, head_retail_loan_assessment_amount: "" }, saved)).toEqual({
      head_retail_loan_assessment_amount: null,
    })
  })

  it("takes an empty inbox but not a malformed one", () => {
    const values = constantsToForm(CONSTANTS)
    expect(systemSettingsSchema.safeParse({ ...values, bcc_general_mail: "" }).success).toBe(true)
    expect(systemSettingsSchema.safeParse({ ...values, bcc_general_mail: "bcc@" }).success).toBe(false)
  })
})
