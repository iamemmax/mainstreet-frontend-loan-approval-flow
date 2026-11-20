/**
 * Every API query's key. A query that takes filters or an id adds them after its key:
 * `[...QUERY_KEYS.FETCH_USERS, params]`, so invalidating `QUERY_KEYS.FETCH_USERS` refreshes every page of it.
 */
export const QUERY_KEYS = {
  USER_SESSION: ["user-session"],
  FETCH_USERS: ["users"],
  FETCH_BRANCHES: ["branches"],
  FETCH_BRANCH_ACTIVITY: ["branch-activity"],
  FETCH_SECTORS: ["sectors"],
  FETCH_SECTOR_ACTIVITY: ["sector-activity"],
  FETCH_WORK_TYPES: ["work-types"],
  FETCH_WORK_TYPE_ACTIVITY: ["work-type-activity"],
  FETCH_LOANS: ["loans"],
  FETCH_LOAN: ["loan"],
  FETCH_LOAN_ACTIVITY: ["loan-activity"],
  FETCH_LOAN_CHECKS: ["loan-checks"],
  FETCH_LOAN_IDENTITY_RESULTS: ["loan-identity-results"],
  FETCH_LOAN_CREDIT_REPORT: ["loan-credit-report"],
  FETCH_LOAN_ASSESSMENT: ["loan-assessment"],
  FETCH_LOAN_COMMENTS: ["loan-comments"],
  FETCH_LOAN_PRODUCTS: ["loan-products"],
  FETCH_LOAN_PRODUCT: ["loan-product"],
  FETCH_LOAN_PRODUCT_ACTIVITY: ["loan-product-activity"],
  FETCH_ACTIVITY_LOGS: ["activity-logs"],
  FETCH_ACTIVITY_LOG: ["activity-log"],
  FETCH_ACTIVITY_CATEGORIES: ["activity-categories"],
}
