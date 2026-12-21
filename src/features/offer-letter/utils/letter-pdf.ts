import { letterPages, PAGE_HEIGHT_MM, PAGE_WIDTH_MM } from "./letter-pages"

/** The letter's pages as an A4 PDF titled after its file, which a print dialog suggests when saving. */
async function letterPdf(letter: HTMLElement, fileName: string) {
  const [pages, { jsPDF }] = await Promise.all([letterPages(letter), import("jspdf")])
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true })
  pdf.setProperties({ title: fileName.replace(/\.pdf$/, "") })
  pdf.setDisplayMode("fullpage", "continuous")
  pages.forEach((page, index) => {
    if (index > 0) pdf.addPage()
    pdf.addImage(page, "JPEG", 0, 0, PAGE_WIDTH_MM, PAGE_HEIGHT_MM)
  })
  return pdf
}

/** Draws the letter and downloads it as `fileName`. */
export async function downloadLetterPdf(letter: HTMLElement, fileName: string): Promise<void> {
  const pdf = await letterPdf(letter, fileName)
  pdf.save(fileName)
}

/** Draws the letter as a PDF file named `fileName`, ready to upload. */
export async function letterPdfFile(letter: HTMLElement, fileName: string): Promise<File> {
  const pdf = await letterPdf(letter, fileName)
  return new File([pdf.output("blob")], fileName, { type: "application/pdf" })
}

/** A page holding only the letter's A4 pages, one image each, set to print edge to edge. */
function printDocument(pages: string[], title: string): string {
  const images = pages.map((page) => `<img src="${page}" alt="">`).join("")
  return (
    `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>` +
    "@page{size:A4;margin:0}html,body{margin:0;padding:0;background:#fff}" +
    "img{display:block;width:210mm;height:297mm;break-after:page}img:last-child{break-after:auto}" +
    `</style></head><body>${images}</body></html>`
  )
}

/**
 * Prints the same pages as the PDF, so paper matches the export. The pages go into a hidden frame as plain images
 * (browsers won't reliably print a PDF from a frame) and its print dialog opens once they've loaded. The frame is
 * removed after printing.
 */
export async function printLetter(letter: HTMLElement, fileName: string): Promise<void> {
  const pages = await letterPages(letter)
  const frame = document.createElement("iframe")
  // Off screen but laid out at A4 width: some browsers won't print a frame with no size.
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0"
  frame.setAttribute("aria-hidden", "true")
  document.body.appendChild(frame)
  const frameWindow = frame.contentWindow
  if (!frameWindow) {
    frame.remove()
    throw new Error("Printing isn't available here.")
  }
  frameWindow.document.open()
  frameWindow.document.write(printDocument(pages, fileName.replace(/\.pdf$/, "")))
  frameWindow.document.close()
  await Promise.all([...frameWindow.document.images].map((image) => image.decode().catch(() => undefined)))
  frameWindow.addEventListener("afterprint", () => frame.remove(), { once: true })
  frameWindow.focus()
  frameWindow.print()
}
