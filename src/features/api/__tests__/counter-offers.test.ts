import { answerCounterOfferRequest } from "@/features/api/loans/answer-counter-offer"
import { createCounterOfferRequest } from "@/features/api/loans/create-counter-offer"
import { fetchCounterOffersRequest } from "@/features/api/loans/list-counter-offers"
import { sendCounterOfferRequest } from "@/features/api/loans/send-counter-offer"
import type { CounterOffer } from "@/features/api/types/loans/counter-offers.types"
import { counterOfferHold } from "@/features/applications/components/loan-detail/tabs/counter-offers/counter-offer-rules"
import { adminAxios, adminTokenlessAxios } from "@/lib/axios"

jest.mock("@/lib/axios", () => ({
  adminAxios: { get: jest.fn(), post: jest.fn() },
  adminTokenlessAxios: { post: jest.fn() },
}))

/** The API's documented examples. */
const LISTED = {
  status: "success",
  response_code: 200,
  message: "Counter offers retrieved successfully.",
  data: [
    {
      id: "a2b3c4d5-e6f7-4081-92a3-b4c5d6e7f809",
      amount: "1000000.00",
      tenor_months: 6,
      interest_rate: "3.50",
      comment: "We can lend ₦1,000,000 over 6 months.",
      monthly_repayment: "201666.67",
      status: "PENDING",
      status_label: "Pending",
      sent: false,
      sent_at: null,
      sent_by: null,
      responded_at: null,
      created_by: {
        id: "8091a2b3-c4d5-4e6f-9071-8293a4b5c6d7",
        email: "musa.danjuma@example.com",
        first_name: "Musa",
        last_name: "Danjuma",
      },
      updated_by: {
        id: "8091a2b3-c4d5-4e6f-9071-8293a4b5c6d7",
        email: "musa.danjuma@example.com",
        first_name: "Musa",
        last_name: "Danjuma",
      },
      created_at: "2026-11-27T10:00:00+01:00",
      updated_at: "2026-11-27T10:00:00+01:00",
    },
  ],
}
const SENT = {
  status: "success",
  response_code: 200,
  message: "Counter offer sent to the applicant.",
  data: {
    counter_offer: {
      id: "a2b3c4d5-e6f7-4081-92a3-b4c5d6e7f809",
      amount: "1000000.00",
      tenor_months: 6,
      interest_rate: "3.50",
      comment: "We can lend ₦1,000,000 over 6 months.",
      monthly_repayment: "201666.67",
      status: "PENDING",
      status_label: "Pending",
      sent: true,
      sent_at: "2026-11-27T12:00:00+01:00",
      sent_by: {
        id: "91a2b3c4-d5e6-4f70-8192-a3b4c5d6e7f8",
        email: "head_of_credit@example.com",
        first_name: "Head_Of_Credit",
        last_name: "Tester",
      },
      responded_at: null,
      created_by: {
        id: "8091a2b3-c4d5-4e6f-9071-8293a4b5c6d7",
        email: "musa.danjuma@example.com",
        first_name: "Musa",
        last_name: "Danjuma",
      },
      updated_by: {
        id: "91a2b3c4-d5e6-4f70-8192-a3b4c5d6e7f8",
        email: "head_of_credit@example.com",
        first_name: "Head_Of_Credit",
        last_name: "Tester",
      },
      created_at: "2026-11-27T10:00:00+01:00",
      updated_at: "2026-11-27T10:00:00+01:00",
    },
    pin: null,
  },
}
const ANSWERED = {
  status: "success",
  response_code: 200,
  message: "Counter offer accepted.",
  data: {
    amount: "1000000.00",
    tenor_months: 6,
    interest_rate: "3.50",
    status: "ACCEPTED",
    status_label: "Accepted",
    responded_at: "2026-11-27T15:30:00+01:00",
  },
}
const OFFER: CounterOffer = LISTED.data[0] as CounterOffer

describe("counter offer endpoints", () => {
  it("reads the documented list, and a sent offer with its PIN", async () => {
    jest.mocked(adminAxios.get).mockResolvedValueOnce({ data: LISTED })
    const offers = await fetchCounterOffersRequest("loan-1")
    expect(adminAxios.get).toHaveBeenCalledWith("/api/v1/loans/loan-1/counter-offers/")
    expect(offers[0]).toMatchObject({ status: "PENDING", sent: false })

    jest.mocked(adminAxios.post).mockResolvedValueOnce({ data: { ...SENT, data: { ...SENT.data, pin: "482913" } } })
    const sent = await sendCounterOfferRequest({ loanId: "loan-1", offerId: OFFER.id })
    expect(adminAxios.post).toHaveBeenCalledWith(`/api/v1/loans/loan-1/counter-offers/${OFFER.id}/send/`)
    expect(sent).toMatchObject({ pin: "482913", counter_offer: { sent: true } })
  })

  it("makes a counter offer with a trimmed note", async () => {
    jest.mocked(adminAxios.post).mockResolvedValueOnce({ data: { ...LISTED, data: OFFER } })
    const input = { amount: "1000000", tenor_months: 6, interest_rate: "3.50", comment: "  Smaller amount.  " }
    await createCounterOfferRequest({ loanId: "loan-1", input })
    expect(adminAxios.post).toHaveBeenCalledWith("/api/v1/loans/loan-1/counter-offers/", {
      ...input,
      comment: "Smaller amount.",
    })
  })

  it("answers without signing in, and refuses a PIN that isn't digits", async () => {
    jest.mocked(adminTokenlessAxios.post).mockResolvedValueOnce({ data: ANSWERED })
    const answer = await answerCounterOfferRequest({ loan_id: "loan-1", pin: "482913", status: "accept" })
    expect(adminTokenlessAxios.post).toHaveBeenCalledWith("/api/v1/counter-offers/respond/", {
      loan_id: "loan-1",
      pin: "482913",
      status: "accept",
    })
    expect(answer.status).toBe("ACCEPTED")
    await expect(answerCounterOfferRequest({ loan_id: "loan-1", pin: "12ab", status: "accept" })).rejects.toThrow()
  })
})

describe("counterOfferHold", () => {
  it("holds approval while the latest counter offer isn't accepted, and not otherwise", () => {
    expect(counterOfferHold([])).toBeNull()
    expect(counterOfferHold([{ ...OFFER, status: "ACCEPTED" }])).toBeNull()
    expect(counterOfferHold([OFFER])).toMatch(/Send the counter offer/)
    expect(counterOfferHold([{ ...OFFER, sent: true }])).toMatch(/Waiting for the applicant/)
    expect(
      counterOfferHold([
        { ...OFFER, status: "REJECTED" },
        { ...OFFER, status: "ACCEPTED" },
      ]),
    ).toMatch(/declined/)
  })
})
