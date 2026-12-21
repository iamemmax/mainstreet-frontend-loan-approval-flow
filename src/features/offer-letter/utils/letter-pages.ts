/**
 * Draws an offer letter as A4 pages, like the bank's headed paper: the letterhead at the top of the first page, the
 * directors' footer (`[data-page-footer]`) at its foot and the watermark (`[data-watermark]`) in its middle. The letter is cut into pages only between blocks (a paragraph, a table row, a list item), never through a
 * line of text, and never inside a part marked to keep together, such as the schedule with its heading.
 */

export const PAGE_WIDTH_MM = 210
export const PAGE_HEIGHT_MM = 297
/** Space above and below the letter on every page. */
const MARGIN_Y_MM = 8
/** Space kept between the letter and the footer on the first page. */
const FOOTER_GAP_MM = 4
/** Drawn at twice the letter's CSS size, sharp enough to print. */
const PIXEL_RATIO = 2

/** Blocks a page may end after. */
const BREAKABLE = "p, li, tr, h2, address, header, footer, table, section, dl > div, article > div > div"

/** Each place a page may end, in CSS pixels from the top of the letter, lowest first. */
function breakPoints(letter: HTMLElement, pageHeight: number): number[] {
  const top = letter.getBoundingClientRect().top
  // Parts that must stay whole, unless they're taller than a page and can't.
  const keepTogether = [...letter.querySelectorAll<HTMLElement>(".break-inside-avoid")]
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.height < pageHeight)
  const points = new Set<number>()
  for (const element of letter.querySelectorAll<HTMLElement>(BREAKABLE)) {
    const bottom = Math.round(element.getBoundingClientRect().bottom - top)
    const splitsAPart = keepTogether.some((rect) => rect.top - top < bottom - 1 && rect.bottom - top > bottom + 1)
    if (!splitsAPart) points.add(bottom)
  }
  return [...points].sort((first, second) => first - second)
}

/** Where the page starting at `start` ends: the lowest break that fits in `room`, or a full page when none does. */
function pageEnd(start: number, room: number, total: number, points: number[]): number {
  const limit = start + room
  if (limit >= total) return total
  let end = limit
  for (const point of points) {
    if (point > limit) break
    // Fill at least half a page, so one tall block doesn't leave a near-empty page.
    if (point > start + room / 2) end = point
  }
  return end
}

/** Loads an image from a URL (here, data URLs only). */
function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  return image.decode().then(() => image)
}

/** Leaves the on-screen watermark out of the letter's drawing; the first page places it, centred. */
function isNotWatermark(node: HTMLElement): boolean {
  return !(node instanceof HTMLElement && node.hasAttribute("data-watermark"))
}

/** Where a part sits in the drawn letter, in canvas pixels. */
interface Region {
  left: number
  top: number
  width: number
  height: number
}

/** What every page is made from, measured once. */
interface PageParts {
  /** The whole letter drawn once, footer included; pages take their strips and the footer from it. */
  letter: HTMLCanvasElement
  footer: Region | null
  watermark: HTMLImageElement | null
  /** A band down the side (`[data-page-rail]`) to run the full height of every page, with its colour. */
  rail: { left: number; width: number; colour: string } | null
  /** Where the letter's body ends (the footer's top, when it has one), in CSS pixels. */
  bodyHeight: number
}

/** The footer's place in the drawn letter. */
function footerRegion(letter: HTMLElement, footer: HTMLElement): Region {
  const outer = letter.getBoundingClientRect()
  const inner = footer.getBoundingClientRect()
  return {
    left: (inner.left - outer.left) * PIXEL_RATIO,
    top: (inner.top - outer.top) * PIXEL_RATIO,
    width: inner.width * PIXEL_RATIO,
    height: inner.height * PIXEL_RATIO,
  }
}

/** The side band's place and colour, so every page can run it edge to edge, margins included. */
function railOf(letter: HTMLElement): PageParts["rail"] {
  const rail = letter.querySelector<HTMLElement>("[data-page-rail]")
  if (!rail) return null
  const left = (rail.getBoundingClientRect().left - letter.getBoundingClientRect().left) * PIXEL_RATIO
  return { left, width: rail.offsetWidth * PIXEL_RATIO, colour: getComputedStyle(rail).backgroundColor }
}

/** Draws the letter and loads its watermark, ready to lay out on pages. */
async function pagePartsOf(letter: HTMLElement): Promise<PageParts> {
  const { toCanvas } = await import("html-to-image")
  const footerElement = letter.querySelector<HTMLElement>("[data-page-footer]")
  const watermarkUrl = letter.querySelector<HTMLElement>("[data-watermark]")?.dataset.watermark
  const [drawn, watermark] = await Promise.all([
    toCanvas(letter, { pixelRatio: PIXEL_RATIO, backgroundColor: "#ffffff", cacheBust: true, filter: isNotWatermark }),
    watermarkUrl ? loadImage(watermarkUrl) : null,
  ])
  const footer = footerElement ? footerRegion(letter, footerElement) : null
  return {
    letter: drawn,
    footer,
    watermark,
    rail: railOf(letter),
    // Stop a little above the footer's rule, so no sliver of it shows at the end of the last page.
    bodyHeight: footer ? Math.floor(footer.top / PIXEL_RATIO) - 2 : letter.offsetHeight,
  }
}

/**
 * One page: the watermark first (first page only), then a strip of the letter and, on the first page, the footer at its foot. Both
 * are multiplied onto the page like ink on paper, so the watermark shows through the white and never over the text.
 */
function drawPage(parts: PageParts, start: number, end: number, isFirst: boolean): string {
  const page = document.createElement("canvas")
  page.width = parts.letter.width
  page.height = Math.round((page.width * PAGE_HEIGHT_MM) / PAGE_WIDTH_MM)
  const context = page.getContext("2d")
  if (!context) return page.toDataURL("image/jpeg", 0.92)
  const margin = (MARGIN_Y_MM * page.width) / PAGE_WIDTH_MM
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, page.width, page.height)
  if (isFirst && parts.watermark) context.drawImage(parts.watermark, 0, 0, page.width, page.height)
  context.globalCompositeOperation = "multiply"
  const top = Math.round(start * PIXEL_RATIO)
  const height = Math.round((end - start) * PIXEL_RATIO)
  context.drawImage(parts.letter, 0, top, page.width, height, 0, margin, page.width, height)
  const footer = parts.footer
  if (isFirst && footer) {
    const footerTop = page.height - margin - footer.height
    context.drawImage(
      parts.letter,
      footer.left,
      footer.top,
      footer.width,
      footer.height,
      footer.left,
      footerTop,
      footer.width,
      footer.height,
    )
  }
  // Painted over, not multiplied, so the band keeps its colour where the letter's own copy of it lies beneath.
  if (parts.rail) {
    context.globalCompositeOperation = "source-over"
    context.fillStyle = parts.rail.colour
    context.fillRect(parts.rail.left, 0, parts.rail.width, page.height)
  }
  return page.toDataURL("image/jpeg", 0.92)
}

/**
 * The letter as A4 pages, each a JPEG data URL of the whole page. The first page leaves room at its foot for the
 * directors' footer. The PDF libraries load only when this runs.
 */
export async function letterPages(letter: HTMLElement): Promise<string[]> {
  const parts = await pagePartsOf(letter)
  const pixelsPerMm = letter.offsetWidth / PAGE_WIDTH_MM
  // How much of the letter fits on a page, in CSS pixels, and on the first page above its footer.
  const pageRoom = (PAGE_HEIGHT_MM - MARGIN_Y_MM * 2) * pixelsPerMm
  const footerRoom = parts.footer ? parts.footer.height / PIXEL_RATIO + FOOTER_GAP_MM * pixelsPerMm : 0
  const points = breakPoints(letter, pageRoom)
  const pages: string[] = []
  let start = 0
  while (start < parts.bodyHeight - 1) {
    const isFirst = pages.length === 0
    const end = pageEnd(start, isFirst ? pageRoom - footerRoom : pageRoom, parts.bodyHeight, points)
    pages.push(drawPage(parts, start, end, isFirst))
    start = end
  }
  return pages
}
