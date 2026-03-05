"use client"

import { useState } from "react"
import { LogIn, User } from "lucide-react"

import type { GuestProfile } from "@/features/tasks/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

type ProfileMenuProps = {
  profile: GuestProfile
  onUpdateName: (name: string) => boolean
  onToggleNotifications: (enabled: boolean) => Promise<boolean>
}

export function ProfileMenu({
  profile,
  onUpdateName,
  onToggleNotifications,
}: ProfileMenuProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [nameInput, setNameInput] = useState(profile.displayName)
  const [isSavingNotification, setIsSavingNotification] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" className="h-9 gap-2 rounded-full px-3">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden sm:inline">{profile.displayName}</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="flex items-center gap-2">
            <LogIn className="size-4" />
            Guest mode (local profile)
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <div className="px-2 py-2">
            <div className="mb-2 text-xs text-muted-foreground">Notifications</div>
            <label className="flex items-center justify-between gap-3 text-sm">
              Reminder notifications
              <Switch
                checked={profile.notificationsEnabled}
                disabled={isSavingNotification}
                onCheckedChange={async (checked) => {
                  setIsSavingNotification(true)
                  await onToggleNotifications(Boolean(checked))
                  setIsSavingNotification(false)
                }}
                aria-label="Enable reminder notifications"
              />
            </label>
          </div>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => {
              setNameInput(profile.displayName)
              setIsDialogOpen(true)
            }}
          >
            <User className="size-4" />
            Edit profile name
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit local profile</DialogTitle>
            <DialogDescription>
              This app runs in guest mode and stores your profile only in this browser.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label htmlFor="profile-name" className="text-sm font-medium">
              Display name
            </label>
            <Input
              id="profile-name"
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value)}
              maxLength={40}
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                const updated = onUpdateName(nameInput)
                if (updated) {
                  setIsDialogOpen(false)
                }
              }}
            >
              Save profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}