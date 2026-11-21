import type { Identity } from "@/features/api/types/identities/identities.types"
import { cacAddress, middleNameOf, personPrefill, toIsoDate, toLocalPhone, verifiedHint } from "../identity-prefill"

const IDENTITY: Identity = {
  id: "i1",
  identity_type: "BVN",
  identity_type_label: "BVN",
  identifier: "22212344648",
  name: "Azubike Okafor",
  first_name: "Azubike",
  last_name: "Okafor",
  business_name: "",
  date_of_birth: "12-Apr-1985",
  phone_number: "+2348031234567",
  email: "",
  is_watchlisted: false,
  details: {},
  verified_by: null,
  verified_at: "2026-11-16T09:00:00+01:00",
}

describe("identity prefill", () => {
  it("reads the service's dates and phone numbers into the form's format", () => {
    expect(toIsoDate("1985-04-12")).toBe("1985-04-12")
    expect(toIsoDate("12-Apr-1985")).toBe("1985-04-12")
    expect(toIsoDate("12/04/1985")).toBe("1985-04-12")
    expect(toIsoDate("not a date")).toBe("")
    expect(toLocalPhone("+2348031234567")).toBe("08031234567")
    expect(toLocalPhone("08031234567")).toBe("08031234567")
  })

  it("fills in only what the service returned, so blank values don't clear a field", () => {
    expect(personPrefill(IDENTITY)).toEqual({
      first_name: "Azubike",
      last_name: "Okafor",
      date_of_birth: "1985-04-12",
      phone: "08031234567",
      middle_name: "",
    })
  })

  it("with exact, sets every field to what the record says, so nothing from another person is left", () => {
    expect(personPrefill({ ...IDENTITY, phone_number: "", date_of_birth: "" }, { exact: true })).toEqual({
      first_name: "Azubike",
      last_name: "Okafor",
      date_of_birth: "",
      phone: "",
      email: "",
      middle_name: "",
    })
  })

  it("takes the middle name from the full name on the record", () => {
    expect(middleNameOf({ ...IDENTITY, name: "Azubike Chukwuemeka Okafor" })).toBe("Chukwuemeka")
    expect(middleNameOf({ ...IDENTITY, name: "OKAFOR Azubike" })).toBe("")
  })

  it("reads a CAC address and warns about a watchlist match", () => {
    expect(cacAddress({ ...IDENTITY, details: { business_address: "Plot 4, Agege Motor Road" } })).toBe(
      "Plot 4, Agege Motor Road",
    )
    expect(cacAddress(IDENTITY)).toBe("")
    expect(verifiedHint(IDENTITY)).toEqual({ text: "Verified: Azubike Okafor" })
    expect(verifiedHint({ ...IDENTITY, is_watchlisted: true }).invalid).toBe(true)
  })
})
