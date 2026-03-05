import {
  LEGACY_TASKS_STORAGE_KEY,
  TASKS_STORAGE_KEY,
} from "@/features/tasks/constants"
import {
  migrateTask,
  reindexTaskOrder,
  sortTasks,
} from "@/features/tasks/utils/task-utils"
import type { Task } from "@/features/tasks/types"
import { runClientOperation } from "@/services/api-client"
import { buildGuestScopedStorageKey } from "@/services/guest-session"
import { createLocalStorageAdapter } from "@/services/storage/local-storage"

const storage = createLocalStorageAdapter("taskflow")

function readTaskArray(key: string): unknown[] | null {
  const value = storage.read<unknown>(key, null)
  return Array.isArray(value) ? value : null
}

function parseLegacyTasks(): unknown[] {
  if (typeof window === "undefined") return []

  try {
    const raw = window.localStorage.getItem(LEGACY_TASKS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function normalizeTasks(input: unknown[]): Task[] {
  const mapped = input
    .map((entry, index) => migrateTask(entry, index))
    .filter((entry): entry is Task => Boolean(entry))

  const reindexed = reindexTaskOrder(sortTasks(mapped, "manual"))
  return reindexed
}

export const taskService = {
  async loadTasks() {
    return runClientOperation("load tasks", () => {
      const guestScopedKey = buildGuestScopedStorageKey(TASKS_STORAGE_KEY)

      const scopedTasks = readTaskArray(guestScopedKey)
      if (scopedTasks) {
        return normalizeTasks(scopedTasks)
      }

      const unscopedTasks = readTaskArray(TASKS_STORAGE_KEY)
      if (unscopedTasks) {
        const migrated = normalizeTasks(unscopedTasks)
        storage.write(guestScopedKey, migrated)
        storage.remove(TASKS_STORAGE_KEY)
        return migrated
      }

      const legacy = parseLegacyTasks()
      if (legacy.length === 0) {
        return []
      }

      const migrated = normalizeTasks(legacy)
      storage.write(guestScopedKey, migrated)

      try {
        window.localStorage.removeItem(LEGACY_TASKS_STORAGE_KEY)
      } catch {
        // Ignore cleanup failures.
      }

      return migrated
    })
  },

  async saveTasks(tasks: Task[]) {
    return runClientOperation("save tasks", () => {
      const guestScopedKey = buildGuestScopedStorageKey(TASKS_STORAGE_KEY)
      storage.write(guestScopedKey, tasks)
    })
  },
}
