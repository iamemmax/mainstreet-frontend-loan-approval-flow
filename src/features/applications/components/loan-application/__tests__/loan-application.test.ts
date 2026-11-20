import { blankApplication, loanApplicationFormSchema, type LoanApplicationFormValues } from "../schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { toLoanRequest } from "../to-request"

const FILE = { key: "loans/abc/statement.pdf", file_name: "statement.pdf", content_type: "application/pdf", size: 1200 }

/** A person with every field filled in; `bvn` keeps guarantors apart. */
function person(bvn: string) {
  return {
    first_name: "Ada",
    middle_name: "Ngozi",
    last_name: "Obi",
    email: "ada@example.com",
    phone: "08030000000",
    date_of_birth: "1990-05-01",
    address: "12 Allen Avenue, Ikeja",
    id_number: "A12345678",
    bvn,
    nin: "44444444444",
    occupation: "Trader",
    monthly_income: "250000",
    relationship_to_applicant: "Sister",
  }
}

/** An application that passes every rule. */
function completeApplication(): LoanApplicationFormValues {
  const blank = blankApplication()
  return {
    ...blank,
    loan: { loan_product_id: "p1", amount: "1500000", tenor_months: "6", purpose: "Restock the shop" },
    loan_applicant: {
      ...blank.loan_applicant,
      ...person("22222222222"),
      account_number: "0123456789",
      account_name: "ADA OBI",
      nin: "33333333333",
      sector_id: "s1",
      type_of_work_id: "w1",
      years_in_operation: "4",
      state: "Lagos",
      business_address: "Shop 4, Balogun Market",
    },
    next_of_kin: person("44444444444"),
    guarantors: [person("55555555555"), person("66666666666")],
    collaterals: [
      {
        owner: "BORROWER",
        guarantor: null,
        collateral_type: "VEHICLE",
        name: "Toyota Camry",
        description: "",
        estimated_value: "4000000",
        minimum_estimated_value: "",
        documents: [FILE],
      },
      {
        owner: "GUARANTOR",
        guarantor: 1,
        collateral_type: "LAND",
        name: "Plot in Epe",
        description: "With C of O",
        estimated_value: "9000000",
        minimum_estimated_value: "7000000",
        documents: [],
      },
    ],
    documents: [{ owner: "GUARANTOR", guarantor: 0, description: "Utility bill", file: FILE }],
    statements: [FILE],
  }
}

/** The messages the schema gives for these values. */
function problems(values: LoanApplicationFormValues) {
  const result = loanApplicationFormSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe("loan application form", () => {
  it("accepts a complete application", () => {
    expect(problems(completeApplication())).toEqual([])
  })

  it("needs identity numbers in full: the API no longer takes masked ones", () => {
    const values = completeApplication()
    const masked = {
      ...values.loan_applicant,
      bvn: "222\u2022\u2022\u2022\u20224648",
      account_number: "012\u2022\u2022\u20226789",
    }
    const messages = problems({ ...values, loan_applicant: masked })
    expect(messages).toContain("BVN must be 11 digits")
    expect(messages).toContain("Account number must be 10 digits")
  })

  it("needs collateral from the borrower and from a guarantor", () => {
    const values = completeApplication()
    expect(problems({ ...values, collaterals: [values.collaterals[0]] })).toContain(
      "Add at least one collateral from a guarantor",
    )
    expect(problems({ ...values, collaterals: [values.collaterals[1]] })).toContain(
      "Add at least one collateral from the borrower",
    )
  })

  it("rejects the same guarantor twice and a guarantor-owned item without a guarantor", () => {
    const values = completeApplication()
    const twice = { ...values, guarantors: [values.guarantors[0], values.guarantors[0]] }
    expect(problems(twice)).toContain("Already a guarantor")
    const unnamed = { ...values, documents: [{ ...values.documents[0], guarantor: null }] }
    expect(problems(unnamed)).toContain("Choose which guarantor")
  })

  it("rejects a minimum value above the estimate", () => {
    const values = completeApplication()
    const collaterals = [values.collaterals[0], { ...values.collaterals[1], minimum_estimated_value: "9500000" }]
    expect(problems({ ...values, collaterals })).toContain("Can't be more than the estimate")
  })

  it("shapes the request the loans API takes", () => {
    const request = toLoanRequest(completeApplication())
    expect(request.loan).toEqual({
      loan_product_id: "p1",
      purpose: "Restock the shop",
      amount: "1500000",
      tenor_months: 6,
    })
    expect(request.loan_applicant.years_in_operation).toBe(4)
    expect(request.collaterals[0]).toMatchObject({ owner: "BORROWER", guarantor: null, minimum_estimated_value: null })
    expect(request.collaterals[1]).toMatchObject({
      owner: "GUARANTOR",
      guarantor: 1,
      minimum_estimated_value: "7000000",
    })
    expect(request.documents).toEqual([{ owner: "GUARANTOR", guarantor: 0, description: "Utility bill", file: FILE }])
    expect(request.statements).toEqual([{ file: FILE }])
  })

  it("sends record ids back on an edit, keeps the branch and matches statements by file", () => {
    const values = completeApplication()
    values.guarantors[0].record_id = "g-1"
    values.collaterals[0].record_id = "c-1"
    values.statements = [FILE]
    const existing = {
      branch: { id: "b-1", name: "Ikeja" },
      statements: [{ id: "st-1", file: FILE }],
    } as unknown as LoanDetail
    const request = toLoanRequest(values, existing)
    expect(request.loan.branch_id).toBe("b-1")
    expect(request.guarantors[0]).toMatchObject({ id: "g-1" })
    expect(request.guarantors[0]).not.toHaveProperty("record_id")
    expect(request.guarantors[1]).not.toHaveProperty("id")
    expect(request.collaterals[0]).toMatchObject({ id: "c-1" })
    expect(request.statements).toEqual([{ id: "st-1", file: FILE }])
  })

  it("sends the middle name and everyone's NIN, and leaves blank optional numbers out", () => {
    const values = completeApplication()
    values.guarantors[0].nin = "12345678901"
    values.loan_applicant.id_number = ""
    values.loan_applicant.drivers_license_number = ""
    const request = toLoanRequest(values)
    expect(request.loan_applicant.middle_name).toBe("Ngozi")
    expect(request.guarantors[0].nin).toBe("12345678901")
    expect(request.loan_applicant).not.toHaveProperty("id_number")
    expect(request.loan_applicant).not.toHaveProperty("drivers_license_number")
  })

  it("needs every guarantor's NIN, in full", () => {
    const values = completeApplication()
    values.guarantors[0].nin = "1234"
    expect(problems(values)).toContain("NIN must be 11 digits")
  })
})

describe("editing an application with files", () => {
  it("never sends a file's signed link back", async () => {
    const { formValuesFromLoan } = await import("../from-loan")
    const file = {
      key: "uploads/x",
      file_name: "car.jpg",
      content_type: "image/jpeg",
      size: 10,
      url: "https://signed.example/car.jpg",
    }
    const loan = {
      loan_product: { id: "p1" },
      amount: "1500000.00",
      tenor_months: 6,
      purpose: "Restock",
      loan_applicant: { sector: { id: "s" }, type_of_work: { id: "w" }, years_in_operation: 3 },
      next_of_kin: { monthly_income: "1.00" },
      guarantors: [],
      collaterals: [{ id: "c1", estimated_value: "1.00", minimum_estimated_value: null, documents: [file] }],
      documents: [],
      statements: [{ id: "s1", file }],
    } as unknown as Parameters<typeof formValuesFromLoan>[0]
    const values = formValuesFromLoan(loan, "RETAIL")
    expect(values.collaterals[0].documents[0]).not.toHaveProperty("url")
    expect(values.statements[0]).toEqual({
      key: "uploads/x",
      file_name: "car.jpg",
      content_type: "image/jpeg",
      size: 10,
    })
  })
})
