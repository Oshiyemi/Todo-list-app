"use client"

import { cn } from "@/lib/utils"
import type { FilterType } from "@/hooks/use-tasks"

type TaskFiltersProps = {
  filter: FilterType
  onFilterChange: (filter: FilterType) => void
  totalCount: number
  activeCount: number
  completedCount: number
}

const filters: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
]

export function TaskFilters({
  filter,
  onFilterChange,
  totalCount,
  activeCount,
  completedCount,
}: TaskFiltersProps) {
  function getCount(f: FilterType) {
    if (f === "all") return totalCount
    if (f === "active") return activeCount
    return completedCount
  }

  return (
    <div className="flex items-center gap-1 rounded-xl bg-secondary/60 p-1" role="tablist" aria-label="Filter tasks">
      {filters.map(({ value, label }) => {
        const isActive = filter === value
        const count = getCount(value)
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange(value)}
            className={cn(
              "relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
            <span
              className={cn(
                "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
