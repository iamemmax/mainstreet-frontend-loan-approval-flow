import type { OfferWatermark } from "../../types/offer-letter"
import { watermarkStyle } from "../letter-watermark"

const base: OfferWatermark = { kind: "text", text: "PROVISIONAL", image: "", strength: "light" }

/** The SVG inside the style's background image. */
function svgOf(watermark: OfferWatermark): string {
  const image = String(watermarkStyle(watermark)?.backgroundImage)
  return decodeURIComponent(image.slice(image.indexOf(",") + 1, -2))
}

describe("watermarkStyle", () => {
  it("has nothing to show for none, blank words or a missing image", () => {
    expect(watermarkStyle({ ...base, kind: "none" })).toBeNull()
    expect(watermarkStyle({ ...base, text: "  " })).toBeNull()
    expect(watermarkStyle({ ...base, kind: "image" })).toBeNull()
  })

  it("sits on the first page only, in Geist", () => {
    expect(watermarkStyle(base)).toMatchObject({ backgroundRepeat: "no-repeat", backgroundSize: "100% auto" })
    expect(svgOf(base)).toContain("font-family:MarkFont")
  })

  it("writes the words safely, stronger as the strength goes up", () => {
    expect(svgOf({ ...base, text: "A & <B>" })).toContain(">A &amp; &lt;B&gt;</text>")
    expect(svgOf(base)).toContain('fill-opacity="0.05"')
    expect(svgOf({ ...base, strength: "strong" })).toContain('fill-opacity="0.14"')
  })

  it("centres an uploaded image", () => {
    expect(svgOf({ ...base, kind: "image", image: "data:image/png;base64,AAA" })).toContain(
      '<image href="data:image/png;base64,AAA"',
    )
  })

  it("draws the bank's anniversary mark with the years set, or 17 without", () => {
    expect(svgOf({ ...base, kind: "bank", years: "18" })).toContain(">18</text>")
    expect(svgOf({ ...base, kind: "bank" })).toContain(">17</text>")
    expect(svgOf({ ...base, kind: "bank", years: "18" })).toContain("ANNIVERSARY")
  })
})
