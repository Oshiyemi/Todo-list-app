"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { useTasks } from "@/features/tasks/hooks/useTasks"
import { TaskToolbar } from "@/features/tasks/components/task-toolbar"
import { TaskSummary } from "@/features/tasks/components/task-summary"
import { TaskListView } from "@/features/tasks/components/task-list-view"
import { TaskBoardView } from "@/features/tasks/components/task-board-view"
import { TaskInsightsCard } from "@/features/tasks/components/task-insights"
import { BulkActions } from "@/features/tasks/components/bulk-actions"
import { TaskFormDialog } from "@/features/tasks/components/task-form-dialog"
import { TasksEmptyState } from "@/features/tasks/components/tasks-empty-state"
import { TasksSkeleton } from "@/features/tasks/components/tasks-skeleton"
import { ProfileMenu } from "@/features/tasks/components/profile-menu"
import type { Task, TaskDraft } from "@/features/tasks/types"
import { ErrorBoundary } from "@/components/error-boundary"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

function TodoWorkspace() {
  const {
    visibleTasks,
    groupedTasks,
    filters,
    profile,
    tags,
    insights,
    isLoaded,
    error,
    clearError,

    totalCount,
    activeCount,
    completedCount,

    selectedTaskSet,
    selectedCount,
    allVisibleSelected,

    addTask,
    updateTask,
    setTaskStatus,
    toggleTaskStatus,
    deleteTask,
    restoreTask,
    clearCompleted,
    moveTask,

    toggleTaskSelection,
    selectAllVisible,
    clearSelection,
    bulkCompleteSelected,
    bulkDeleteSelected,
    bulkSetPriority,

    setQuery,
    setStatusFilter,
    setPriorityFilter,
    setTagFilter,
    setSortBy,
    setView,
    resetFilters,

    updateProfileName,
    setNotificationsEnabled,
  } = useTasks()

  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isClearCompletedDialogOpen, setIsClearCompletedDialogOpen] = useState(false)

  useEffect(() => {
    if (!error) return
    toast.error(error)
    clearError()
  }, [error, clearError])

  const dragEnabled = filters.sortBy === "manual"
  const hasActiveFilters = useMemo(
    () =>
      filters.query.length > 0 ||
      filters.status !== "all" ||
      filters.priority !== "all" ||
      filters.tag !== "all",
    [filters],
  )

  function openCreateDialog() {
    setEditingTask(null)
    setIsTaskDialogOpen(true)
  }

  function openEditDialog(task: Task) {
    setEditingTask(task)
    setIsTaskDialogOpen(true)
  }

  function handleQuickAdd(title: string) {
    const created = addTask({ title })
    if (created) {
      toast.success("Task added")
    }
  }

  function handleTaskFormSubmit(draft: TaskDraft) {
    if (editingTask) {
      const updated = updateTask(editingTask.id, draft)
      if (updated) {
        toast.success("Task updated")
        setEditingTask(null)
        return true
      }
      return false
    }

    const created = addTask(draft)
    if (created) {
      toast.success("Task created")
      return true
    }

    return false
  }

  function handleDelete(taskId: string) {
    const deleted = deleteTask(taskId)
    if (!deleted) return

    toast("Task deleted", {
      description: "Undo is available for this action.",
      action: {
        label: "Undo",
        onClick: () => {
          restoreTask(deleted)
          toast.success("Task restored")
        },
      },
    })
  }

  function handleInlineRename(taskId: string, title: string) {
    const updated = updateTask(taskId, { title })
    if (!updated) return
    toast.success("Task title updated")
  }

  function handleStatusChange(taskId: string) {
    const changed = toggleTaskStatus(taskId)
    if (changed) {
      toast.success("Task status updated")
    }
  }

  function handleDeleteSelected() {
    const deletedTasks = bulkDeleteSelected()
    if (deletedTasks.length === 0) return

    toast("Selected tasks deleted", {
      description: `${deletedTasks.length} task(s) removed.`,
      action: {
        label: "Undo",
        onClick: () => {
          ;[...deletedTasks].reverse().forEach((task) => restoreTask(task))
          toast.success("Selection restored")
        },
      },
    })
  }

  function handleClearCompleted() {
    const removed = clearCompleted()
    if (removed.length === 0) return

    toast("Completed tasks removed", {
      description: `${removed.length} completed task(s) cleared.`,
      action: {
        label: "Undo",
        onClick: () => {
          ;[...removed].reverse().forEach((task) => restoreTask(task))
          toast.success("Completed tasks restored")
        },
      },
    })

    setIsClearCompletedDialogOpen(false)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background">
        <div className="h-1 w-full bg-primary" />
        <main className="mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
          <TasksSkeleton />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="h-1 w-full bg-primary" />

      <main className="mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-3">
              <Image
                src="/new-logo.png"
                alt="Taskflow logo"
                width={164}
                height={36}
                priority
                className="h-8 w-auto shrink-0 translate-y-0.5 object-contain"
              />
              <h1 className="text-2xl font-bold tracking-tight">Taskflow</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Guest mode workspace with smart local task management.
            </p>
          </div>

          <ProfileMenu
            profile={profile}
            onUpdateName={updateProfileName}
            onToggleNotifications={setNotificationsEnabled}
          />
        </header>

        <div className="space-y-4">
          <TaskToolbar
            filters={filters}
            tags={tags}
            onQuickAdd={handleQuickAdd}
            onOpenCreate={openCreateDialog}
            onSetQuery={setQuery}
            onSetStatusFilter={setStatusFilter}
            onSetPriorityFilter={setPriorityFilter}
            onSetTagFilter={setTagFilter}
            onSetSort={setSortBy}
            onSetView={setView}
            onResetFilters={resetFilters}
          />

          <TaskSummary
            totalCount={totalCount}
            activeCount={activeCount}
            completedCount={completedCount}
            visibleCount={visibleTasks.length}
            allVisibleSelected={allVisibleSelected}
            onSelectAllVisible={selectAllVisible}
          />

          <BulkActions
            selectedCount={selectedCount}
            onClearSelection={clearSelection}
            onCompleteSelected={() => {
              const totalUpdated = bulkCompleteSelected()
              if (totalUpdated > 0) {
                toast.success(`${totalUpdated} task(s) marked as done`)
              }
            }}
            onDeleteSelected={handleDeleteSelected}
            onSetPriority={(priority) => {
              const updated = bulkSetPriority(priority)
              if (updated > 0) {
                toast.success(`${updated} task(s) updated`)
              }
            }}
          />

          <TaskInsightsCard insights={insights} />

          {!dragEnabled && (
            <p className="rounded-lg border border-border/70 bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
              Reordering is enabled when sort mode is set to "Manual order".
            </p>
          )}

          {visibleTasks.length === 0 ? (
            <TasksEmptyState
              hasActiveFilters={hasActiveFilters}
              onResetFilters={resetFilters}
              onCreateTask={openCreateDialog}
            />
          ) : filters.view === "list" ? (
            <div className="animate-fade-in">
              <TaskListView
                tasks={visibleTasks}
                selectedTaskSet={selectedTaskSet}
                dragEnabled={dragEnabled}
                onSelect={toggleTaskSelection}
                onToggleStatus={handleStatusChange}
                onDelete={handleDelete}
                onInlineRename={handleInlineRename}
                onOpenEdit={openEditDialog}
                onStatusChange={(taskId, status) => {
                  const updated = setTaskStatus(taskId, status)
                  if (updated) toast.success("Task status changed")
                }}
                onPriorityChange={(taskId, priority) => {
                  const updated = updateTask(taskId, { priority })
                  if (updated) toast.success("Task priority changed")
                }}
                onMoveTask={moveTask}
              />
            </div>
          ) : (
            <div className="animate-fade-in">
              <TaskBoardView
                groupedTasks={groupedTasks}
                selectedTaskSet={selectedTaskSet}
                dragEnabled={dragEnabled}
                onSelect={toggleTaskSelection}
                onToggleStatus={handleStatusChange}
                onDelete={handleDelete}
                onInlineRename={handleInlineRename}
                onOpenEdit={openEditDialog}
                onStatusChange={(taskId, status) => {
                  const updated = setTaskStatus(taskId, status)
                  if (updated) toast.success("Task status changed")
                }}
                onPriorityChange={(taskId, priority) => {
                  const updated = updateTask(taskId, { priority })
                  if (updated) toast.success("Task priority changed")
                }}
                onMoveTask={moveTask}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card p-3 text-xs text-muted-foreground">
            <p className="inline-flex items-center gap-1">
              <Sparkles className="size-3.5" />
              Undo is available after delete actions.
            </p>

            {completedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setIsClearCompletedDialogOpen(true)}
              >
                <Trash2 className="size-4" />
                Delete all completed ({completedCount})
              </Button>
            )}
          </div>
        </div>
      </main>

      <TaskFormDialog
        open={isTaskDialogOpen}
        onOpenChange={(open) => {
          setIsTaskDialogOpen(open)
          if (!open) setEditingTask(null)
        }}
        onSubmit={handleTaskFormSubmit}
        initialTask={editingTask}
      />

      <AlertDialog
        open={isClearCompletedDialogOpen}
        onOpenChange={setIsClearCompletedDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all completed tasks?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes every completed task from this local workspace. You can still undo immediately after deleting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearCompleted}>Delete completed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function TodoApp() {
  return (
    <ErrorBoundary>
      <TodoWorkspace />
    </ErrorBoundary>
  )
}
