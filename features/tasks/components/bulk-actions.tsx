"use client"

import { CheckCheck, Trash2 } from "lucide-react"

import { PRIORITY_LABELS } from "@/features/tasks/constants"
import type { TaskPriority } from "@/features/tasks/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type BulkActionsProps = {
  selectedCount: number
  onClearSelection: () => void
  onCompleteSelected: () => void
  onDeleteSelected: () => void
  onSetPriority: (priority: TaskPriority) => void
}

export function BulkActions({
  selectedCount,
  onClearSelection,
  onCompleteSelected,
  onDeleteSelected,
  onSetPriority,
}: BulkActionsProps) {
  if (selectedCount === 0) return null

  return (
    <section className="animate-fade-in rounded-xl border border-primary/25 bg-primary/5 p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-foreground">
          <strong>{selectedCount}</strong> selected
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onCompleteSelected}>
            <CheckCheck className="size-4" />
            Complete selected
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                Set priority
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(["high", "medium", "low"] as const).map((priority) => (
                <DropdownMenuItem
                  key={priority}
                  onClick={() => onSetPriority(priority)}
                >
                  {PRIORITY_LABELS[priority]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button type="button" variant="destructive" size="sm" onClick={onDeleteSelected}>
            <Trash2 className="size-4" />
            Delete selected
          </Button>

          <Button type="button" variant="ghost" size="sm" onClick={onClearSelection}>
            Clear selection
          </Button>
        </div>
      </div>
    </section>
  )
}