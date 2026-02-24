"use client"

import { useState, useRef, useEffect } from "react"
import { Check, Pencil, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Task } from "@/hooks/use-tasks"

type TaskItemProps = {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (id: string, newText: string) => void
}

export function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.text)
  const [isDeleting, setIsDeleting] = useState(false)
  const [justToggled, setJustToggled] = useState(false)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus()
      editInputRef.current?.select()
    }
  }, [isEditing])

  function handleToggle() {
    setJustToggled(true)
    onToggle(task.id)
    setTimeout(() => setJustToggled(false), 350)
  }

  function handleDelete() {
    setIsDeleting(true)
    setTimeout(() => onDelete(task.id), 250)
  }

  function handleEditSubmit() {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== task.text) {
      onEdit(task.id, trimmed)
    } else {
      setEditValue(task.text)
    }
    setIsEditing(false)
  }

  function handleEditKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      handleEditSubmit()
    } else if (e.key === "Escape") {
      setEditValue(task.text)
      setIsEditing(false)
    }
  }

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/20",
        isDeleting && "animate-slide-out",
        !isDeleting && "animate-slide-in"
      )}
      role="listitem"
    >
      {/* Custom checkbox */}
      <button
        type="button"
        onClick={handleToggle}
        className={cn(
          "relative flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
          task.completed
            ? "border-accent bg-accent text-accent-foreground"
            : "border-muted-foreground/30 hover:border-primary",
          justToggled && "animate-check-bounce"
        )}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.completed && <Check className="size-3.5 stroke-[3]" />}
      </button>

      {/* Task text / edit input */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={editInputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={handleEditKeyDown}
            className="w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30 transition-all"
            aria-label="Edit task"
          />
        ) : (
          <p
            className={cn(
              "text-sm leading-relaxed transition-all duration-300 truncate",
              task.completed
                ? "text-muted-foreground line-through decoration-muted-foreground/40"
                : "text-card-foreground"
            )}
          >
            {task.text}
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div
        className={cn(
          "flex items-center gap-1 transition-opacity duration-200",
          isEditing ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        )}
      >
        {isEditing ? (
          <>
            <button
              type="button"
              onClick={handleEditSubmit}
              className="flex size-8 items-center justify-center rounded-lg text-accent transition-colors hover:bg-accent/10"
              aria-label="Save edit"
            >
              <Check className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditValue(task.text)
                setIsEditing(false)
              }}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Cancel edit"
            >
              <X className="size-4" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Edit task"
            >
              <Pencil className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete task"
            >
              <Trash2 className="size-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
