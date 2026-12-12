import { detailLabel, emptyValues, LOOKUP_KINDS, LOOKUPS, readableDate, readableDetails } from "../lookups"

describe("identity lookups", () => {
  it("offers BVN, NIN, CAC and driver's licence, in that order", () => {
    expect(LOOKUP_KINDS.map((kind) => LOOKUPS[kind].label)).toEqual(["BVN", "NIN", "CAC", "Licence"])
  })

  it("starts each lookup with its own empty fields", () => {
    expect(emptyValues("BVN")).toEqual({ bvn_number: "" })
    expect(emptyValues("CAC")).toEqual({ rc_number: "", company_name: "" })
    expect(emptyValues("DRIVERS_LICENSE")).toEqual({ license_number: "", first_name: "", last_name: "" })
  })

  it("checks the details with the API's rules before sending them", () => {
    expect(LOOKUPS.BVN.validate({ bvn_number: "1234" })).toEqual({ bvn_number: "BVN must be 11 digits" })
    expect(LOOKUPS.BVN.validate({ bvn_number: "22212344648" })).toBeNull()
    expect(LOOKUPS.CAC.validate({ rc_number: "RC123", company_name: "" })).toEqual({
      company_name: "Enter the company name",
    })
  })

  it("labels the result with the number looked up", () => {
    expect(LOOKUPS.CAC.identifierOf({ rc_number: "rc123", company_name: "Acme" })).toBe("RC123")
    expect(LOOKUPS.NIN.identifierOf({ nin_number: "12345678901" })).toBe("12345678901")
  })

  it("shows the service's extra details that read as text", () => {
    expect(detailLabel("business_address")).toBe("Business address")
    expect(
      readableDetails({ business_address: "12 Marina, Lagos", registration_date: "", shares: 1000, nested: { a: 1 } }),
    ).toEqual([
      ["Business address", "12 Marina, Lagos"],
      ["Shares", "1000"],
    ])
    expect(readableDetails({ registration_date: "2017-03-14" })).toEqual([["Registration date", "14 Mar 2017"]])
    expect(readableDate("12/04/1985")).toBe("12/04/1985")
  })
})
