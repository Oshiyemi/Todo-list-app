"use client"

import { ClipboardList } from "lucide-react"
import type { FilterType } from "@/hooks/use-tasks"

type EmptyStateProps = {
  filter: FilterType
}

export function EmptyState({ filter }: EmptyStateProps) {
  const messages: Record<FilterType, { title: string; description: string }> = {
    all: {
      title: "No tasks yet",
      description: "Add your first task above to get started. Stay organized and productive!",
    },
    active: {
      title: "All caught up!",
      description: "You have no active tasks. Time to relax or add something new.",
    },
    completed: {
      title: "Nothing completed yet",
      description: "Complete some tasks and they will appear here.",
    },
  }

  const { title, description } = messages[filter]

  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-secondary/80 mb-5">
        <ClipboardList className="size-7 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="max-w-xs text-center text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  )
}
