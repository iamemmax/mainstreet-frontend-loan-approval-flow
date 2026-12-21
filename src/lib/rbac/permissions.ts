import type { Role } from "./roles"

export const PERMISSIONS = [
  "application:view",
  "application:view_all",
  "application:create",
  "application:edit",
  "application:export",
  "verification:run",
  "verification:override",
  "identity:verify",
  "assessment:edit",
  "approval:act",
  "approval:delegate",
  "offer:generate",
  "offer:send",
  "reports:view",
  "reports:export",
  "pii:reveal",
  "audit:view",
  "admin:users",
  "admin:branches",
  "admin:sectors",
  "admin:products",
  "admin:workflow",
  "admin:templates",
  "admin:notifications",
  "admin:integrations",
  "admin:activity",
] as const

export type Permission = (typeof PERMISSIONS)[number]

// No "application:view_all": approvers see only what they own, worked on or must decide now.
const APPROVER_BASE: Permission[] = [
  "application:view",
  "approval:act",
  "approval:delegate",
  "reports:view",
  "pii:reveal",
]

/**
 * Default role → permission matrix. Every role can reveal BVN, NIN and other masked numbers (`pii:reveal`); each
 * reveal is still audited and hides again after 30 seconds. The admin permission-matrix screen edits
 * this at runtime; the mock API serves it so the UI never hard-codes it.
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  relationship_officer: [
    "application:view",
    "application:create",
    "application:edit",
    "offer:generate",
    "offer:send",
    "pii:reveal",
    // The API lets relationship officers and credit managers look up a BVN, NIN, CAC or licence.
    "identity:verify",
    // Their reports cover only the applications they booked.
    "reports:view",
  ],
  // The credit manager also verifies submitted applications: there is no separate verification team.
  credit_manager: [
    ...APPROVER_BASE,
    "verification:run",
    "verification:override",
    "identity:verify",
    "assessment:edit",
    "offer:generate",
    "offer:send",
  ],
  credit_analyst: [...APPROVER_BASE, "assessment:edit"],
  head_of_credit: [...APPROVER_BASE, "reports:export", "audit:view", "application:export"],
  final_approver: [...APPROVER_BASE, "reports:export", "audit:view"],
  finance_officer: ["application:view", "reports:view", "pii:reveal"],
  auditor: [
    "application:view",
    "application:view_all",
    "application:export",
    "reports:view",
    "reports:export",
    "audit:view",
    "pii:reveal",
  ],
  admin: [
    "application:view",
    "application:view_all",
    "application:export",
    "reports:view",
    "reports:export",
    "audit:view",
    "admin:users",
    "admin:branches",
    "admin:sectors",
    "admin:products",
    "admin:workflow",
    "admin:templates",
    "admin:notifications",
    "admin:integrations",
    "admin:activity",
    "pii:reveal",
  ],
}
