import type { Task } from "@/features/tasks/types"

function hasNotificationsApi() {
  return typeof window !== "undefined" && "Notification" in window
}

export const notificationService = {
  isSupported() {
    return hasNotificationsApi()
  },

  permission(): NotificationPermission {
    if (!hasNotificationsApi()) return "denied"
    return Notification.permission
  },

  async requestPermission() {
    if (!hasNotificationsApi()) return "denied"
    return Notification.requestPermission()
  },

  notifyTaskReminder(task: Task) {
    if (!hasNotificationsApi()) return false
    if (Notification.permission !== "granted") return false

    const title = `Reminder: ${task.title}`
    const body = task.description
      ? task.description.slice(0, 120)
      : "You scheduled a reminder for this task."

    new Notification(title, {
      body,
      tag: `task-reminder-${task.id}`,
      silent: false,
    })

    return true
  },
}