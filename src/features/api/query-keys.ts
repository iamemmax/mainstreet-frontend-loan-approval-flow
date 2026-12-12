/**
 * Every API query's key. A query that takes filters or an id adds them after its key:
 * `[...QUERY_KEYS.FETCH_USERS, params]`, so invalidating `QUERY_KEYS.FETCH_USERS` refreshes every page of it.
 */
export const QUERY_KEYS = {
  USER_SESSION: ["user-session"],
  FETCH_USERS: ["users"],
  FETCH_REGIONS: ["regions"],
  FETCH_REGION_ACTIVITY: ["region-activity"],
  FETCH_BRANCHES: ["branches"],
  FETCH_BRANCH_ACTIVITY: ["branch-activity"],
  FETCH_SECTORS: ["sectors"],
  FETCH_SECTOR_ACTIVITY: ["sector-activity"],
  FETCH_WORK_TYPES: ["work-types"],
  FETCH_WORK_TYPE_ACTIVITY: ["work-type-activity"],
  FETCH_LOANS: ["loans"],
  FETCH_LOAN: ["loan"],
  FETCH_LOAN_ACTIVITY: ["loan-activity"],
  FETCH_LOAN_IDENTITY_RESULTS: ["loan-identity-results"],
  FETCH_LOAN_CREDIT_REPORT: ["loan-credit-report"],
  FETCH_APPRAISAL_ANALYSIS: ["appraisal-analysis"],
  FETCH_LOAN_RECOMMENDATION: ["loan-recommendation"],
  FETCH_LOAN_STATEMENTS: ["loan-statements"],
  FETCH_LOAN_COMMENTS: ["loan-comments"],
  FETCH_LOAN_COUNTER_OFFERS: ["loan-counter-offers"],
  FETCH_LOAN_VOTES: ["loan-votes"],
  FETCH_LOAN_PRODUCTS: ["loan-products"],
  FETCH_LOAN_PRODUCT: ["loan-product"],
  FETCH_LOAN_PRODUCT_ACTIVITY: ["loan-product-activity"],
  FETCH_ACTIVITY_LOGS: ["activity-logs"],
  FETCH_ACTIVITY_LOG: ["activity-log"],
  FETCH_ACTIVITY_CATEGORIES: ["activity-categories"],
  /** Every dashboard query starts with this, so one invalidation refreshes them all. */
  DASHBOARD: ["dashboard"],
  FETCH_DASHBOARD_OVERVIEW: ["dashboard", "overview"],
  FETCH_DASHBOARD_MY_WORK: ["dashboard", "my-work"],
  FETCH_DASHBOARD_MY_LOANS: ["dashboard", "my-loans"],
  /** Every report query starts with this. */
  REPORTS: ["reports"],
  FETCH_REPORT_LOAN_PROGRESS: ["reports", "loan-progress"],
  FETCH_REPORT_STAGE_DURATIONS: ["reports", "stage-durations"],
  FETCH_REPORT_CANCELLATIONS: ["reports", "cancellations"],
}
