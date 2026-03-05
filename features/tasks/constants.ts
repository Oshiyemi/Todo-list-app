import type {
  TaskFiltersState,
  TaskPriority,
  TaskRecurrence,
  TaskSortBy,
  TaskStatus,
  TaskViewMode,
} from "@/features/tasks/types"

export const DEFAULT_FILTERS: TaskFiltersState = {
  query: "",
  status: "all",
  priority: "all",
  tag: "all",
  sortBy: "manual",
  view: "list",
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
}

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
}

export const RECURRENCE_LABELS: Record<TaskRecurrence, string> = {
  none: "Does not repeat",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
}

export const SORT_LABELS: Record<TaskSortBy, string> = {
  manual: "Manual order",
  dueDate: "Due date",
  priority: "Priority",
  createdAt: "Created date",
  updatedAt: "Recently updated",
}

export const VIEW_LABELS: Record<TaskViewMode, string> = {
  list: "List",
  board: "Board",
}

export const TASKS_STORAGE_KEY = "tasks.v2"
export const PROFILE_STORAGE_KEY = "profile.v1"
export const LEGACY_TASKS_STORAGE_KEY = "taskflow-tasks"