"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Copy, KeyRound, Loader2, UserPlus } from "lucide-react"
import { useState } from "react"
import { useForm, type Control } from "react-hook-form"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useBranches } from "@/features/api/branches/list-branches"
import { useCreateUser } from "@/features/api/users/create-user"
import { ASSIGNABLE_ROLES, STAFF_ROLE_LABELS, userCreateInputSchema } from "@/features/api/schemas/users/users.schema"
import type { UserCreated, UserCreateInput } from "@/features/api/types/users/users.types"
import { BRAND } from "@/lib/brand"
import { fullName } from "./user-name"

const EMPTY: UserCreateInput = { email: "", first_name: "", last_name: "", role: "RELATIONSHIP_OFFICER", branch_id: "" }

interface TextFieldDef {
  name: "first_name" | "last_name" | "email"
  label: string
  placeholder?: string
  /** Take the full row of the two-column grid. */
  span?: boolean
}

const NAME_FIELDS: TextFieldDef[] = [
  { name: "first_name", label: "First name" },
  { name: "last_name", label: "Last name" },
  { name: "email", label: "Work email", placeholder: `name@${BRAND.staff_email_domain}`, span: true },
]

/** "Add user" and its dialog: the new user's details, then their one-time default password. */
export function CreateUserDialog() {
  const [open, setOpen] = useState(false)
  const [created, setCreated] = useState<UserCreated | null>(null)
  const { mutate: createUser, isPending } = useCreateUser()
  const form = useForm<UserCreateInput>({ resolver: zodResolver(userCreateInputSchema), defaultValues: EMPTY })

  const onOpenChange = (next: boolean) => {
    if (isPending) return
    setOpen(next)
    if (!next) {
      form.reset(EMPTY)
      setCreated(null)
    }
  }

  const onSubmit = (values: UserCreateInput) => {
    createUser(values, { onSuccess: setCreated })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus aria-hidden /> Add user
        </Button>
      </DialogTrigger>
      <DialogContent className={MODAL_CONTENT}>
        {created ? (
          <CreatedView created={created} onDone={() => onOpenChange(false)} />
        ) : (
          <>
            <ModalHeader
              icon={UserPlus}
              title="Add a staff member"
              description="They sign in with their work email and a default password, which they'll be asked to change."
            />
            <Form {...form}>
              <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
                <ModalBody className="grid items-start gap-4 sm:grid-cols-2">
                  {NAME_FIELDS.map((textField) => (
                    <TextField key={textField.name} control={form.control} {...textField} />
                  ))}
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ASSIGNABLE_ROLES.map((role) => (
                              <SelectItem key={role} value={role}>
                                {STAFF_ROLE_LABELS[role]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <BranchField control={form.control} />
                </ModalBody>
                <ModalFooter>
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="animate-spin" aria-hidden />}
                    Add user
                  </Button>
                </ModalFooter>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** The branch they'll work from, picked from the active branches. */
function BranchField({ control }: { control: Control<UserCreateInput> }) {
  const { data, isPending, isError } = useBranches({ is_active: true, page_size: 100 })
  const branches = data?.results ?? []
  return (
    <FormField
      control={control}
      name="branch_id"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Branch</FormLabel>
          <Select value={field.value} onValueChange={field.onChange} disabled={isPending || isError}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={branchPlaceholder(isPending, isError)} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {branches.map((branch) => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** What the branch picker says before one is chosen. */
function branchPlaceholder(isPending: boolean, isError: boolean) {
  if (isPending) return "Loading branches…"
  if (isError) return "Couldn't load branches"
  return "Choose a branch"
}

/** A plain text input with its label and message. */
function TextField({ control, name, label, placeholder, span }: TextFieldDef & { control: Control<UserCreateInput> }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={span ? "sm:col-span-2" : undefined}>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...field} type={name === "email" ? "email" : "text"} placeholder={placeholder} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

/** After creating: the default password, shown once, or a note that it was emailed. */
function CreatedView({ created, onDone }: { created: UserCreated; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  const { user, default_password: password } = created

  const copy = async () => {
    if (!password) return
    await navigator.clipboard.writeText(password)
    setCopied(true)
  }

  return (
    <>
      <ModalHeader
        icon={KeyRound}
        tone="success"
        title={`${fullName(user)} has been added`}
        description={
          password
            ? "Share this default password with them privately. It's shown only once."
            : `Their default password has been emailed to ${user.email}.`
        }
      />
      {password && (
        <ModalBody>
          <div className="flex items-center gap-3 rounded-xl border bg-muted/40 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-muted-foreground">Default password for {user.email}</div>
              <div className="font-mono text-base font-medium tracking-wide">{password}</div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={copy}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </ModalBody>
      )}
      <ModalFooter>
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </ModalFooter>
    </>
  )
}
