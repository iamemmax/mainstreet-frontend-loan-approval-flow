import { workTypeLabel } from "../work-type-label"

describe("workTypeLabel", () => {
  it.each([
    ["Services", "Service rendered"],
    ["Professional service", "Service rendered"],
    ["Trade", "Goods traded"],
    ["Agriculture", "Produce or livestock"],
    ["Manufacturing", "Products made"],
    ["Mining", "Type of work"],
    [undefined, "Type of work"],
  ])("calls the field for %s %s", (sector, label) => {
    expect(workTypeLabel(sector)).toBe(label)
  })
})
