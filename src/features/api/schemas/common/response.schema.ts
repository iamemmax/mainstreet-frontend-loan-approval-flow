import { z } from "zod"

/** The fields around every response's `data`. Spread into each response schema: `{ ...responseFields, data: … }`. */
export const responseFields = {
  status: z.enum(["success", "failed"]),
  response_code: z.number().int(),
  message: z.string(),
}

/** The fields around a count-paginated list's `results` (users, loan products). */
export const pageFields = {
  count: z.number().int().nonnegative(),
  /** Link to the next page; null on the last one. */
  next: z.string().nullable(),
  previous: z.string().nullable(),
}

/** The fields around a cursor-paginated list's `results` (activity logs). `next` holds the following page's cursor. */
export const cursorPageFields = {
  next: z.string().nullable(),
  previous: z.string().nullable(),
}
