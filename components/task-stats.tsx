"use client"

import { cn } from "@/lib/utils"

type TaskStatsProps = {
  activeCount: number
  completedCount: number
  totalCount: number
}

export function TaskStats({ activeCount, completedCount, totalCount }: TaskStatsProps) {
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className="flex flex-col gap-3">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${completedCount} of ${totalCount} tasks completed`}
          />
        </div>
        <span className={cn(
          "text-xs font-mono font-semibold tabular-nums transition-all",
          progress === 100 ? "text-accent" : "text-muted-foreground"
        )}>
          {Math.round(progress)}%
        </span>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          <strong className="text-foreground font-semibold">{activeCount}</strong> remaining
        </span>
        <span>
          <strong className="text-foreground font-semibold">{completedCount}</strong> completed
        </span>
      </div>
    </div>
  )
}
