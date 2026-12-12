import { formatCoordinates, googleMapsUrl, isRealEstate, isShortMapLink, parseCoordinates } from "../coordinates"

describe("parseCoordinates", () => {
  it("reads a plain pair, as Google Maps copies it", () => {
    expect(parseCoordinates("6.524379, 3.379206")).toEqual({ latitude: 6.524379, longitude: 3.379206 })
    expect(parseCoordinates(" -33.8688,151.2093 ")).toEqual({ latitude: -33.8688, longitude: 151.2093 })
    expect(parseCoordinates("(6.5, 3.4)")).toEqual({ latitude: 6.5, longitude: 3.4 })
  })

  it("prefers a place link's pin over the map's centre", () => {
    const link =
      "https://www.google.com/maps/place/Lekki/@6.4400000,3.4500000,15z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d6.4474!4d3.4553"
    expect(parseCoordinates(link)).toEqual({ latitude: 6.4474, longitude: 3.4553 })
  })

  it("reads the centre of a map link and the query of a search link", () => {
    expect(parseCoordinates("https://www.google.com/maps/@6.6018,3.3515,17z")).toEqual({
      latitude: 6.6018,
      longitude: 3.3515,
    })
    expect(parseCoordinates("https://www.google.com/maps/search/?api=1&query=6.6018%2C3.3515")).toEqual({
      latitude: 6.6018,
      longitude: 3.3515,
    })
    expect(parseCoordinates("https://maps.google.com/?q=9.0765,7.3986")).toEqual({
      latitude: 9.0765,
      longitude: 7.3986,
    })
  })

  it("refuses text without coordinates, and points off the map", () => {
    expect(parseCoordinates("12 Admiralty Way, Lekki")).toBeNull()
    expect(parseCoordinates("95.1, 3.4")).toBeNull()
    expect(parseCoordinates("6.5, 190")).toBeNull()
    expect(parseCoordinates("")).toBeNull()
  })
})

describe("coordinate helpers", () => {
  it("spots a short link", () => {
    expect(isShortMapLink("https://maps.app.goo.gl/AbCd123")).toBe(true)
    expect(isShortMapLink("https://www.google.com/maps/@6.6,3.3,17z")).toBe(false)
  })

  it("formats and links a point", () => {
    expect(formatCoordinates({ latitude: 6.52437912, longitude: 3.3792 })).toBe("6.524379, 3.3792")
    expect(googleMapsUrl({ latitude: 6.5, longitude: 3.4 })).toBe(
      "https://www.google.com/maps/search/?api=1&query=6.5,3.4",
    )
  })

  it("knows which collateral is real estate", () => {
    expect(isRealEstate("REAL_ESTATE_LAND")).toBe(true)
    expect(isRealEstate("REAL_ESTATE_BUILDING")).toBe(true)
    expect(isRealEstate("VEHICLE_CAR")).toBe(false)
    // The API's current names for property.
    expect(isRealEstate("LAND")).toBe(true)
    expect(isRealEstate("BUILDING")).toBe(true)
    expect(isRealEstate("VEHICLE")).toBe(false)
  })
})
