"use client"

import { useState } from "react"
import { LayoutGrid, List, Plus, Search, Sparkles } from "lucide-react"

import {
  PRIORITY_LABELS,
  SORT_LABELS,
  STATUS_LABELS,
  VIEW_LABELS,
} from "@/features/tasks/constants"
import {
  TASK_PRIORITIES,
  TASK_SORT_OPTIONS,
  TASK_STATUSES,
  TASK_VIEW_MODES,
  type TaskFiltersState,
  type TaskViewMode,
} from "@/features/tasks/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type TaskToolbarProps = {
  filters: TaskFiltersState
  tags: string[]
  onQuickAdd: (title: string) => void
  onOpenCreate: () => void
  onSetQuery: (query: string) => void
  onSetStatusFilter: (status: TaskFiltersState["status"]) => void
  onSetPriorityFilter: (priority: TaskFiltersState["priority"]) => void
  onSetTagFilter: (tag: string | "all") => void
  onSetSort: (sortBy: TaskFiltersState["sortBy"]) => void
  onSetView: (view: TaskViewMode) => void
  onResetFilters: () => void
}

export function TaskToolbar({
  filters,
  tags,
  onQuickAdd,
  onOpenCreate,
  onSetQuery,
  onSetStatusFilter,
  onSetPriorityFilter,
  onSetTagFilter,
  onSetSort,
  onSetView,
  onResetFilters,
}: TaskToolbarProps) {
  const [quickAddTitle, setQuickAddTitle] = useState("")

  return (
    <section className="space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const nextTitle = quickAddTitle.trim()
          if (!nextTitle) return
          onQuickAdd(nextTitle)
          setQuickAddTitle("")
        }}
        className="flex flex-col gap-2 sm:flex-row"
        aria-label="Quick add task"
      >
        <div className="relative flex-1">
          <Input
            value={quickAddTitle}
            onChange={(event) => setQuickAddTitle(event.target.value)}
            placeholder="Add a task quickly and press Enter"
            aria-label="Task title"
            maxLength={120}
            className="h-11 pl-10"
          />
          <Sparkles className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>

        <Button type="submit" className="h-11">
          <Plus className="size-4" />
          Add task
        </Button>

        <Button type="button" variant="outline" className="h-11" onClick={onOpenCreate}>
          Full editor
        </Button>
      </form>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Input
            value={filters.query}
            onChange={(event) => onSetQuery(event.target.value)}
            placeholder="Search title, description, or tags"
            aria-label="Search tasks"
            className="h-10 pl-9"
          />
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>

        <Select value={filters.status} onValueChange={onSetStatusFilter}>
          <SelectTrigger className="h-10 w-full">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {TASK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.priority} onValueChange={onSetPriorityFilter}>
          <SelectTrigger className="h-10 w-full">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            {TASK_PRIORITIES.map((priority) => (
              <SelectItem key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.tag} onValueChange={onSetTagFilter}>
          <SelectTrigger className="h-10 w-full">
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tags</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Select value={filters.sortBy} onValueChange={onSetSort}>
            <SelectTrigger className="h-9 w-[170px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {TASK_SORT_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {SORT_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button type="button" variant="ghost" size="sm" onClick={onResetFilters}>
            Reset filters
          </Button>
        </div>

        <div className="inline-flex rounded-lg border border-border p-1">
          {TASK_VIEW_MODES.map((viewMode) => {
            const isActive = filters.view === viewMode

            return (
              <button
                key={viewMode}
                type="button"
                onClick={() => onSetView(viewMode)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-pressed={isActive}
              >
                {viewMode === "list" ? <List className="size-3.5" /> : <LayoutGrid className="size-3.5" />}
                {VIEW_LABELS[viewMode]}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}