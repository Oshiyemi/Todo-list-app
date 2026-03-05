"use client"

import { useState } from "react"

import type { Task, TaskPriority, TaskStatus } from "@/features/tasks/types"
import { TaskCard } from "@/features/tasks/components/task-card"

type TaskListViewProps = {
  tasks: Task[]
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

export function TaskListView({
  tasks,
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
}: TaskListViewProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null)

  return (
    <div className="space-y-2" role="list" aria-label="Tasks in list view">
      {tasks.map((task) => (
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
            onMoveTask(draggingTaskId, targetTaskId)
            setDraggingTaskId(null)
          }}
        />
      ))}

      {tasks.length > 0 && draggingTaskId && (
        <div
          className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted-foreground"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            onMoveTask(draggingTaskId, null)
            setDraggingTaskId(null)
          }}
        >
          Drop here to move to the bottom
        </div>
      )}
    </div>
  )
}