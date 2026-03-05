"use client"

import { useState } from "react"

import { STATUS_LABELS } from "@/features/tasks/constants"
import type { Task, TaskPriority, TaskStatus } from "@/features/tasks/types"
import { TaskCard } from "@/features/tasks/components/task-card"
import { cn } from "@/lib/utils"

type GroupedTasks = {
  todo: Task[]
  in_progress: Task[]
  done: Task[]
}

type TaskBoardViewProps = {
  groupedTasks: GroupedTasks
  selectedTaskSet: Set<string>
  dragEnabled: boolean
  onSelect: (taskId: string, selected: boolean) => void
  onToggleStatus: (taskId: string) => void
  onDelete: (taskId: string) => void
  onInlineRename: (taskId: string, title: string) => void
  onOpenEdit: (task: Task) => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onPriorityChange: (taskId: string, priority: TaskPriority) => void
  onMoveTask: (activeId: string, overId: string | null, toStatus?: TaskStatus) => void
}

const columns: TaskStatus[] = ["todo", "in_progress", "done"]

export function TaskBoardView({
  groupedTasks,
  selectedTaskSet,
  dragEnabled,
  onSelect,
  onToggleStatus,
  onDelete,
  onInlineRename,
  onOpenEdit,
  onStatusChange,
  onPriorityChange,
  onMoveTask,
}: TaskBoardViewProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null)

  return (
    <div className="grid gap-4 md:grid-cols-3" aria-label="Tasks in board view">
      {columns.map((columnStatus) => {
        const columnTasks = groupedTasks[columnStatus]

        return (
          <section
            key={columnStatus}
            className="rounded-xl border border-border/70 bg-card/40 p-3"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              if (!draggingTaskId) return
              onMoveTask(draggingTaskId, null, columnStatus)
              setDraggingTaskId(null)
            }}
            aria-label={`${STATUS_LABELS[columnStatus]} column`}
          >
            <header className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">{STATUS_LABELS[columnStatus]}</h3>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                {columnTasks.length}
              </span>
            </header>

            <div className="space-y-2">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isSelected={selectedTaskSet.has(task.id)}
                  dragEnabled={dragEnabled}
                  onSelect={onSelect}
                  onToggleStatus={onToggleStatus}
                  onDelete={onDelete}
                  onInlineRename={onInlineRename}
                  onOpenEdit={onOpenEdit}
                  onStatusChange={onStatusChange}
                  onPriorityChange={onPriorityChange}
                  onDragStart={(taskId) => setDraggingTaskId(taskId)}
                  onDropBefore={(targetTaskId) => {
                    if (!draggingTaskId || draggingTaskId === targetTaskId) return
                    onMoveTask(draggingTaskId, targetTaskId, columnStatus)
                    setDraggingTaskId(null)
                  }}
                />
              ))}

              {columnTasks.length === 0 && (
                <div
                  className={cn(
                    "rounded-lg border border-dashed border-border p-4 text-center text-xs",
                    "text-muted-foreground transition-colors",
                  )}
                >
                  Drop tasks here
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}