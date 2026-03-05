import { act, renderHook, waitFor } from "@testing-library/react"

import { TASKS_STORAGE_KEY } from "@/features/tasks/constants"
import { useTasks } from "@/features/tasks/hooks/useTasks"
import {
  GUEST_ID_STORAGE_KEY,
  buildGuestScopedStorageKey,
  getOrCreateGuestId,
} from "@/services/guest-session"

const TASKS_NAMESPACE = "taskflow"
const LEGACY_UNSCOPED_STORAGE_KEY = `${TASKS_NAMESPACE}.${TASKS_STORAGE_KEY}`
const LEGACY_KEY = "taskflow-tasks"
const storage = window.localStorage

function getGuestScopedStorageKey(guestId = getOrCreateGuestId()) {
  return `${TASKS_NAMESPACE}.${buildGuestScopedStorageKey(TASKS_STORAGE_KEY, guestId)}`
}

async function waitForLoaded(result: { current: ReturnType<typeof useTasks> }) {
  await waitFor(() => {
    expect(result.current.isLoaded).toBe(true)
  })
}

describe("useTasks", () => {
  beforeEach(() => {
    storage.clear()
  })

  it("adds a task and persists it to localStorage", async () => {
    const guestId = getOrCreateGuestId()
    const scopedStorageKey = getGuestScopedStorageKey(guestId)

    const { result } = renderHook(() => useTasks())
    await waitForLoaded(result)

    act(() => {
      result.current.addTask({ title: "Write release notes" })
    })

    expect(result.current.totalCount).toBe(1)
    expect(result.current.visibleTasks[0]?.title).toBe("Write release notes")

    await waitFor(() => {
      expect(storage.getItem(GUEST_ID_STORAGE_KEY)).toBe(guestId)
      const raw = storage.getItem(scopedStorageKey)
      expect(raw).toBeTruthy()
      expect(raw).toContain("Write release notes")
    })
  })

  it("marks a task as done", async () => {
    const { result } = renderHook(() => useTasks())
    await waitForLoaded(result)

    act(() => {
      result.current.addTask({ title: "Finish docs" })
    })

    const taskId = result.current.visibleTasks[0]?.id
    expect(taskId).toBeTruthy()

    act(() => {
      result.current.toggleTaskStatus(taskId as string)
    })

    expect(result.current.completedCount).toBe(1)
    expect(result.current.activeCount).toBe(0)
    expect(result.current.tasks.find((task) => task.id === taskId)?.status).toBe("done")
  })

  it("filters tasks by status and search query", async () => {
    const { result } = renderHook(() => useTasks())
    await waitForLoaded(result)

    act(() => {
      result.current.addTask({ title: "Prepare roadmap", tags: ["work"] })
      result.current.addTask({ title: "Buy groceries", tags: ["personal"] })
    })

    const groceryTaskId = result.current.tasks.find((task) => task.title === "Buy groceries")?.id
    expect(groceryTaskId).toBeTruthy()

    act(() => {
      result.current.toggleTaskStatus(groceryTaskId as string)
      result.current.setStatusFilter("done")
    })

    expect(result.current.visibleTasks).toHaveLength(1)
    expect(result.current.visibleTasks[0]?.title).toBe("Buy groceries")

    act(() => {
      result.current.setStatusFilter("all")
      result.current.setQuery("road")
    })

    expect(result.current.visibleTasks).toHaveLength(1)
    expect(result.current.visibleTasks[0]?.title).toBe("Prepare roadmap")
  })

  it("loads legacy tasks and migrates them", async () => {
    const scopedStorageKey = getGuestScopedStorageKey()

    storage.setItem(
      LEGACY_KEY,
      JSON.stringify([
        {
          id: "legacy-1",
          text: "Legacy task",
          completed: false,
          createdAt: Date.now(),
        },
      ]),
    )

    const { result } = renderHook(() => useTasks())
    await waitForLoaded(result)

    expect(result.current.totalCount).toBe(1)
    expect(result.current.tasks[0]?.title).toBe("Legacy task")

    await waitFor(() => {
      expect(storage.getItem(scopedStorageKey)).toContain("Legacy task")
      expect(storage.getItem(LEGACY_KEY)).toBeNull()
    })
  })

  it("migrates old unscoped tasks into guest-scoped storage", async () => {
    storage.setItem(
      LEGACY_UNSCOPED_STORAGE_KEY,
      JSON.stringify([
        {
          id: "shared-1",
          title: "Shared key task",
          status: "todo",
          priority: "medium",
          order: 0,
          tags: [],
        },
      ]),
    )

    const scopedStorageKey = getGuestScopedStorageKey()
    const { result } = renderHook(() => useTasks())
    await waitForLoaded(result)

    expect(result.current.totalCount).toBe(1)
    expect(result.current.tasks[0]?.title).toBe("Shared key task")

    await waitFor(() => {
      expect(storage.getItem(scopedStorageKey)).toContain("Shared key task")
      expect(storage.getItem(LEGACY_UNSCOPED_STORAGE_KEY)).toBeNull()
    })
  })
})
