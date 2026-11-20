import type { StaffUser } from "@/features/api/types/users/users.types"

/** First and last name together. */
export function fullName(user: Pick<StaffUser, "first_name" | "last_name">) {
  return `${user.first_name} ${user.last_name}`.trim()
}
