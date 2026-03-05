"use client"

import { useMemo, useState } from "react"
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Tag,
  Trash2,
} from "lucide-react"

import { PRIORITY_LABELS, STATUS_LABELS } from "@/features/tasks/constants"
import type { Task, TaskPriority, TaskStatus } from "@/features/tasks/types"
import { formatDateTime, formatDueDate, isDueToday, isTaskOverdue } from "@/utils/date"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"

type TaskCardProps = {
  task: Task
  isSelected: boolean
  dragEnabled: boolean
  onSelect: (taskId: string, selected: boolean) => void
  onToggleStatus: (taskId: string) => void
  onDelete: (taskId: string) => void
  onInlineRename: (taskId: string, title: string) => void
  onOpenEdit: (task: Task) => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onPriorityChange: (taskId: string, priority: TaskPriority) => void
  onDragStart: (taskId: string) => void
  onDropBefore: (taskId: string) => void
}

const statusTransitions: TaskStatus[] = ["todo", "in_progress", "done"]

export const TaskCard = ({
  task,
  isSelected,
  dragEnabled,
  onSelect,
  onToggleStatus,
  onDelete,
  onInlineRename,
  onOpenEdit,
  onStatusChange,
  onPriorityChange,
  onDragStart,
  onDropBefore,
}: TaskCardProps) => {
  const [isRenaming, setIsRenaming] = useState(false)
  const [titleInput, setTitleInput] = useState(task.title)

  const overdue = isTaskOverdue(task.dueDate, task.status === "done")
  const dueToday = isDueToday(task.dueDate)

  const priorityBadgeVariant = useMemo(() => {
    if (task.priority === "high") return "destructive"
    if (task.priority === "medium") return "secondary"
    return "outline"
  }, [task.priority])

  return (
    <div
      role="listitem"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        onDropBefore(task.id)
      }}
      className={cn(
        "group rounded-xl border border-border/80 bg-card p-3 shadow-xs transition-all duration-200",
        "hover:border-primary/35 hover:shadow-sm focus-within:ring-2 focus-within:ring-ring/35",
        task.status === "done" && "opacity-80",
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(task.id, Boolean(checked))}
          aria-label={`Select task ${task.title}`}
          className="mt-1"
        />

        <button
          type="button"
          onClick={() => onToggleStatus(task.id)}
          className="mt-0.5 text-muted-foreground transition-colors hover:text-primary"
          aria-label={task.status === "done" ? "Mark as not done" : "Mark as done"}
        >
          {task.status === "done" ? (
            <CheckCircle2 className="size-5 text-accent" />
          ) : (
            <Circle className="size-5" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          {isRenaming ? (
            <Input
              value={titleInput}
              onChange={(event) => setTitleInput(event.target.value)}
              onBlur={() => {
                onInlineRename(task.id, titleInput)
                setIsRenaming(false)
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  onInlineRename(task.id, titleInput)
                  setIsRenaming(false)
                }

                if (event.key === "Escape") {
                  event.preventDefault()
                  setTitleInput(task.title)
                  setIsRenaming(false)
                }
              }}
              aria-label="Edit task title"
              autoFocus
              maxLength={120}
              className="h-8"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsRenaming(true)}
              className={cn(
                "w-full text-left text-sm font-medium leading-relaxed text-card-foreground",
                "focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none",
                task.status === "done" && "text-muted-foreground line-through",
              )}
              aria-label={`Rename ${task.title}`}
            >
              {task.title}
            </button>
          )}

          {task.description && (
            <p className="line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{STATUS_LABELS[task.status]}</Badge>
            <Badge variant={priorityBadgeVariant}>{PRIORITY_LABELS[task.priority]}</Badge>

            {task.dueDate && (
              <Badge
                variant={overdue ? "destructive" : "secondary"}
                className="gap-1"
              >
                <CalendarClock className="size-3" />
                {overdue ? "Overdue" : dueToday ? "Due today" : formatDueDate(task.dueDate)}
              </Badge>
            )}

            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1 lowercase">
                <Tag className="size-3" />
                {tag}
              </Badge>
            ))}

            {task.reminderAt && (
              <Badge variant="outline">Reminder {formatDateTime(task.reminderAt)}</Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            draggable={dragEnabled}
            onDragStart={() => onDragStart(task.id)}
            className={cn(
              "rounded-md p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground",
              !dragEnabled && "cursor-not-allowed opacity-50",
            )}
            aria-label={dragEnabled ? "Drag to reorder" : "Enable manual sort to reorder"}
          >
            <GripVertical className="size-4" />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Task actions">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Task actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setIsRenaming(true)}>
                <Pencil className="size-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onOpenEdit(task)}>Edit details</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Status</DropdownMenuLabel>
              {statusTransitions.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => onStatusChange(task.id, status)}
                  disabled={status === task.status}
                >
                  {STATUS_LABELS[status]}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Priority</DropdownMenuLabel>
              {(["high", "medium", "low"] as const).map((priority) => (
                <DropdownMenuItem
                  key={priority}
                  onClick={() => onPriorityChange(task.id, priority)}
                  disabled={priority === task.priority}
                >
                  {PRIORITY_LABELS[priority]}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(task.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}