import { fetchDashboardOverviewRequest } from "@/features/api/dashboard/dashboard-overview"
import { fetchMyLoansRequest } from "@/features/api/dashboard/my-loans"
import { fetchMyWorkRequest } from "@/features/api/dashboard/my-work"
import { fetchCancellationReportRequest } from "@/features/api/reports/cancellations"
import { fetchLoanProgressRequest } from "@/features/api/reports/loan-progress"
import { fetchStageDurationsRequest } from "@/features/api/reports/stage-durations"
import { formatDays } from "@/features/reports/utils/days"
import { adminAxios } from "@/lib/axios"

jest.mock("@/lib/axios", () => ({ adminAxios: { get: jest.fn() } }))

const get = adminAxios.get as jest.Mock

// The responses as the API documents them (each endpoint's example).
const OVERVIEW = {
  status: "success",
  response_code: 200,
  message: "Overview retrieved successfully.",
  data: {
    loans: {
      count: 42,
      total_amount: "61250000.00",
    },
    by_status: [
      {
        status: "ACTIVE",
        status_label: "Active",
        count: 36,
        total_amount: "54000000.00",
      },
      {
        status: "CANCELLED",
        status_label: "Cancelled",
        count: 6,
        total_amount: "7250000.00",
      },
    ],
    by_stage: [
      {
        stage: "APPLICATION",
        stage_label: "Application",
        count: 9,
        total_amount: "12500000.00",
      },
      {
        stage: "VERIFICATION",
        stage_label: "Verification",
        count: 8,
        total_amount: "11000000.00",
      },
      {
        stage: "ASSESSMENT",
        stage_label: "Assessment",
        count: 7,
        total_amount: "10500000.00",
      },
      {
        stage: "APPROVAL",
        stage_label: "Approval",
        count: 5,
        total_amount: "8000000.00",
      },
      {
        stage: "OFFER",
        stage_label: "Offer",
        count: 7,
        total_amount: "12000000.00",
      },
      {
        stage: "DISBURSEMENT",
        stage_label: "Disbursement",
        count: 0,
        total_amount: "0.00",
      },
    ],
    counter_offers: {
      total: 11,
      pending: 2,
      accepted: 5,
      rejected: 1,
      cancelled: 3,
    },
  },
}

const MY_WORK = {
  status: "success",
  response_code: 200,
  message: "My work retrieved successfully.",
  data: {
    stages: [
      {
        stage: "ASSESSMENT",
        stage_label: "Assessment",
      },
    ],
    awaiting: {
      count: 7,
      total_amount: "10500000.00",
    },
    advanced: {
      count: 23,
      total_amount: "31800000.00",
    },
    returned: {
      count: 2,
      total_amount: "2600000.00",
    },
  },
}

const MY_LOANS = {
  status: "success",
  response_code: 200,
  message: "My loans retrieved successfully.",
  data: {
    count: 1,
    next: null,
    previous: null,
    results: [
      {
        id: "8091a2b3-c4d5-4e6f-8a7b-9c0d1e2f3a4b",
        reference: "LA-20261113-0001",
        stage: "ASSESSMENT",
        stage_label: "Assessment",
        status: "ACTIVE",
        status_label: "Active",
        loan_product: {
          id: "7c1e2d3f-4a5b-4c6d-8e9f-a0b1c2d3e4f5",
          code: "RTL-SAL",
          name: "Salary Advance",
        },
        branch: {
          id: "2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c6d",
          name: "Ikeja",
        },
        relationship_officer: {
          id: "6e7f8091-a2b3-4c4d-8e5f-60718293a4b5",
          email: "relationship_officer@example.com",
          first_name: "Relationship_Officer",
          last_name: "Tester",
        },
        applicant: {
          id: "90a1b2c3-d4e5-4f60-8172-8394a5b6c7d8",
          first_name: "Azubike",
          middle_name: "Chukwuemeka",
          last_name: "Okafor",
          full_name: "Azubike Chukwuemeka Okafor",
        },
        applicant_name: "Azubike Chukwuemeka Okafor",
        files: [
          {
            record: "statement",
            record_id: "e5f60718-293a-44b5-86d7-e8f9012a3b4c",
            label: "gtbank-statement-2026.pdf",
            owner: "",
            file: {
              cloud_name: "loan-approval",
              resource_type: "image",
              key: "uploads/6e7f8091-a2b3-4c4d-8e5f-60718293a4b5/statement/9a8b7c6d5e4f40312a1b0c9d8e7f6a5b-gtbank-statement-2026",
              file_name: "gtbank-statement-2026.pdf",
              content_type: "application/pdf",
              size: 482133,
              url: "https://res.cloudinary.com/loan-approval/image/authenticated/s--Xb3kQ9mZ--/v1/uploads/6e7f8091-a2b3-4c4d-8e5f-60718293a4b5/statement/9a8b7c6d5e4f40312a1b0c9d8e7f6a5b-gtbank-statement-2026.pdf",
            },
          },
        ],
        amount: "1500000.00",
        tenor_months: 6,
        interest_rate: "3.50",
        created_by: {
          id: "6e7f8091-a2b3-4c4d-8e5f-60718293a4b5",
          email: "relationship_officer@example.com",
          first_name: "Relationship_Officer",
          last_name: "Tester",
        },
        updated_by: {
          id: "6e7f8091-a2b3-4c4d-8e5f-60718293a4b5",
          email: "relationship_officer@example.com",
          first_name: "Relationship_Officer",
          last_name: "Tester",
        },
        created_at: "2026-11-13T09:30:00+01:00",
        updated_at: "2026-11-13T09:30:00+01:00",
        involvement: ["ACTED", "AWAITING"],
      },
    ],
  },
}

const LOAN_PROGRESS = {
  status: "success",
  response_code: 200,
  message: "Loan progress retrieved successfully.",
  data: {
    summary: {
      count: 36,
      average_percent: "47.22",
      by_percent: [
        {
          stage: "APPLICATION",
          stage_label: "Application",
          percent: 0,
          count: 9,
          total_amount: "12500000.00",
        },
        {
          stage: "VERIFICATION",
          stage_label: "Verification",
          percent: 25,
          count: 8,
          total_amount: "11000000.00",
        },
        {
          stage: "ASSESSMENT",
          stage_label: "Assessment",
          percent: 50,
          count: 7,
          total_amount: "10500000.00",
        },
        {
          stage: "APPROVAL",
          stage_label: "Approval",
          percent: 75,
          count: 5,
          total_amount: "8000000.00",
        },
        {
          stage: "OFFER",
          stage_label: "Offer",
          percent: 100,
          count: 7,
          total_amount: "12000000.00",
        },
        {
          stage: "DISBURSEMENT",
          stage_label: "Disbursement",
          percent: 100,
          count: 0,
          total_amount: "0.00",
        },
      ],
    },
    count: 36,
    next: "http://localhost:8000/api/v1/reports/loan-progress/?page=2",
    previous: null,
    results: [
      {
        id: "8091a2b3-c4d5-4e6f-8a7b-9c0d1e2f3a4b",
        reference: "LA-20261113-0001",
        applicant_name: "Azubike Chukwuemeka Okafor",
        stage: "ASSESSMENT",
        stage_label: "Assessment",
        percent: 50,
        amount: "1500000.00",
        created_at: "2026-11-13T09:30:00+01:00",
      },
    ],
  },
}

const STAGE_DURATIONS = {
  status: "success",
  response_code: 200,
  message: "Stage durations retrieved successfully.",
  data: [
    {
      stage: "APPLICATION",
      stage_label: "Application",
      next_stage: "VERIFICATION",
      advanced_count: 33,
      average_days: "1.84",
      median_days: "1.20",
    },
    {
      stage: "VERIFICATION",
      stage_label: "Verification",
      next_stage: "ASSESSMENT",
      advanced_count: 25,
      average_days: "2.40",
      median_days: "2.05",
    },
    {
      stage: "ASSESSMENT",
      stage_label: "Assessment",
      next_stage: "APPROVAL",
      advanced_count: 18,
      average_days: "3.12",
      median_days: "2.90",
    },
    {
      stage: "APPROVAL",
      stage_label: "Approval",
      next_stage: "OFFER",
      advanced_count: 7,
      average_days: "1.50",
      median_days: "1.00",
    },
  ],
}

const CANCELLATIONS = {
  status: "success",
  response_code: 200,
  message: "Cancellation report retrieved successfully.",
  data: {
    cancelled: {
      count: 6,
      total_amount: "7250000.00",
    },
    by_category: [
      {
        category: "APPLICANT_WITHDREW",
        label: "Applicant withdrew",
        explanation: "The applicant no longer wants the loan or stopped responding.",
        count: 3,
        total_amount: "3500000.00",
      },
      {
        category: "NOT_AFFORDABLE",
        label: "Not affordable",
        explanation: "Loan repayments would take more of the applicant's disposable income than the limit allows.",
        count: 2,
        total_amount: "2750000.00",
      },
    ],
    uncategorised: {
      count: 1,
      total_amount: "1000000.00",
    },
  },
}

beforeEach(() => get.mockReset())

describe("dashboard requests", () => {
  it("reads the overview", async () => {
    get.mockResolvedValue({ data: OVERVIEW })
    const overview = await fetchDashboardOverviewRequest()
    expect(get).toHaveBeenCalledWith("/api/v1/dashboard/overview/")
    expect(overview.loans).toEqual({ count: 42, total_amount: "61250000.00" })
    expect(overview.by_stage.map((row) => row.stage)).toEqual([
      "APPLICATION",
      "VERIFICATION",
      "ASSESSMENT",
      "APPROVAL",
      "OFFER",
      "DISBURSEMENT",
    ])
    expect(overview.counter_offers.pending).toBe(2)
  })

  it("reads the caller's work", async () => {
    get.mockResolvedValue({ data: MY_WORK })
    const work = await fetchMyWorkRequest()
    expect(work.stages).toEqual([{ stage: "ASSESSMENT", stage_label: "Assessment" }])
    expect(work.awaiting.count).toBe(7)
    expect(work.returned.count).toBe(2)
  })

  it("reads the caller's loans and sends involvement as repeated parameters", async () => {
    get.mockResolvedValue({ data: MY_LOANS })
    const page = await fetchMyLoansRequest({ page: 1, involvement: ["AWAITING"], search: "" })
    const [url, config] = get.mock.calls[0]
    expect(url).toBe("/api/v1/dashboard/my-loans/")
    // Empty filters are left out.
    expect(config.params).toEqual({ page: 1, involvement: ["AWAITING"] })
    expect(page.results[0].involvement).toEqual(["ACTED", "AWAITING"])
    expect(page.results[0].applicant_name).toBe("Azubike Chukwuemeka Okafor")
  })
})

describe("report requests", () => {
  it("reads loan progress with its summary", async () => {
    get.mockResolvedValue({ data: LOAN_PROGRESS })
    const progress = await fetchLoanProgressRequest({ page: 2, page_size: 20 })
    expect(get.mock.calls[0][1].params).toEqual({ page: 2, page_size: 20 })
    expect(progress.summary.average_percent).toBe("47.22")
    expect(progress.summary.by_percent.find((bucket) => bucket.stage === "OFFER")?.percent).toBe(100)
    expect(progress.results[0].percent).toBe(50)
  })

  it("reads the time at each stage", async () => {
    get.mockResolvedValue({ data: STAGE_DURATIONS })
    const durations = await fetchStageDurationsRequest()
    expect(durations).toHaveLength(4)
    expect(durations[0]).toMatchObject({ stage: "APPLICATION", next_stage: "VERIFICATION", average_days: "1.84" })
  })

  it("reads cancellations by reason", async () => {
    get.mockResolvedValue({ data: CANCELLATIONS })
    const report = await fetchCancellationReportRequest()
    expect(report.cancelled.count).toBe(6)
    expect(report.by_category.map((category) => category.category)).toEqual(["APPLICANT_WITHDREW", "NOT_AFFORDABLE"])
    expect(report.uncategorised.count).toBe(1)
  })
})

describe("formatDays", () => {
  it("rounds to one place and reads naturally", () => {
    expect(formatDays("1.84")).toBe("1.8 days")
    expect(formatDays("1.00")).toBe("1 day")
    expect(formatDays("0.04")).toBe("Under a day")
  })
})
