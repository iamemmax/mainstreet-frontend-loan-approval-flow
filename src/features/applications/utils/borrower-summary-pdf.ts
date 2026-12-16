import type { jsPDF } from "jspdf"
import { formatDate } from "@/lib/format/date"
import type { BorrowerSummary, SummaryFact, SummaryTable } from "./borrower-summary"

/** The brand plum, its light tint for label cells, and the text greys, as RGB. */
const PLUM: [number, number, number] = [136, 43, 127]
const PLUM_TINT: [number, number, number] = [246, 238, 245]
const GREY: [number, number, number] = [110, 110, 110]

/** Page margin, where the heading's rule sits, and the space between sections; millimetres. */
const MARGIN = 14
const HEADER_BOTTOM = 30
const SECTION_GAP = 5

/**
 * Text as the PDF's built-in font can draw it: it has no naira sign, so amounts read "NGN 1,500,000"; a blank reads as
 * a dash.
 */
function pdfText(value: string): string {
  if (!value) return "—"
  return value.replace(/₦/g, "NGN ")
}

/** Where the last table ended on the page, so the next one starts below it. */
function tableBottom(doc: jsPDF): number {
  // jspdf-autotable records the last table on the document; its types don't declare the field.
  return (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? MARGIN
}

/** The page heading: the bank and the document's name, the borrower, and the reference and print time on the right. */
function drawHeader(doc: jsPDF, summary: BorrowerSummary, printed: string) {
  const pageWidth = doc.internal.pageSize.getWidth()
  doc
    .setFont("helvetica", "bold")
    .setFontSize(8)
    .setTextColor(...PLUM)
  doc.text("MAINSTREET MFB  ·  LOAN SUMMARY", MARGIN, 18)
  doc.setFontSize(16).setTextColor(17, 17, 17)
  doc.text(summary.borrower, MARGIN, 26)
  doc
    .setFont("helvetica", "normal")
    .setFontSize(8)
    .setTextColor(...GREY)
  doc.text(summary.reference, pageWidth - MARGIN, 18, { align: "right" })
  doc.text(`Printed ${printed}`, pageWidth - MARGIN, 23, { align: "right" })
  doc.setDrawColor(...PLUM).setLineWidth(0.8)
  doc.line(MARGIN, HEADER_BOTTOM, pageWidth - MARGIN, HEADER_BOTTOM)
}

/** The confidentiality line and page number along the foot of every page. */
function drawFooters(doc: jsPDF, printed: string) {
  const pageCount = doc.getNumberOfPages()
  const pageWidth = doc.internal.pageSize.getWidth()
  const footY = doc.internal.pageSize.getHeight() - 8
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page)
    doc
      .setFont("helvetica", "normal")
      .setFontSize(7)
      .setTextColor(...GREY)
    doc.text(`Confidential. For Mainstreet MFB staff only. BVN and NIN are masked. Printed ${printed}.`, MARGIN, footY)
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - MARGIN, footY, { align: "right" })
  }
}

/** The plum title bar every section starts with, spanning `columns` columns. */
function titleRow(title: string, columns: number) {
  return [
    {
      content: title.toUpperCase(),
      colSpan: columns,
      styles: { fillColor: PLUM, textColor: 255, fontStyle: "bold" as const, fontSize: 7.5 },
    },
  ]
}

/** The function jspdf-autotable draws a table with. */
type AutoTable = (typeof import("jspdf-autotable"))["autoTable"]

/** A section of label and value lines, under its title bar, from `startY` down. Returns where it ends. */
function drawFacts(doc: jsPDF, autoTable: AutoTable, startY: number, title: string, facts: SummaryFact[]): number {
  autoTable(doc, {
    startY,
    margin: { left: MARGIN, right: MARGIN },
    head: [titleRow(title, 2)],
    body: facts.map(([label, value]) => [label, pdfText(value)]),
    // A section that won't fit in the space left starts on the next page rather than splitting.
    pageBreak: "avoid",
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 2, lineColor: [221, 221, 221], textColor: [17, 17, 17] },
    columnStyles: { 0: { cellWidth: 58, fillColor: PLUM_TINT, fontStyle: "bold", textColor: [68, 68, 68] } },
  })
  return tableBottom(doc)
}

/** A section listing items (guarantors, collateral), under its title bar and column headings. Returns where it ends. */
function drawList(doc: jsPDF, autoTable: AutoTable, startY: number, table: SummaryTable): number {
  const columns = table.columns.length
  const body = table.rows.length
    ? table.rows.map((row) => row.map(pdfText))
    : [[{ content: table.empty, colSpan: columns, styles: { textColor: GREY } }]]
  autoTable(doc, {
    startY,
    margin: { left: MARGIN, right: MARGIN },
    head: [titleRow(table.title, columns), table.columns],
    body,
    // A section that won't fit in the space left starts on the next page rather than splitting.
    pageBreak: "avoid",
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 2, lineColor: [221, 221, 221], textColor: [17, 17, 17] },
    headStyles: { fillColor: PLUM_TINT, textColor: PLUM, fontStyle: "bold" },
  })
  return tableBottom(doc)
}

/**
 * Builds the borrower summary as an A4 PDF and downloads it, named after the reference. The PDF library is loaded
 * only now, the first time someone asks for one.
 */
export async function downloadBorrowerSummaryPdf(summary: BorrowerSummary, printedAt: Date) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")])
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  const printed = formatDate(printedAt, "d MMM yyyy, HH:mm")
  doc.setProperties({ title: `${summary.reference} · ${summary.borrower}`, subject: "Loan summary" })
  drawHeader(doc, summary, printed)
  // Each section starts a little below the one before; the first, below the heading.
  let y = HEADER_BOTTOM
  y = drawFacts(doc, autoTable, y + SECTION_GAP, "The loan", summary.loan)
  y = drawFacts(doc, autoTable, y + SECTION_GAP, "Borrower", summary.applicant)
  y = drawFacts(doc, autoTable, y + SECTION_GAP, "Where it stands", summary.progress)
  for (const table of summary.tables) y = drawList(doc, autoTable, y + SECTION_GAP, table)
  drawFooters(doc, printed)
  doc.save(`${summary.reference}-borrower-summary.pdf`)
}
