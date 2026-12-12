import { collateralSchema, isCollateralType } from "@/features/api/schemas/loans/loans.schema"

/** A collateral as the API sends it today, with its own type names. */
const COLLATERAL = {
  id: "c1",
  owner: "BORROWER",
  owner_label: "Borrower",
  guarantor: null,
  guarantor_id: null,
  guarantor_name: null,
  collateral_type: "LAND",
  collateral_type_label: "Land",
  name: "Plot in Epe",
  description: "",
  estimated_value: "9000000.00",
  minimum_estimated_value: null,
  documents: [],
}

describe("reading an application's collateral", () => {
  it("opens collateral whose type the form doesn't offer, instead of failing the whole application", () => {
    const parsed = collateralSchema.parse(COLLATERAL)
    expect(parsed.collateral_type).toBe("LAND")
    expect(parsed).toMatchObject({ address: "", latitude: null, longitude: null })
  })

  it("knows which types the form offers", () => {
    expect(isCollateralType("REAL_ESTATE_LAND")).toBe(true)
    expect(isCollateralType("LAND")).toBe(false)
  })
})
