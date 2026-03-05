"use client"

import { Inbox } from "lucide-react"

import { Button } from "@/components/ui/button"

type TasksEmptyStateProps = {
  hasActiveFilters: boolean
  onResetFilters: () => void
  onCreateTask: () => void
}

export function TasksEmptyState({
  hasActiveFilters,
  onResetFilters,
  onCreateTask,
}: TasksEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
        <Inbox className="size-6" />
      </div>

      <h3 className="text-lg font-semibold">
        {hasActiveFilters ? "No tasks match these filters" : "No tasks yet"}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {hasActiveFilters
          ? "Try adjusting filters or search terms, or reset to see every task."
          : "Create your first task and start building your productivity streak."}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={onCreateTask}>Create task</Button>
        {hasActiveFilters && (
          <Button variant="outline" onClick={onResetFilters}>
            Reset filters
          </Button>
        )}
      </div>
    </div>
  )
}