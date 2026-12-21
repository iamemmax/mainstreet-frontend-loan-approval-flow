import type { ResponseFields } from "../common/response.types"
import type { FileOut, StoredFile } from "../uploads/uploads.types"
import type { UserSummary } from "../users/users.types"

/** A file kept on an application as its offer letter (OfferTemplateOut). */
export interface LoanOfferTemplate {
  id: string
  /** What the file is, e.g. "Term loan offer letter"; may be empty. */
  description: string
  /** `url` is a signed, short-lived link to open it. */
  file: FileOut
  created_by: UserSummary | null
  updated_by: UserSummary | null
  /** ISO date-time. */
  created_at: string
  /** ISO date-time. */
  updated_at: string
}

/** GET /loans/{id}/offer-templates/ */
export interface LoanOfferTemplateListResponse extends ResponseFields {
  data: LoanOfferTemplate[]
}

/** POST /loans/{id}/offer-templates/ */
export interface LoanOfferTemplateCreateResponse extends ResponseFields {
  data: LoanOfferTemplate[]
}

/** One file to add (OfferTemplateInRequest): uploaded first with purpose OFFER_TEMPLATE. */
export interface LoanOfferTemplateInput {
  /** At most 255 characters. */
  description?: string
  file: StoredFile
}

/** POST /loans/{id}/offer-templates/: at most 10 files a request. */
export interface AddOfferTemplatesInput {
  loanId: string
  offer_templates: LoanOfferTemplateInput[]
}
