/**
 * Images for a letter (signatures, stamps, watermarks): cropped to the ink, scaled to a sensible size, and with
 * the paper made transparent, so a drawn or scanned mark sits cleanly on the page. Returned as PNG data URLs.
 */

/** The largest size an image is kept at, in pixels, and what to say when the image is blank. */
export interface InkImageOptions {
  maxWidth: number
  maxHeight: number
  /** Shown when nothing but paper is left, e.g. "No stamp was found in that image." */
  emptyMessage: string
}

/** Signatures are wide and short; this is enough for print without bloating the letter. */
const SIGNATURE: InkImageOptions = {
  maxWidth: 640,
  maxHeight: 240,
  emptyMessage: "No signature was found in that image.",
}
/** Pixels at least this light (0–255) count as paper. */
const PAPER_LIGHTNESS = 215
/** Clear space kept around the ink, in pixels. */
const PADDING = 6

/** The box around every pixel that isn't fully transparent, or null for a blank canvas. */
function inkBounds(context: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = context.getImageData(0, 0, width, height)
  let top = height
  let left = width
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] === 0) continue
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > bottom) bottom = y
    }
  }
  if (right < 0) return null
  return { left, top, width: right - left + 1, height: bottom - top + 1 }
}

/** The canvas cropped to its ink, with a little space around it; empty string when nothing is drawn. */
export function trimmedSignature(canvas: HTMLCanvasElement): string {
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return ""
  const bounds = inkBounds(context, canvas.width, canvas.height)
  if (!bounds) return ""
  const cropped = document.createElement("canvas")
  cropped.width = bounds.width + PADDING * 2
  cropped.height = bounds.height + PADDING * 2
  cropped
    .getContext("2d")
    ?.drawImage(
      canvas,
      bounds.left,
      bounds.top,
      bounds.width,
      bounds.height,
      PADDING,
      PADDING,
      bounds.width,
      bounds.height,
    )
  return cropped.toDataURL("image/png")
}

/** Makes light, paper-coloured pixels transparent, keeping the ink. */
function clearPaper(context: CanvasRenderingContext2D, width: number, height: number) {
  const image = context.getImageData(0, 0, width, height)
  const { data } = image
  for (let index = 0; index < data.length; index += 4) {
    const lightness = (data[index] + data[index + 1] + data[index + 2]) / 3
    if (lightness >= PAPER_LIGHTNESS) data[index + 3] = 0
  }
  context.putImageData(image, 0, 0)
}

/** Loads an image file into an <img>. */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("That file isn't an image that can be read."))
    }
    image.src = url
  })
}

/** An uploaded photo or scan of a mark on paper, scaled down, its paper cleared and cropped to the ink. */
export async function inkFromFile(file: File, options: InkImageOptions): Promise<string> {
  const image = await loadImage(file)
  const scale = Math.min(1, options.maxWidth / image.naturalWidth, options.maxHeight / image.naturalHeight)
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("This browser can't read images.")
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  clearPaper(context, canvas.width, canvas.height)
  const inked = trimmedSignature(canvas)
  if (!inked) throw new Error(options.emptyMessage)
  return inked
}

/** An uploaded photo or scan of a signature, ready to sit on a letter. */
export function signatureFromFile(file: File): Promise<string> {
  return inkFromFile(file, SIGNATURE)
}

/** An uploaded photo or scan of a stamp; stamps are roughly square, so it's kept up to 400px each way. */
export function stampFromFile(file: File): Promise<string> {
  return inkFromFile(file, { maxWidth: 400, maxHeight: 400, emptyMessage: "No stamp was found in that image." })
}

/** An uploaded watermark image such as a logo, with any white background cleared. */
export function watermarkFromFile(file: File): Promise<string> {
  return inkFromFile(file, {
    maxWidth: 800,
    maxHeight: 800,
    emptyMessage: "That image is blank once its white is cleared.",
  })
}
