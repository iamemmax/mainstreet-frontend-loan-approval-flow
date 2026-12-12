/** The fields around every response's `data`. */
export interface ResponseFields {
  status: "success" | "failed"
  response_code: number
  message: string
}

/** A response that carries no data, e.g. after a delete. */
export interface EmptyResponse extends ResponseFields {
  data?: null
}
