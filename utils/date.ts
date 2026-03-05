import {
  endOfDay,
  format,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
} from "date-fns"

export function formatDueDate(value: string | null) {
  if (!value) return "No due date"
  const date = parseISO(`${value}T00:00:00`)
  return format(date, "MMM d, yyyy")
}

export function formatDateTime(value: string | null) {
  if (!value) return "None"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "None"
  return format(date, "MMM d, yyyy p")
}

export function isTaskOverdue(dueDate: string | null, completed = false) {
  if (!dueDate || completed) return false
  const due = endOfDay(parseISO(`${dueDate}T00:00:00`))
  return isBefore(due, new Date())
}

export function isDueToday(dueDate: string | null) {
  if (!dueDate) return false
  const due = parseISO(`${dueDate}T00:00:00`)
  return isSameDay(due, new Date())
}

export function toDateInputValue(value: string | null) {
  if (!value) return ""
  return value
}

export function toDateTimeInputValue(value: string | null) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export function fromDateTimeInputValue(value: string | null | undefined) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

export function startOfTodayISO() {
  return startOfDay(new Date()).toISOString()
}