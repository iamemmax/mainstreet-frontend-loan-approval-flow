"use client"

import { ArrowRight, Gavel, Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ChoiceTiles, type ChoiceTile } from "@/components/shared/choice-tiles"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { MCC_LEVELS } from "@/features/api/schemas/users/users.schema"
import type { MccLevel, StaffUser } from "@/features/api/types/users/users.types"
import { useChangeMccLevel } from "@/features/api/users/change-mcc-level"
import { cn } from "@/lib/utils"
import { MemberCard } from "./member-card"
import { fullName } from "./user-name"

interface MccLevelDialogProps {
  /** An MCC member. */
  user: StaffUser
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Sets an MCC member's level, 1 to 3. */
export function MccLevelDialog({ user, open, onOpenChange }: MccLevelDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so it starts from their current level. */}
        {open && <MccLevelForm user={user} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

/** A member's level as the API gives it; new members start at 1. */
function levelOf(user: StaffUser): MccLevel {
  const level = user.mcc_level ?? 1
  return MCC_LEVELS.find((candidate) => candidate === level) ?? 1
}

/** The level picker inside the dialog. */
function MccLevelForm({ user, onDone }: { user: StaffUser; onDone: () => void }) {
  const name = fullName(user)
  const current = levelOf(user)
  const [level, setLevel] = useState<MccLevel>(current)
  const { mutate: changeLevel, isPending } = useChangeMccLevel()
  const hasChanged = level !== current

  const save = () => {
    changeLevel(
      { id: user.id, input: { level } },
      {
        onSuccess: (saved) => {
          toast.success(`${name} is now MCC level ${saved.mcc_level ?? level}`)
          onDone()
        },
      },
    )
  }

  return (
    <>
      <ModalHeader
        icon={Gavel}
        title="Change MCC level"
        description="Micro Credit Committee members sit at level 1, 2 or 3."
      />
      <ModalBody className="space-y-4">
        <MemberCard user={user} aside={`Level ${current}`} />
        <ChoiceTiles
          aria-label="MCC level"
          options={levelTiles(level, current)}
          value={level}
          onChange={setLevel}
          layout="stack"
          className="grid-cols-3"
        />
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {hasChanged ? (
            <>
              Level {current} <ArrowRight className="size-3.5" aria-hidden />
              <span className="font-medium text-foreground">Level {level}</span>
            </>
          ) : (
            "Pick a new level for them."
          )}
        </p>
      </ModalBody>
      <ModalFooter aside="Recorded in the activity log">
        <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
          Cancel
        </Button>
        <Button type="button" onClick={save} disabled={isPending || !hasChanged}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Save level
        </Button>
      </ModalFooter>
    </>
  )
}

/** The three levels as tiles, the member's level now marked "Current". */
function levelTiles(value: MccLevel, current: MccLevel): ChoiceTile<MccLevel>[] {
  return MCC_LEVELS.map((level) => ({
    value: level,
    label: `Level ${level}`,
    description: level === current ? "Current" : undefined,
    icon: <LevelBars level={level} isPicked={level === value} />,
  }))
}

/** A small rising-bars mark: one bar lit per level, so the three tiles read as a step up. */
function LevelBars({ level, isPicked }: { level: MccLevel; isPicked: boolean }) {
  return (
    <span aria-hidden className="flex h-4 items-end gap-0.5">
      {MCC_LEVELS.map((bar) => (
        <span
          key={bar}
          className={cn(
            "w-1.5 rounded-sm transition-colors",
            BAR_HEIGHT[bar],
            bar <= level && (isPicked ? "bg-primary-foreground" : "bg-foreground/50"),
            bar > level && (isPicked ? "bg-primary-foreground/30" : "bg-foreground/15"),
          )}
        />
      ))}
    </span>
  )
}

/** Each bar's height in the mark, shortest first. */
const BAR_HEIGHT: Record<MccLevel, string> = {
  1: "h-1.5",
  2: "h-2.5",
  3: "h-4",
}
