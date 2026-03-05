import { z } from "zod"
import {
  TASK_PRIORITIES,
  TASK_RECURRENCES,
  TASK_STATUSES,
  type TaskDraft,
} from "@/features/tasks/types"

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value: string) {
  if (!DATE_RE.test(value)) return false
  const parsed = new Date(`${value}T00:00:00`)
  return !Number.isNaN(parsed.getTime())
}

function isValidDateTime(value: string) {
  const parsed = new Date(value)
  return !Number.isNaN(parsed.getTime())
}

export function sanitizeText(value: string, maxLength = 240): string {
  const withoutControlCharacters = value
    .split("")
    .filter((character) => {
      const code = character.charCodeAt(0)
      return !(
        code <= 8 ||
        code === 11 ||
        code === 12 ||
        (code >= 14 && code <= 31) ||
        code === 127
      )
    })
    .join("")

  return withoutControlCharacters
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength)
}

export function sanitizeTags(values: string[]): string[] {
  return Array.from(
    new Set(
      values
        .map((tag) =>
          sanitizeText(tag, 24)
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^a-z0-9-_]/g, ""),
        )
        .filter(Boolean),
    ),
  ).slice(0, 6)
}

export function parseTagsInput(value: string): string[] {
  if (!value.trim()) return []
  return sanitizeTags(value.split(","))
}

const optionalDateSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || isValidDate(value), {
    message: "Use a valid due date.",
  })

const optionalDateTimeSchema = z
  .string()
  .optional()
  .nullable()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || isValidDateTime(value), {
    message: "Use a valid reminder date/time.",
  })

const taskDraftBaseSchema = z.object({
  title: z
    .string()
    .transform((value) => sanitizeText(value, 120))
    .refine((value) => value.length > 0, "Title is required."),
  description: z
    .string()
    .optional()
    .transform((value) => sanitizeText(value ?? "", 600)),
  status: z.enum(TASK_STATUSES).optional().default("todo"),
  priority: z.enum(TASK_PRIORITIES).optional().default("medium"),
  dueDate: optionalDateSchema,
  tags: z.array(z.string()).optional().default([]),
  recurrence: z.enum(TASK_RECURRENCES).optional().default("none"),
  reminderAt: optionalDateTimeSchema,
})

export const taskDraftSchema = taskDraftBaseSchema.superRefine((data, ctx) => {
  if (data.reminderAt && data.dueDate) {
    const reminderTime = new Date(data.reminderAt).getTime()
    const dueEnd = new Date(`${data.dueDate}T23:59:59`).getTime()

    if (reminderTime > dueEnd) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reminderAt"],
        message: "Reminder should be before the due date ends.",
      })
    }
  }
})

export function normalizeTaskDraft(input: TaskDraft) {
  const parsed = taskDraftSchema.safeParse({
    ...input,
    description: input.description ?? "",
    tags: sanitizeTags(input.tags ?? []),
  })

  if (!parsed.success) {
    return {
      ok: false as const,
      errors: parsed.error.flatten(),
      message: parsed.error.issues[0]?.message ?? "Invalid task input.",
    }
  }

  return {
    ok: true as const,
    data: {
      ...parsed.data,
      tags: sanitizeTags(parsed.data.tags),
    },
  }
}

export const profileSchema = z.object({
  displayName: z
    .string()
    .transform((value) => sanitizeText(value, 40))
    .refine((value) => value.length > 1, "Display name should be at least 2 characters."),
  notificationsEnabled: z.boolean().optional(),
})
