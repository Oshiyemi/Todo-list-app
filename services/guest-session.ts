const GUEST_ID_STORAGE_KEY = "taskflow.guest-id"
const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

function formatUuidFromBytes(bytes: Uint8Array) {
  const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, "0"))
  return [
    hex.slice(0, 4).join(""),
    hex.slice(4, 6).join(""),
    hex.slice(6, 8).join(""),
    hex.slice(8, 10).join(""),
    hex.slice(10, 16).join(""),
  ].join("-")
}

function generateSecureGuestId() {
  if (typeof globalThis.crypto === "undefined") {
    throw new Error("Secure guest identity generation is not supported in this browser.")
  }

  if (typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID()
  }

  if (typeof globalThis.crypto.getRandomValues !== "function") {
    throw new Error("Secure guest identity generation is not supported in this browser.")
  }

  const bytes = new Uint8Array(16)
  globalThis.crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  return formatUuidFromBytes(bytes)
}

function readStoredGuestId() {
  if (!canUseStorage()) return null

  try {
    const value = window.localStorage.getItem(GUEST_ID_STORAGE_KEY)
    if (!value || !isValidGuestId(value)) {
      return null
    }

    return value
  } catch {
    return null
  }
}

function persistGuestId(guestId: string) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(GUEST_ID_STORAGE_KEY, guestId)
  } catch {
    // Ignore storage quota/permission issues. The app remains usable without persistence.
  }
}

export function isValidGuestId(value: unknown): value is string {
  return typeof value === "string" && UUID_V4_PATTERN.test(value)
}

export function getOrCreateGuestId() {
  const existing = readStoredGuestId()
  if (existing) return existing

  const guestId = generateSecureGuestId()
  persistGuestId(guestId)
  return guestId
}

export function buildGuestScopedStorageKey(baseKey: string, guestId = getOrCreateGuestId()) {
  return `${baseKey}:${guestId}`
}

export { GUEST_ID_STORAGE_KEY }
