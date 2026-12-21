import { MARK_FONT } from "./mark-font"

/**
 * The bank's anniversary mark from its headed paper, drawn as SVG so the number of years can change: "Mainstreet",
 * the years in pastel, a pink "YEARS" ribbon and a blue "ANNIVERSARY" band. Drawn on a page `width` wide, centred
 * on (`centreX`, `centreY`).
 */

/** The number shown when none is set: the bank's 17th year, as on its headed paper. */
export const DEFAULT_YEARS = "17"

const RIBBON = "#e78fb3"
const RIBBON_FOLD = "#cf6f98"
const BAND = "#a9c8ee"

/** The years' font size: large for one or two digits, smaller for three, so they stay over the ribbon. */
function yearsFontSize(years: string): number {
  return years.length <= 2 ? 250 : 180
}

/** One ribbon tail, folded behind the ribbon on the `side` given (-1 left, 1 right). */
function ribbonTail(edgeX: number, top: number, side: number): string {
  const outer = edgeX + side * 56
  const points = [
    [edgeX, top + 16],
    [outer, top + 16],
    [outer - side * 18, top + 48],
    [outer, top + 80],
    [edgeX, top + 80],
  ]
  return `<polygon points="${points.map(([x, y]) => `${x},${y}`).join(" ")}" fill="${RIBBON_FOLD}"/>`
}

/** The mark as SVG elements, for an <svg> that already has a page-sized viewBox. */
export function anniversaryMarkSvg(years: string, centreX: number, centreY: number): string {
  const shown = years.trim() || DEFAULT_YEARS
  const ribbonTop = centreY + 60
  const ribbonLeft = centreX - 170
  const ribbonRight = centreX + 170
  return [
    `<defs><linearGradient id="years-fill" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0" stop-color="#b9c8f0"/><stop offset="0.45" stop-color="#d7a8e0"/>`,
    `<stop offset="0.7" stop-color="#f0a8c4"/><stop offset="1" stop-color="#b6a4e8"/></linearGradient></defs>`,
    `<text x="${centreX}" y="${centreY - 200}" text-anchor="middle" font-family="${MARK_FONT}" font-weight="500" font-size="34" fill="#8d8494">Mainstreet</text>`,
    `<text x="${centreX}" y="${ribbonTop + 10}" text-anchor="middle" font-family="${MARK_FONT}" font-weight="900" `,
    `font-size="${yearsFontSize(shown)}" letter-spacing="-8" fill="url(#years-fill)">${shown.replace(/\D/g, "")}</text>`,
    ribbonTail(ribbonLeft, ribbonTop, -1),
    ribbonTail(ribbonRight, ribbonTop, 1),
    `<rect x="${ribbonLeft}" y="${ribbonTop}" width="${ribbonRight - ribbonLeft}" height="72" fill="${RIBBON}"/>`,
    `<text x="${centreX}" y="${ribbonTop + 50}" text-anchor="middle" font-family="${MARK_FONT}" font-weight="900" `,
    `font-size="44" letter-spacing="4" fill="#ffffff">• YEARS •</text>`,
    `<rect x="${centreX - 140}" y="${ribbonTop + 72}" width="280" height="44" fill="${BAND}"/>`,
    `<text x="${centreX}" y="${ribbonTop + 104}" text-anchor="middle" font-family="${MARK_FONT}" font-weight="800" `,
    `font-size="26" letter-spacing="3" fill="#ffffff">ANNIVERSARY</text>`,
  ].join("")
}
