import {
  Banknote,
  CalendarClock,
  FileText,
  MapPin,
  Receipt,
  ScrollText,
  ShieldCheck,
  Signature,
  Stamp,
  type LucideIcon,
} from "lucide-react"
import type { OfferLetter, OfferTemplate } from "../../types/offer-letter"

export type EditorSectionId =
  "letter" | "borrower" | "facility" | "charges" | "securities" | "schedule" | "terms" | "signatures" | "marks"

/** One step of the editor: what it covers, and the fields that belong to it (to flag errors on its tab). */
export interface EditorSectionInfo {
  id: EditorSectionId
  title: string
  description: string
  icon: LucideIcon
  fields: (keyof OfferLetter)[]
  /** The designs the step applies to; every design when left out. */
  templates?: OfferTemplate[]
}

export const EDITOR_SECTIONS: EditorSectionInfo[] = [
  {
    id: "letter",
    title: "Letter",
    description: "The date, reference, heading and opening paragraph.",
    icon: FileText,
    fields: ["date", "reference", "heading", "intro"],
  },
  {
    id: "borrower",
    title: "Addressed to",
    description: "Who the letter is for, and where it goes.",
    icon: MapPin,
    fields: ["borrowerName", "borrowerBvn", "contactLine", "address", "applicationDate"],
  },
  {
    id: "facility",
    title: "Facility",
    description: "The amount, tenor, rate and how it's repaid.",
    icon: Banknote,
    fields: [
      "loanProduct",
      "facilityType",
      "purpose",
      "amount",
      "tenor",
      "tenorUnit",
      "interestRate",
      "firstDueDate",
      "expiryDate",
    ],
  },
  {
    id: "charges",
    title: "Fees and charges",
    description: "Each charge, worked out as a percent of the amount, a fixed sum, or words.",
    icon: Receipt,
    fields: ["fees"],
  },
  {
    id: "securities",
    title: "Securities",
    description: "What secures the facility, and what must happen before drawdown.",
    icon: ShieldCheck,
    fields: ["securities", "conditions"],
  },
  {
    id: "schedule",
    title: "Repayment schedule",
    description: "Worked out from the facility, or edited instalment by instalment when the terms change.",
    icon: CalendarClock,
    fields: ["instalments"],
    templates: ["term"],
  },
  {
    id: "terms",
    title: "Terms and closing",
    description: "The terms and conditions, and the closing paragraph.",
    icon: ScrollText,
    fields: ["clauses", "closing"],
  },
  {
    id: "signatures",
    title: "Signatures",
    description: "The bank's two authorised signatories: draw each signature here or upload an image of it.",
    icon: Signature,
    fields: ["signatories"],
  },
  {
    id: "marks",
    title: "Stamp and watermark",
    description: "The bank's stamp in the stamp box, and a faint mark in the middle of the first page.",
    icon: Stamp,
    fields: ["stamp", "watermark"],
  },
]

/** The steps for this letter design: the repayment schedule only for the term loan. */
export function sectionsFor(template: OfferTemplate): EditorSectionInfo[] {
  return EDITOR_SECTIONS.filter((section) => !section.templates || section.templates.includes(template))
}
