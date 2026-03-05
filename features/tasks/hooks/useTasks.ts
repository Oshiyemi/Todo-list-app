"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { DEFAULT_FILTERS } from "@/features/tasks/constants"
import type {
  GuestProfile,
  Task,
  TaskDraft,
  TaskFiltersState,
  TaskPriority,
  TaskStatus,
  TaskViewMode,
} from "@/features/tasks/types"
import {
  buildInsights,
  collectTags,
  createRecurringTask,
  createTaskFromDraft,
  filterTasks,
  getNextDueDate,
  groupTasksByStatus,
  reindexTaskOrder,
  sortTasks,
} from "@/features/tasks/utils/task-utils"
import { notificationService } from "@/services/notification-service"
import { profileService } from "@/services/profile-service"
import { taskService } from "@/services/task-service"
import { toErrorMessage } from "@/services/api-client"
import { normalizeTaskDraft, profileSchema, sanitizeText } from "@/utils/validation"

function completeTask(task: Task, timestamp: string) {
  const nextDueDate = getNextDueDate(task.dueDate, task.recurrence)

  const updated: Task = {
    ...task,
    status: "done",
    completedAt: timestamp,
    updatedAt: timestamp,
    nextDueDate,
  }

  if (!nextDueDate) {
    return { updated, recurring: null as Task | null }
  }

  return {
    updated,
    recurring: createRecurringTask(task, nextDueDate),
  }
}

function reopenTask(task: Task, timestamp: string, nextStatus: TaskStatus = "todo") {
  return {
    ...task,
    status: nextStatus,
    completedAt: null,
    updatedAt: timestamp,
    nextDueDate: null,
    reminderSentAt: task.reminderAt ? null : task.reminderSentAt,
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filters, setFilters] = useState<TaskFiltersState>(DEFAULT_FILTERS)
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([])
  const [profile, setProfile] = useState<GuestProfile>(profileService.buildDefaultProfile())
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tasksRef = useRef<Task[]>(tasks)
  const profileRef = useRef<GuestProfile>(profile)

  useEffect(() => {
    tasksRef.current = tasks
  }, [tasks])

  useEffect(() => {
    profileRef.current = profile
  }, [profile])

  useEffect(() => {
    let isActive = true

    void (async () => {
      try {
        const [savedTasks, savedProfile] = await Promise.all([
          taskService.loadTasks(),
          profileService.loadProfile(),
        ])

        if (!isActive) return
        setTasks(savedTasks)
        setProfile(savedProfile)
      } catch (loadError) {
        if (!isActive) return
        setError(toErrorMessage(loadError, "Could not load your saved data."))
      } finally {
        if (isActive) {
          setIsLoaded(true)
        }
      }
    })()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!isLoaded) return

    void taskService.saveTasks(tasks).catch((saveError) => {
      setError(toErrorMessage(saveError, "Could not save tasks locally."))
    })
  }, [tasks, isLoaded])

  useEffect(() => {
    if (!isLoaded) return

    void profileService.saveProfile(profile).catch((saveError) => {
      setError(toErrorMessage(saveError, "Could not save your profile."))
    })
  }, [profile, isLoaded])

  useEffect(() => {
    if (!isLoaded) return

    const intervalId = window.setInterval(() => {
      const currentProfile = profileRef.current
      if (!currentProfile.notificationsEnabled) return
      if (notificationService.permission() !== "granted") return

      const now = new Date()
      const dueTasks = tasksRef.current.filter((task) => {
        if (!task.reminderAt || task.reminderSentAt || task.status === "done") {
          return false
        }

        const reminderDate = new Date(task.reminderAt)
        return !Number.isNaN(reminderDate.getTime()) && reminderDate.getTime() <= now.getTime()
      })

      if (dueTasks.length === 0) return

      dueTasks.forEach((task) => {
        notificationService.notifyTaskReminder(task)
      })

      const reminderSentAt = new Date().toISOString()
      const dueTaskIds = new Set(dueTasks.map((task) => task.id))

      setTasks((previous) =>
        previous.map((task) =>
          dueTaskIds.has(task.id)
            ? { ...task, reminderSentAt, updatedAt: reminderSentAt }
            : task,
        ),
      )
    }, 30_000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [isLoaded])

  useEffect(() => {
    setSelectedTaskIds((previous) => {
      const currentIds = new Set(tasks.map((task) => task.id))
      return previous.filter((id) => currentIds.has(id))
    })
  }, [tasks])

  const sortedTasks = useMemo(() => sortTasks(tasks, filters.sortBy), [tasks, filters.sortBy])

  const filteredTasks = useMemo(
    () => filterTasks(sortedTasks, filters),
    [sortedTasks, filters],
  )

  const groupedTasks = useMemo(() => groupTasksByStatus(filteredTasks), [filteredTasks])
  const insights = useMemo(() => buildInsights(tasks), [tasks])
  const tags = useMemo(() => collectTags(tasks), [tasks])

  const totalCount = tasks.length
  const completedCount = tasks.filter((task) => task.status === "done").length
  const activeCount = totalCount - completedCount

  const selectedTaskSet = useMemo(() => new Set(selectedTaskIds), [selectedTaskIds])
  const selectedCount = selectedTaskIds.length

  const allVisibleSelected =
    filteredTasks.length > 0 && filteredTasks.every((task) => selectedTaskSet.has(task.id))

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const addTask = useCallback(
    (draft: TaskDraft) => {
      const normalized = normalizeTaskDraft(draft)
      if (!normalized.ok) {
        setError(normalized.message)
        return null
      }

      const lowestOrder = tasks.length > 0 ? Math.min(...tasks.map((task) => task.order)) : 0
      const newTask = createTaskFromDraft(normalized.data, lowestOrder - 1)

      setTasks((previous) => reindexTaskOrder([newTask, ...sortTasks(previous, "manual")]))
      return newTask
    },
    [tasks],
  )

  const updateTask = useCallback(
    (taskId: string, updates: Partial<TaskDraft>) => {
      let wasUpdated = false
      const now = new Date().toISOString()

      setTasks((previous) =>
        previous.map((task) => {
          if (task.id !== taskId) return task
          wasUpdated = true

          const title =
            updates.title !== undefined ? sanitizeText(updates.title, 120) : task.title

          if (!title) {
            setError("Task title cannot be empty.")
            return task
          }

          const mergedDraft: TaskDraft = {
            title,
            description:
              updates.description !== undefined
                ? sanitizeText(updates.description, 600)
                : task.description,
            status: updates.status ?? task.status,
            priority: updates.priority ?? task.priority,
            dueDate:
              updates.dueDate === undefined
                ? task.dueDate
                : updates.dueDate
                  ? updates.dueDate.slice(0, 10)
                  : null,
            tags: updates.tags ?? task.tags,
            recurrence: updates.recurrence ?? task.recurrence,
            reminderAt:
              updates.reminderAt === undefined ? task.reminderAt : updates.reminderAt,
          }

          const normalized = normalizeTaskDraft(mergedDraft)
          if (!normalized.ok) {
            setError(normalized.message)
            return task
          }

          const nextStatus = normalized.data.status ?? "todo"

          return {
            ...task,
            ...normalized.data,
            status: nextStatus,
            completedAt: nextStatus === "done" ? task.completedAt ?? now : null,
            updatedAt: now,
            reminderSentAt:
              updates.reminderAt === undefined
                ? task.reminderSentAt
                : null,
          }
        }),
      )

      return wasUpdated
    },
    [],
  )

  const setTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    let didChange = false

    setTasks((previous) => {
      const ordered = sortTasks(previous, "manual")
      const next: Task[] = []
      const recurringTasks: Task[] = []

      ordered.forEach((task) => {
        if (task.id !== taskId) {
          next.push(task)
          return
        }

        didChange = true
        const now = new Date().toISOString()

        if (status === "done") {
          const completion = completeTask(task, now)
          next.push(completion.updated)

          if (completion.recurring) {
            recurringTasks.push(completion.recurring)
          }

          return
        }

        next.push(reopenTask(task, now, status))
      })

      return reindexTaskOrder([...recurringTasks, ...next])
    })

    return didChange
  }, [])

  const toggleTaskStatus = useCallback(
    (taskId: string) => {
      const task = tasks.find((entry) => entry.id === taskId)
      if (!task) return false

      return setTaskStatus(taskId, task.status === "done" ? "todo" : "done")
    },
    [tasks, setTaskStatus],
  )

  const deleteTask = useCallback(
    (taskId: string) => {
      const deleted = tasks.find((task) => task.id === taskId) ?? null
      if (!deleted) return null

      setTasks((previous) => previous.filter((task) => task.id !== taskId))
      setSelectedTaskIds((previous) => previous.filter((id) => id !== taskId))
      return deleted
    },
    [tasks],
  )

  const restoreTask = useCallback((task: Task) => {
    setTasks((previous) => {
      const withoutDuplicate = previous.filter((entry) => entry.id !== task.id)
      return reindexTaskOrder([{ ...task, updatedAt: new Date().toISOString() }, ...withoutDuplicate])
    })
  }, [])

  const clearCompleted = useCallback(() => {
    const completedTasks = tasks.filter((task) => task.status === "done")
    if (completedTasks.length === 0) return []

    const completedIds = new Set(completedTasks.map((task) => task.id))
    setTasks((previous) => previous.filter((task) => !completedIds.has(task.id)))
    setSelectedTaskIds((previous) => previous.filter((id) => !completedIds.has(id)))

    return completedTasks
  }, [tasks])

  const moveTask = useCallback(
    (activeId: string, overId: string | null, toStatus?: TaskStatus) => {
      setTasks((previous) => {
        const ordered = sortTasks(previous, "manual")
        const fromIndex = ordered.findIndex((task) => task.id === activeId)

        if (fromIndex < 0) return previous

        const now = new Date().toISOString()
        const activeTask = ordered[fromIndex]

        let taskToMove = activeTask
        if (toStatus && activeTask.status !== toStatus) {
          taskToMove =
            toStatus === "done"
              ? completeTask(activeTask, now).updated
              : reopenTask(activeTask, now, toStatus)
        }

        ordered.splice(fromIndex, 1)

        let toIndex = ordered.length
        if (overId) {
          const maybeIndex = ordered.findIndex((task) => task.id === overId)
          if (maybeIndex >= 0) {
            toIndex = maybeIndex
          }
        } else if (toStatus) {
          toIndex = ordered.reduce(
            (index, task, currentIndex) =>
              task.status === toStatus ? currentIndex + 1 : index,
            0,
          )
        }

        ordered.splice(toIndex, 0, { ...taskToMove, updatedAt: now })
        return reindexTaskOrder(ordered)
      })
    },
    [],
  )

  const toggleTaskSelection = useCallback((taskId: string, selected: boolean) => {
    setSelectedTaskIds((previous) => {
      if (selected) {
        if (previous.includes(taskId)) return previous
        return [...previous, taskId]
      }

      return previous.filter((id) => id !== taskId)
    })
  }, [])

  const selectAllVisible = useCallback(
    (selected: boolean) => {
      if (!selected) {
        const visibleIds = new Set(filteredTasks.map((task) => task.id))
        setSelectedTaskIds((previous) => previous.filter((id) => !visibleIds.has(id)))
        return
      }

      setSelectedTaskIds((previous) => {
        const merged = new Set(previous)
        filteredTasks.forEach((task) => merged.add(task.id))
        return Array.from(merged)
      })
    },
    [filteredTasks],
  )

  const clearSelection = useCallback(() => {
    setSelectedTaskIds([])
  }, [])

  const bulkCompleteSelected = useCallback(() => {
    if (selectedTaskIds.length === 0) return 0

    const selectedSet = new Set(selectedTaskIds)

    setTasks((previous) => {
      const ordered = sortTasks(previous, "manual")
      const next: Task[] = []
      const recurringTasks: Task[] = []

      ordered.forEach((task) => {
        if (!selectedSet.has(task.id)) {
          next.push(task)
          return
        }

        const now = new Date().toISOString()
        const completion = completeTask(task, now)
        next.push(completion.updated)

        if (completion.recurring) {
          recurringTasks.push(completion.recurring)
        }
      })

      return reindexTaskOrder([...recurringTasks, ...next])
    })

    return selectedTaskIds.length
  }, [selectedTaskIds])

  const bulkDeleteSelected = useCallback(() => {
    if (selectedTaskIds.length === 0) return []

    const selectedSet = new Set(selectedTaskIds)
    const deletedTasks = tasks.filter((task) => selectedSet.has(task.id))

    setTasks((previous) => previous.filter((task) => !selectedSet.has(task.id)))
    setSelectedTaskIds([])

    return deletedTasks
  }, [selectedTaskIds, tasks])

  const bulkSetPriority = useCallback(
    (priority: TaskPriority) => {
      if (selectedTaskIds.length === 0) return 0

      const selectedSet = new Set(selectedTaskIds)
      const now = new Date().toISOString()

      setTasks((previous) =>
        previous.map((task) =>
          selectedSet.has(task.id) ? { ...task, priority, updatedAt: now } : task,
        ),
      )

      return selectedTaskIds.length
    },
    [selectedTaskIds],
  )

  const setQuery = useCallback((query: string) => {
    setFilters((previous) => ({ ...previous, query }))
  }, [])

  const setStatusFilter = useCallback((status: TaskFiltersState["status"]) => {
    setFilters((previous) => ({ ...previous, status }))
  }, [])

  const setPriorityFilter = useCallback((priority: TaskFiltersState["priority"]) => {
    setFilters((previous) => ({ ...previous, priority }))
  }, [])

  const setTagFilter = useCallback((tag: string | "all") => {
    setFilters((previous) => ({ ...previous, tag }))
  }, [])

  const setSortBy = useCallback((sortBy: TaskFiltersState["sortBy"]) => {
    setFilters((previous) => ({ ...previous, sortBy }))
  }, [])

  const setView = useCallback((view: TaskViewMode) => {
    setFilters((previous) => ({ ...previous, view }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters((previous) => ({
      ...DEFAULT_FILTERS,
      view: previous.view,
    }))
  }, [])

  const updateProfileName = useCallback(
    (displayName: string) => {
      const parsed = profileSchema.safeParse({
        displayName,
        notificationsEnabled: profile.notificationsEnabled,
      })

      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Display name is invalid.")
        return false
      }

      setProfile((previous) => ({
        ...previous,
        displayName: parsed.data.displayName,
        updatedAt: new Date().toISOString(),
      }))

      return true
    },
    [profile.notificationsEnabled],
  )

  const setNotificationsEnabled = useCallback(async (enabled: boolean) => {
    if (enabled) {
      if (!notificationService.isSupported()) {
        setError("This browser does not support notifications.")
        return false
      }

      const permission = await notificationService.requestPermission()
      if (permission !== "granted") {
        setError("Notification permission was not granted.")
        return false
      }
    }

    setProfile((previous) => ({
      ...previous,
      notificationsEnabled: enabled,
      updatedAt: new Date().toISOString(),
    }))

    return enabled
  }, [])

  return {
    tasks,
    visibleTasks: filteredTasks,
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

    selectedTaskIds,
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
  }
}