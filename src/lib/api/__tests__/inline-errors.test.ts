import { makeQueryClient } from "@/lib/query-client"
import { withInlineErrors } from "../inline-errors"

/** A mutation that fails the way a refused move does. */
function failingMutation(onError: jest.Mock) {
  const client = makeQueryClient({ onError })
  return client
    .getMutationCache()
    .build(client, { mutationFn: () => Promise.reject(new Error("It's already moved on.")) })
}

describe("withInlineErrors", () => {
  it("keeps the global error modal shut while a dialog shows the failure itself", async () => {
    const onError = jest.fn()
    await expect(withInlineErrors(() => failingMutation(onError).execute(undefined))).rejects.toThrow()
    expect(onError).not.toHaveBeenCalled()
  })

  it("still reports failures outside such a dialog", async () => {
    const onError = jest.fn()
    await expect(failingMutation(onError).execute(undefined)).rejects.toThrow()
    expect(onError).toHaveBeenCalledTimes(1)
  })
})
