import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfDay,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
  startOfWeek,
  subDays,
} from "date-fns"

import { PRIORITY_ORDER } from "@/features/tasks/constants"
import type {
  Task,
  TaskDraft,
  TaskFiltersState,
  TaskInsights,
  TaskPriority,
  TaskRecurrence,
  TaskStatus,
} from "@/features/tasks/types"
import { sanitizeTags, sanitizeText } from "@/utils/validation"

export type LegacyTask = {
  id?: string
  text?: string
  completed?: boolean
  createdAt?: number
}

export function generateTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function normalizeDueDate(value: string | null | undefined) {
  if (!value) return null
  const cleaned = value.slice(0, 10)
  const parsed = new Date(`${cleaned}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? null : cleaned
}

function normalizeReminderDateTime(value: string | null | undefined) {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString()
}

export function getNextDueDate(dueDate: string | null, recurrence: TaskRecurrence) {
  if (!dueDate || recurrence === "none") return null

  const base = parseISO(`${dueDate}T00:00:00`)

  if (recurrence === "daily") {
    return format(addDays(base, 1), "yyyy-MM-dd")
  }

  if (recurrence === "weekly") {
    return format(addWeeks(base, 1), "yyyy-MM-dd")
  }

  return format(addMonths(base, 1), "yyyy-MM-dd")
}

export function createTaskFromDraft(draft: TaskDraft, order: number): Task {
  const now = new Date().toISOString()

  return {
    id: generateTaskId(),
    title: sanitizeText(draft.title, 120),
    description: sanitizeText(draft.description ?? "", 600),
    status: draft.status ?? "todo",
    priority: draft.priority ?? "medium",
    dueDate: normalizeDueDate(draft.dueDate),
    tags: sanitizeTags(draft.tags ?? []),
    createdAt: now,
    updatedAt: now,
    completedAt: draft.status === "done" ? now : null,
    order,
    recurrence: draft.recurrence ?? "none",
    nextDueDate: null,
    reminderAt: normalizeReminderDateTime(draft.reminderAt),
    reminderSentAt: null,
  }
}

export function createRecurringTask(task: Task, dueDate: string): Task {
  const now = new Date().toISOString()

  let reminderAt: string | null = null
  if (task.reminderAt && task.dueDate) {
    const oldDue = new Date(`${task.dueDate}T23:59:59`).getTime()
    const oldReminder = new Date(task.reminderAt).getTime()
    const offset = oldDue - oldReminder
    const newDue = new Date(`${dueDate}T23:59:59`).getTime()
    reminderAt = new Date(newDue - Math.max(offset, 0)).toISOString()
  }

  return {
    ...task,
    id: generateTaskId(),
    status: "todo",
    dueDate,
    nextDueDate: null,
    completedAt: null,
    reminderAt,
    reminderSentAt: null,
    createdAt: now,
    updatedAt: now,
  }
}

export function migrateTask(raw: unknown, index: number): Task | null {
  if (!raw || typeof raw !== "object") return null

  const source = raw as Record<string, unknown>

  if ("text" in source || "completed" in source) {
    const legacy = source as LegacyTask
    const title = sanitizeText(legacy.text ?? "", 120)

    if (!title) return null

    const createdAt = legacy.createdAt ? new Date(legacy.createdAt).toISOString() : new Date().toISOString()
    const completed = Boolean(legacy.completed)

    return {
      id: legacy.id ?? generateTaskId(),
      title,
      description: "",
      status: completed ? "done" : "todo",
      priority: "medium",
      dueDate: null,
      tags: [],
      createdAt,
      updatedAt: createdAt,
      completedAt: completed ? createdAt : null,
      order: index,
      recurrence: "none",
      nextDueDate: null,
      reminderAt: null,
      reminderSentAt: null,
    }
  }

  const title = sanitizeText(String(source.title ?? ""), 120)
  if (!title) return null

  const statusCandidate = String(source.status ?? "todo") as TaskStatus
  const status: TaskStatus = ["todo", "in_progress", "done"].includes(statusCandidate)
    ? statusCandidate
    : "todo"

  const priorityCandidate = String(source.priority ?? "medium") as TaskPriority
  const priority: TaskPriority = ["low", "medium", "high"].includes(priorityCandidate)
    ? priorityCandidate
    : "medium"

  const recurrenceCandidate = String(source.recurrence ?? "none") as TaskRecurrence
  const recurrence: TaskRecurrence = ["none", "daily", "weekly", "monthly"].includes(recurrenceCandidate)
    ? recurrenceCandidate
    : "none"

  const createdAt = new Date(String(source.createdAt ?? new Date().toISOString())).toISOString()
  const updatedAt = new Date(String(source.updatedAt ?? createdAt)).toISOString()

  return {
    id: String(source.id ?? generateTaskId()),
    title,
    description: sanitizeText(String(source.description ?? ""), 600),
    status,
    priority,
    dueDate: normalizeDueDate(source.dueDate as string | null | undefined),
    tags: sanitizeTags(Array.isArray(source.tags) ? source.tags.map((tag) => String(tag)) : []),
    createdAt,
    updatedAt,
    completedAt:
      status === "done"
        ? new Date(String(source.completedAt ?? updatedAt)).toISOString()
        : null,
    order: Number.isFinite(source.order) ? Number(source.order) : index,
    recurrence,
    nextDueDate: normalizeDueDate(source.nextDueDate as string | null | undefined),
    reminderAt: normalizeReminderDateTime(source.reminderAt as string | null | undefined),
    reminderSentAt: normalizeReminderDateTime(source.reminderSentAt as string | null | undefined),
  }
}

export function sortTasks(tasks: Task[], sortBy: TaskFiltersState["sortBy"]): Task[] {
  const clone = [...tasks]

  if (sortBy === "manual") {
    return clone.sort((a, b) => a.order - b.order)
  }

  if (sortBy === "dueDate") {
    return clone.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return a.order - b.order
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return a.dueDate.localeCompare(b.dueDate)
    })
  }

  if (sortBy === "priority") {
    return clone.sort((a, b) => {
      const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      if (priorityDiff !== 0) return priorityDiff
      return a.order - b.order
    })
  }

  if (sortBy === "updatedAt") {
    return clone.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }

  return clone.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function filterTasks(tasks: Task[], filters: TaskFiltersState): Task[] {
  const query = filters.query.trim().toLowerCase()

  return tasks.filter((task) => {
    if (filters.status !== "all" && task.status !== filters.status) return false
    if (filters.priority !== "all" && task.priority !== filters.priority) return false
    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) return false

    if (!query) return true

    return (
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.tags.some((tag) => tag.toLowerCase().includes(query))
    )
  })
}

export function groupTasksByStatus(tasks: Task[]) {
  return {
    todo: tasks.filter((task) => task.status === "todo"),
    in_progress: tasks.filter((task) => task.status === "in_progress"),
    done: tasks.filter((task) => task.status === "done"),
  }
}

export function reindexTaskOrder(tasks: Task[]): Task[] {
  return tasks.map((task, index) => ({ ...task, order: index }))
}

export function collectTags(tasks: Task[]) {
  return Array.from(new Set(tasks.flatMap((task) => task.tags))).sort((a, b) => a.localeCompare(b))
}

export function buildInsights(tasks: Task[]): TaskInsights {
  const now = new Date()
  const today = startOfDay(now)
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })

  const completedToday = tasks.filter((task) => {
    if (!task.completedAt) return false
    const completedAt = new Date(task.completedAt)
    return isAfter(completedAt, today) || completedAt.getTime() === today.getTime()
  }).length

  const completedThisWeek = tasks.filter((task) => {
    if (!task.completedAt) return false
    const completedAt = new Date(task.completedAt)
    return isAfter(completedAt, weekStart) || completedAt.getTime() === weekStart.getTime()
  }).length

  const overdue = tasks.filter((task) => {
    if (!task.dueDate || task.status === "done") return false
    return isBefore(endOfDay(parseISO(`${task.dueDate}T00:00:00`)), now)
  }).length

  const trendDays = eachDayOfInterval({
    start: startOfDay(subDays(now, 6)),
    end: startOfDay(now),
  })

  const trend = trendDays.map((day) => {
    const dayStart = startOfDay(day)
    const dayEnd = endOfDay(day)

    const completed = tasks.filter((task) => {
      if (!task.completedAt) return false
      const completedAt = new Date(task.completedAt)
      return (isAfter(completedAt, dayStart) || completedAt.getTime() === dayStart.getTime()) &&
        isBefore(completedAt, dayEnd)
    }).length

    return {
      label: format(day, "EEE"),
      completed,
    }
  })

  return {
    completedToday,
    completedThisWeek,
    overdue,
    trend,
  }
}