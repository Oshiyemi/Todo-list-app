"use client"

import { Checkbox } from "@/components/ui/checkbox"

type TaskSummaryProps = {
  totalCount: number
  activeCount: number
  completedCount: number
  visibleCount: number
  allVisibleSelected: boolean
  onSelectAllVisible: (selected: boolean) => void
}

export function TaskSummary({
  totalCount,
  activeCount,
  completedCount,
  visibleCount,
  allVisibleSelected,
  onSelectAllVisible,
}: TaskSummaryProps) {
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Progress</p>
          <p className="text-xs text-muted-foreground">
            {completedCount} completed, {activeCount} active, {totalCount} total
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <Checkbox
            checked={allVisibleSelected}
            onCheckedChange={(checked) => onSelectAllVisible(Boolean(checked))}
            aria-label="Select all visible tasks"
          />
          Select visible ({visibleCount})
        </label>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${progress}% completed`}
        />
      </div>
    </section>
  )
}