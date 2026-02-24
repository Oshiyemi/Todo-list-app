"use client"

import { useState, useEffect, useCallback } from "react"

export type Task = {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export type FilterType = "all" | "active" | "completed"

const STORAGE_KEY = "taskflow-tasks"

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadTasks(): Task[] {
  if (typeof window === "undefined") return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Silently fail if localStorage is full
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<FilterType>("all")
  const [isLoaded, setIsLoaded] = useState(false)

  // Load tasks from localStorage on mount
  useEffect(() => {
    setTasks(loadTasks())
    setIsLoaded(true)
  }, [])

  // Persist tasks to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      saveTasks(tasks)
    }
  }, [tasks, isLoaded])

  const addTask = useCallback((text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const newTask: Task = {
      id: generateId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    }
    setTasks((prev) => [newTask, ...prev])
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }, [])

  const editTask = useCallback((id: string, newText: string) => {
    const trimmed = newText.trim()
    if (!trimmed) return
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, text: trimmed } : task
      )
    )
  }, [])

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.completed))
  }, [])

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active") return !task.completed
    if (filter === "completed") return task.completed
    return true
  })

  const totalCount = tasks.length
  const activeCount = tasks.filter((t) => !t.completed).length
  const completedCount = tasks.filter((t) => t.completed).length

  return {
    tasks: filteredTasks,
    allTasks: tasks,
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
  }
}
