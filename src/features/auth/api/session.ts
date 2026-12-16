import { loginRequest } from "@/features/api/auth/login"
import type { LoginInput } from "@/features/api/types/auth/auth.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import type { CurrentUser, TokenPair } from "@/features/api/types/auth/auth.types"
import { adminAxios, deleteAxiosDefaultToken, setAxiosDefaultToken } from "@/lib/axios"
import { DEFAULT_ROLE_PERMISSIONS } from "@/lib/rbac/permissions"
import type { Role } from "@/lib/rbac/roles"
import { tokenStorage } from "@/lib/token-storage"
import type { Session } from "../types"

/**
 * The app role whose permissions and navigation each API role gets. The branch manager and team lead run the identity
 * checks, as the credit manager did; the branch supervisor (HEAD_RETAIL) and head SME review the branch's work before the analyst;
 * MCC and BCC members decide, as final approval did; disbursement pays out, as finance did. What the user is called always comes from the API role.
 */
const APP_ROLE: Record<StaffRole, Role> = {
  SYSTEM_ADMINISTRATOR: "admin",
  RELATIONSHIP_OFFICER: "relationship_officer",
  BRANCH_MANAGER: "credit_manager",
  TEAM_LEAD: "credit_manager",
  BRANCH_SUPERVISOR: "head_of_credit",
  HEAD_RETAIL: "head_of_credit",
  HEAD_SME: "head_of_credit",
  CREDIT_ANALYST: "credit_analyst",
  MCC: "final_approver",
  BCC: "final_approver",
  DISBURSEMENT: "finance_officer",
}

/** The app's view of an API user: their app role, what they're called, and that role's permissions. */
export function sessionForUser(user: CurrentUser): Session {
  const role = APP_ROLE[user.role]
  return {
    user: {
      id: user.id,
      staffId: user.id,
      name: `${user.first_name} ${user.last_name}`.trim(),
      email: user.email,
      role,
      branchId: user.branch?.id ?? "",
      status: user.is_active ? "active" : "inactive",
    },
    permissions: DEFAULT_ROLE_PERMISSIONS[role],
  }
}

export interface SignInInput extends LoginInput {
  /** Keep the session for 30 days instead of a working day. */
  remember: boolean
}

/**
 * A sign-in the API has accepted but the app hasn't kept yet. It's kept straight away, or, for someone still on
 * their default password, only once they've replaced it.
 */
export interface PendingSignIn {
  user: CurrentUser
  tokens: TokenPair
  /** Keep the session for 30 days instead of a working day. */
  remember: boolean
}

/**
 * Checks the email and password with the API. The token goes on requests straight away (replacing a default
 * password needs it), but nothing is stored, so a reload before `keepSession` leaves them signed out.
 */
export async function signIn({ email, password, remember }: SignInInput): Promise<PendingSignIn> {
  const { access, refresh, user } = await loginRequest({ email, password })
  setAxiosDefaultToken(access, adminAxios)
  return { user, tokens: { access, refresh }, remember }
}

/** Stores the tokens of an accepted sign-in, so it survives a reload until it expires. */
export function keepSession({ tokens, remember }: PendingSignIn) {
  tokenStorage.startSession(tokens, { remember })
}

/** Forgets the tokens on this device. The API has no sign-out call; the tokens simply expire. */
export async function signOut() {
  tokenStorage.clearToken()
  tokenStorage.clearAll()
  deleteAxiosDefaultToken()
}
