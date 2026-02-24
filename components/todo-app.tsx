"use client"

import { useTasks } from "@/hooks/use-tasks"
import { TaskInput } from "@/components/task-input"
import { TaskFilters } from "@/components/task-filters"
import { TaskList } from "@/components/task-list"
import { TaskStats } from "@/components/task-stats"
import { TaskFooter } from "@/components/task-footer"
import { EmptyState } from "@/components/empty-state"
import { CheckCircle2 } from "lucide-react"
import { toast } from "sonner"

export function TodoApp() {
  const {
    tasks,
    filter,
    setFilter,
    addTask,
    deleteTask,
    toggleTask,
    editTask,
    clearCompleted,
    totalCount,
    activeCount,
    completedCount,
    isLoaded,
  } = useTasks()

  function handleAdd(text: string) {
    addTask(text)
    toast.success("Task added")
  }

  function handleDelete(id: string) {
    deleteTask(id)
    toast("Task deleted", { description: "The task has been removed." })
  }

  function handleToggle(id: string) {
    const task = tasks.find((t) => t.id === id)
    if (task && !task.completed) {
      toggleTask(id)
      toast.success("Nice work!", { description: "Task marked as complete." })
    } else {
      toggleTask(id)
    }
  }

  function handleClearCompleted() {
    clearCompleted()
    toast("Cleared completed tasks")
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Subtle decorative top bar */}
      <div className="h-1 w-full bg-primary" />

      <main className="mx-auto w-full max-w-2xl px-4 py-8 md:py-16">
        {/* Header */}
        <header className="mb-10 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <CheckCircle2 className="size-5" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Taskflow
            </h1>
          </div>
          <p className="text-muted-foreground text-sm ml-[52px]">
            Stay organized. Get things done.
          </p>
        </header>

        {/* Input */}
        <section className="mb-8 animate-fade-in" aria-label="Add new task">
          <TaskInput onAdd={handleAdd} />
        </section>

        {/* Stats */}
        {totalCount > 0 && (
          <section className="mb-6 animate-fade-in" aria-label="Task progress">
            <TaskStats
              activeCount={activeCount}
              completedCount={completedCount}
              totalCount={totalCount}
            />
          </section>
        )}

        {/* Filters */}
        {totalCount > 0 && (
          <section className="mb-6 animate-fade-in" aria-label="Filter tasks">
            <TaskFilters
              filter={filter}
              onFilterChange={setFilter}
              totalCount={totalCount}
              activeCount={activeCount}
              completedCount={completedCount}
            />
          </section>
        )}

        {/* Task list or empty state */}
        <section aria-label="Tasks">
          {tasks.length > 0 ? (
            <TaskList
              tasks={tasks}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={editTask}
            />
          ) : (
            <EmptyState filter={filter} />
          )}
        </section>

        {/* Footer */}
        {totalCount > 0 && (
          <section className="mt-6" aria-label="Task actions">
            <TaskFooter
              completedCount={completedCount}
              onClearCompleted={handleClearCompleted}
            />
          </section>
        )}

        {/* Attribution */}
        <footer className="mt-16 text-center">
          <p className="text-xs text-muted-foreground/60">
            {'Built with React & Tailwind CSS'}
          </p>
        </footer>
      </main>
    </div>
  )
}
