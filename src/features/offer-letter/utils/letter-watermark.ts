import type { CSSProperties } from "react"
import type { OfferWatermark, WatermarkStrength } from "../types/offer-letter"
import { anniversaryMarkSvg } from "./anniversary-mark"
import { MARK_FONT, MARK_FONT_URL } from "./mark-font"

/** An A4 page at the letter's width: 794px wide and about 1123px tall, so the mark sits in the first page's middle. */
export const PAGE_TILE_WIDTH = 794
export const PAGE_TILE_HEIGHT = 1123

/** Bold words need far less ink than a picture to show through. */
const TEXT_OPACITY: Record<WatermarkStrength, number> = { light: 0.05, medium: 0.09, strong: 0.14 }
const IMAGE_OPACITY: Record<WatermarkStrength, number> = { light: 0.1, medium: 0.17, strong: 0.26 }

const FONT_STYLE = `<style>@font-face{font-family:MarkFont;font-weight:100 900;src:url(${MARK_FONT_URL}) format("woff2")}</style>`

/** The brand plum, as the text watermark's colour. */
const WATERMARK_COLOUR = "#6e1d63"

/** Escapes text for use inside SVG markup. */
function escapeXml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

/** A font size that fits the words across the page on the diagonal: big for one word, smaller for a phrase. */
function fontSizeFor(text: string): number {
  return Math.round(Math.min(130, 1150 / Math.max(text.length, 1)))
}

/** An image centred on the page, `width` across, as on the bank's headed paper. */
function imageMark(href: string, width: number, opacity: number): string {
  return (
    `<image href="${href}" x="${(PAGE_TILE_WIDTH - width) / 2}" y="${(PAGE_TILE_HEIGHT - width) / 2}" ` +
    `width="${width}" height="${width}" preserveAspectRatio="xMidYMid meet" opacity="${opacity}"/>`
  )
}

/** The words on a diagonal across the middle of the page. */
function textMark(text: string, opacity: number): string {
  const centre = `${PAGE_TILE_WIDTH / 2} ${PAGE_TILE_HEIGHT / 2}`
  return (
    `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" transform="rotate(-30 ${centre})" ` +
    `font-family="${MARK_FONT}" font-weight="900" letter-spacing="8" font-size="${fontSizeFor(text)}" ` +
    `fill="${WATERMARK_COLOUR}" fill-opacity="${opacity}">${escapeXml(text)}</text>`
  )
}

/** The mark for one page, or null when there's nothing to show. */
function markOf(watermark: OfferWatermark): string | null {
  const imageOpacity = IMAGE_OPACITY[watermark.strength]
  if (watermark.kind === "bank") {
    const mark = anniversaryMarkSvg(watermark.years ?? "", PAGE_TILE_WIDTH / 2, PAGE_TILE_HEIGHT / 2)
    return `<g opacity="${imageOpacity}">${mark}</g>`
  }
  if (watermark.kind === "image" && watermark.image)
    return imageMark(watermark.image, PAGE_TILE_WIDTH / 2, imageOpacity)
  if (watermark.kind === "text" && watermark.text.trim()) {
    return textMark(watermark.text.trim(), TEXT_OPACITY[watermark.strength])
  }
  return null
}

/** One A4 page's watermark as an SVG data URL, or null when there's none. */
export function watermarkPageUrl(watermark: OfferWatermark): string | null {
  const mark = markOf(watermark)
  if (!mark) return null
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_TILE_WIDTH} ${PAGE_TILE_HEIGHT}">${FONT_STYLE}${mark}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** The style for a layer over the letter on screen with the watermark in the first page's middle, or null for none. */
export function watermarkStyle(watermark: OfferWatermark): CSSProperties | null {
  const url = watermarkPageUrl(watermark)
  if (!url) return null
  return {
    backgroundImage: `url("${url}")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "100% auto",
  }
}
