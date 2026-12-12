import { z } from "zod"

/** Who did something, nested in audited records (UserSummary). */
export const userSummarySchema = z.object({
  id: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
})

/** A branch nested in other records, e.g. the branch a user works from (BranchSummary). */
export const branchSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
})

/** A region nested in other records, e.g. a branch's or a user's region (RegionSummary). */
export const regionSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Generated from the name, e.g. RGN-LAG. Never changes. */
  code: z.string(),
})

/** A sector, type of work or loan product nested in other records (RecordSummary). */
export const recordSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
})

/** Who created and last changed a record. Spread into the schema of every audited record. */
export const auditFields = {
  created_by: userSummarySchema.nullable(),
  updated_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  created_at: z.string(),
  /** ISO date-time. */
  updated_at: z.string(),
}
