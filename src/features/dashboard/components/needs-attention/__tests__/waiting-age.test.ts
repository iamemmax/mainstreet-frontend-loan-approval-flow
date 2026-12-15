import { daysWaiting, waitingText, waitingTone } from "../waiting-age"

describe("how long an application has waited", () => {
  const now = new Date("2026-12-12T15:00:00Z")

  it("counts whole days since it last moved, never below zero", () => {
    expect(daysWaiting("2026-12-12T08:00:00Z", now)).toBe(0)
    expect(daysWaiting("2026-12-02T08:00:00Z", now)).toBe(10)
    expect(daysWaiting("2026-12-13T08:00:00Z", now)).toBe(0)
  })

  it("turns amber after 3 days and red after 7", () => {
    expect(waitingTone(2)).toBe("neutral")
    expect(waitingTone(3)).toBe("warning")
    expect(waitingTone(7)).toBe("danger")
  })

  it("reads plainly", () => {
    expect(waitingText(0)).toBe("Today")
    expect(waitingText(1)).toBe("1 day")
    expect(waitingText(12)).toBe("12 days")
  })
})
