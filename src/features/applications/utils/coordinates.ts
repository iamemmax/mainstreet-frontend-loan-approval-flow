/** A point on the map, in decimal degrees. */
export interface Coordinates {
  latitude: number
  longitude: number
}

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`

/**
 * Where coordinates sit in the things people paste, most precise first: a Google Maps place link's pin
 * (`!3d6.52!4d3.37`), the map's centre (`@6.52,3.37,17z`), a search or directions link (`?q=6.52,3.37`), or the
 * plain "6.52, 3.37" that Google Maps copies when you right-click a spot.
 */
const PATTERNS = [
  new RegExp(String.raw`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(String.raw`@${NUMBER},${NUMBER}`),
  new RegExp(String.raw`[?&](?:q|query|ll|destination|center)=${NUMBER},\s*${NUMBER}`),
  new RegExp(String.raw`^\s*\(?${NUMBER}\s*,\s*${NUMBER}\)?\s*$`),
]

/** True for a latitude and longitude that exist on the map. */
function isOnMap(latitude: number, longitude: number) {
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
}

/** The coordinates in a Google Maps link or a "lat, lng" pair, or null when there are none. */
export function parseCoordinates(text: string): Coordinates | null {
  let decoded = text.trim()
  try {
    // Links often carry the comma as %2C.
    decoded = decodeURIComponent(decoded)
  } catch {
    // Not URL-encoded: read it as typed.
  }
  for (const pattern of PATTERNS) {
    const match = decoded.match(pattern)
    if (!match) continue
    const latitude = Number(match[1])
    const longitude = Number(match[2])
    if (isOnMap(latitude, longitude)) return { latitude, longitude }
  }
  return null
}

/** True for a Google Maps short link, which hides its coordinates until it's opened. */
export function isShortMapLink(text: string): boolean {
  return /(?:maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(text)
}

/** "6.524379, 3.379206": six decimals is about 10 cm, more than enough for a property. */
export function formatCoordinates({ latitude, longitude }: Coordinates): string {
  return `${Number(latitude.toFixed(6))}, ${Number(longitude.toFixed(6))}`
}

/** A Google Maps link that drops a pin on the coordinates. */
export function googleMapsUrl({ latitude, longitude }: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
}

/** The API's own names for property, until it adopts the REAL_ESTATE_ types. */
const OLDER_PROPERTY_TYPES = ["LAND", "BUILDING"]

/** Real estate is the only collateral pinned on the map. */
export function isRealEstate(collateralType: string): boolean {
  return collateralType.startsWith("REAL_ESTATE") || OLDER_PROPERTY_TYPES.includes(collateralType)
}
