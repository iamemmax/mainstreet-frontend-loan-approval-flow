import type { z } from "zod"
import type {
  changePasswordInputSchema,
  newDelegationInputSchema,
  notificationChannelSchema,
  notificationPrefsSchema,
  passwordFormSchema,
  setPinFormSchema,
} from "./schemas"

export type NotificationChannel = z.infer<typeof notificationChannelSchema>
export type NotificationPrefs = z.infer<typeof notificationPrefsSchema>
export type SetPinFormValues = z.infer<typeof setPinFormSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>
export type NewDelegationInput = z.infer<typeof newDelegationInputSchema>
export type PasswordFormValues = z.infer<typeof passwordFormSchema>
