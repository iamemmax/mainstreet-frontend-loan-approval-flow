import { z } from "zod"
import { mockRequest } from "@/mocks/transport"
import { permissionSchema, userSchema } from "@/features/auth/schemas/user"
import { ApiError } from "@/lib/api/errors"
import { roleSchema, type Role } from "@/lib/rbac/roles"
import type { Permission } from "@/lib/rbac/permissions"
import { referenceDataSchema } from "../schemas/reference"

export const referenceKeys = {
  all: ["reference"] as const,
  users: ["reference", "users"] as const,
  rolePermissions: ["reference", "role-permissions"] as const,
}

export function fetchReferenceData() {
  // Public: products and branches also power the customer site and loan calculator.
  return mockRequest(referenceDataSchema, ({ store }) => store.reference, { auth: false })
}

export function fetchUsers() {
  return mockRequest(z.array(userSchema), ({ store }) => store.users)
}

const rolePermissionsSchema = z.record(roleSchema, z.array(permissionSchema))

export function fetchRolePermissions() {
  return mockRequest(rolePermissionsSchema, ({ store }) => store.rolePermissions, { permission: "admin:users" })
}

// Real backend: apiFetch(`/admin/roles/${role}/permissions`, { method: "PUT", body: permissions })
export function saveRolePermissions(role: Role, permissions: Permission[]) {
  return mockRequest(
    rolePermissionsSchema,
    ({ store }) => {
      if (role === "admin" && !permissions.includes("admin:users")) {
        throw new ApiError(422, "lockout", "Administrators must keep user management, or nobody could restore access")
      }
      store.rolePermissions[role] = [...permissions]
      return store.rolePermissions
    },
    { permission: "admin:users" },
  )
}
