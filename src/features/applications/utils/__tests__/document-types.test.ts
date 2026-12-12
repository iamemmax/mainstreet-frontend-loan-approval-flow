import { collateralCover, saleValue } from "../collateral-cover"
import { fromDescription, toDescription } from "../document-types"

describe("document types", () => {
  it("saves the type at the start of the description", () => {
    expect(toDescription("Utility bill", "March 2026")).toBe("Utility bill: March 2026")
    expect(toDescription("Payslip", "  ")).toBe("Payslip")
    expect(toDescription("Other", " Shop lease ")).toBe("Shop lease")
  })

  it("reads the type back, and treats anything else as Other", () => {
    expect(fromDescription("Utility bill: March 2026")).toEqual({ type: "Utility bill", note: "March 2026" })
    expect(fromDescription("CAC certificate")).toEqual({ type: "CAC certificate", note: "" })
    expect(fromDescription("Signed offer letter")).toEqual({ type: "Other", note: "Signed offer letter" })
  })
})

describe("collateral cover", () => {
  it("values an item at its forced-sale value, or its estimate when none was given", () => {
    expect(saleValue({ estimated_value: "9000000", minimum_estimated_value: "7000000" })).toBe(7000000)
    expect(saleValue({ estimated_value: "9000000", minimum_estimated_value: "" })).toBe(9000000)
    expect(saleValue({ estimated_value: "9000000.00", minimum_estimated_value: null })).toBe(9000000)
  })

  it("says whether the items cover the loan, and by how much they fall short", () => {
    const one = [{ estimated_value: "2000000", minimum_estimated_value: "" }]
    expect(collateralCover(one, "1500000")).toMatchObject({ isCovered: true, shortfall: 0 })
    expect(collateralCover(one, "2500000")).toMatchObject({ isCovered: false, covered: 2000000, shortfall: 500000 })
    expect(collateralCover([], "1500000")).toMatchObject({ isCovered: false, shortfall: 1500000 })
  })
})
