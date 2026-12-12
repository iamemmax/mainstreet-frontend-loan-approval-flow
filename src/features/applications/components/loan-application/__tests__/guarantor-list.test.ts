import type { LoanApplicationFormValues } from "../schema"
import { blankApplication, emptyCollateral, emptyGuarantor } from "../schema"
import { hasGuarantorDetails, removeAllGuarantors, unlinkGuarantor } from "../guarantor-list"

/** A stand-in for the form's getValues and setValue, over plain values. */
function formOver(values: LoanApplicationFormValues) {
  return {
    values,
    getValues: ((name: keyof LoanApplicationFormValues) => values[name]) as never,
    setValue: ((name: keyof LoanApplicationFormValues, value: never) => {
      values[name] = value
    }) as never,
  }
}

function withThreeGuarantors() {
  const values = blankApplication()
  values.guarantors = [
    { ...emptyGuarantor(), first_name: "Ada" },
    { ...emptyGuarantor(), first_name: "Musa" },
    { ...emptyGuarantor(), first_name: "Kemi" },
  ]
  values.collaterals = [
    { ...emptyCollateral(), owner: "GUARANTOR", guarantor: 1 },
    { ...emptyCollateral(), owner: "GUARANTOR", guarantor: 2 },
  ]
  return values
}

describe("guarantor list", () => {
  it("unnames what a removed guarantor owned, and moves later guarantors' items down a place", () => {
    const form = formOver(withThreeGuarantors())
    unlinkGuarantor(form, 1)
    expect(form.values.collaterals.map((item) => item.guarantor)).toEqual([null, 1])
  })

  it("removes them all when skipping, leaving their collateral to be given a new owner", () => {
    const form = formOver(withThreeGuarantors())
    removeAllGuarantors(form)
    expect(form.values.guarantors).toEqual([])
    expect(form.values.collaterals.map((item) => item.guarantor)).toEqual([null, null])
  })

  it("asks before skipping only when something was typed for a guarantor", () => {
    expect(hasGuarantorDetails([emptyGuarantor(), emptyGuarantor()])).toBe(false)
    expect(hasGuarantorDetails([emptyGuarantor(), { ...emptyGuarantor(), phone: "0803" }])).toBe(true)
    expect(hasGuarantorDetails([{ ...emptyGuarantor(), record_id: "g-1" }])).toBe(false)
  })
})
