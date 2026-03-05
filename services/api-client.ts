import { getOrCreateGuestId } from "@/services/guest-session"

export class AppError extends Error {
  public readonly code: string

  constructor(message: string, code = "CLIENT_ERROR", options?: ErrorOptions) {
    super(message, options)
    this.name = "AppError"
    this.code = code
  }
}

export async function runClientOperation<T>(
  operation: string,
  action: () => T | Promise<T>,
): Promise<T> {
  try {
    return await action()
  } catch (error) {
    const message = `Failed to ${operation}.`

    if (error instanceof AppError) {
      throw error
    }

    throw new AppError(message, "OPERATION_FAILED", {
      cause: error instanceof Error ? error : undefined,
    })
  }
}

export function toErrorMessage(error: unknown, fallback = "Something went wrong.") {
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

export function buildGuestRequestHeaders(initialHeaders?: HeadersInit) {
  const headers = new Headers(initialHeaders)

  if (typeof window === "undefined") {
    return headers
  }

  try {
    headers.set("X-Guest-Id", getOrCreateGuestId())
  } catch {
    // Leave header unset if secure guest id generation is unavailable.
  }

  return headers
}
