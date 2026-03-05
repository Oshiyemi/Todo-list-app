export const TASK_STATUSES = ["todo", "in_progress", "done"] as const
export const TASK_PRIORITIES = ["low", "medium", "high"] as const
export const TASK_RECURRENCES = ["none", "daily", "weekly", "monthly"] as const
export const TASK_SORT_OPTIONS = ["manual", "dueDate", "priority", "createdAt", "updatedAt"] as const
export const TASK_VIEW_MODES = ["list", "board"] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]
export type TaskPriority = (typeof TASK_PRIORITIES)[number]
export type TaskRecurrence = (typeof TASK_RECURRENCES)[number]
export type TaskSortBy = (typeof TASK_SORT_OPTIONS)[number]
export type TaskViewMode = (typeof TASK_VIEW_MODES)[number]

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
  completedAt: string | null
  order: number
  recurrence: TaskRecurrence
  nextDueDate: string | null
  reminderAt: string | null
  reminderSentAt: string | null
}

export interface TaskDraft {
  title: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string | null
  tags?: string[]
  recurrence?: TaskRecurrence
  reminderAt?: string | null
}

export interface TaskFiltersState {
  query: string
  status: TaskStatus | "all"
  priority: TaskPriority | "all"
  tag: string | "all"
  sortBy: TaskSortBy
  view: TaskViewMode
}

export interface GuestProfile {
  id: string
  displayName: string
  notificationsEnabled: boolean
  createdAt: string
  updatedAt: string
}

export interface TaskTrendPoint {
  label: string
  completed: number
}

export interface TaskInsights {
  completedToday: number
  completedThisWeek: number
  overdue: number
  trend: TaskTrendPoint[]
}
