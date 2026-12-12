import { needsPin } from "@/features/auth/hooks/use-auth-actions"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import { setPinFormSchema } from "../schemas"

jest.mock("next/navigation", () => ({ useRouter: jest.fn() }))

const valid = { pin: "2580", confirm_pin: "2580", password: "Secret!2026" }

describe("setting the security PIN", () => {
  it("takes 4 digits typed twice and the password", () => {
    expect(setPinFormSchema.safeParse(valid).success).toBe(true)
    expect(setPinFormSchema.safeParse({ ...valid, confirm_pin: "2581" }).success).toBe(false)
    expect(setPinFormSchema.safeParse({ ...valid, pin: "258", confirm_pin: "258" }).success).toBe(false)
    expect(setPinFormSchema.safeParse({ ...valid, password: "" }).success).toBe(false)
  })

  it("refuses easy PINs: repeated digits or a straight run", () => {
    for (const pin of ["1111", "1234", "9876"]) {
      expect(setPinFormSchema.safeParse({ ...valid, pin, confirm_pin: pin }).success).toBe(false)
    }
  })

  it("asks everyone but system administrators for a PIN at sign-in until they have one", () => {
    const user = (role: CurrentUser["role"], has_pin: boolean) => ({ role, has_pin }) as CurrentUser
    expect(needsPin(user("RELATIONSHIP_OFFICER", false))).toBe(true)
    expect(needsPin(user("MCC", false))).toBe(true)
    expect(needsPin(user("RELATIONSHIP_OFFICER", true))).toBe(false)
    expect(needsPin(user("SYSTEM_ADMINISTRATOR", false))).toBe(false)
  })
})
