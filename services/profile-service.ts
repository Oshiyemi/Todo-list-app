import { PROFILE_STORAGE_KEY } from "@/features/tasks/constants"
import type { GuestProfile } from "@/features/tasks/types"
import { runClientOperation } from "@/services/api-client"
import {
  buildGuestScopedStorageKey,
  getOrCreateGuestId,
} from "@/services/guest-session"
import { createLocalStorageAdapter } from "@/services/storage/local-storage"
import { profileSchema } from "@/utils/validation"

const storage = createLocalStorageAdapter("taskflow")

function buildDefaultProfile(guestId = getOrCreateGuestId()): GuestProfile {
  const now = new Date().toISOString()

  return {
    id: guestId,
    displayName: "Guest",
    notificationsEnabled: false,
    createdAt: now,
    updatedAt: now,
  }
}

function normalizeProfile(input: unknown, guestId = getOrCreateGuestId()): GuestProfile {
  if (!input || typeof input !== "object") {
    return buildDefaultProfile(guestId)
  }

  const source = input as Record<string, unknown>
  const parsed = profileSchema.safeParse({
    displayName: String(source.displayName ?? "Guest"),
    notificationsEnabled: Boolean(source.notificationsEnabled),
  })

  const now = new Date().toISOString()

  if (!parsed.success) {
    return buildDefaultProfile(guestId)
  }

  return {
    id: guestId,
    displayName: parsed.data.displayName,
    notificationsEnabled: parsed.data.notificationsEnabled ?? false,
    createdAt: String(source.createdAt ?? now),
    updatedAt: String(source.updatedAt ?? now),
  }
}

export const profileService = {
  async loadProfile() {
    return runClientOperation("load profile", () => {
      const guestId = getOrCreateGuestId()
      const guestScopedKey = buildGuestScopedStorageKey(PROFILE_STORAGE_KEY, guestId)

      const scopedProfile = storage.read<unknown>(guestScopedKey, null)
      if (scopedProfile) {
        return normalizeProfile(scopedProfile, guestId)
      }

      const unscopedProfile = storage.read<unknown>(PROFILE_STORAGE_KEY, null)
      if (unscopedProfile) {
        const migrated = normalizeProfile(unscopedProfile, guestId)
        storage.write(guestScopedKey, migrated)
        storage.remove(PROFILE_STORAGE_KEY)
        return migrated
      }

      return buildDefaultProfile(guestId)
    })
  },

  async saveProfile(profile: GuestProfile) {
    return runClientOperation("save profile", () => {
      const guestId = getOrCreateGuestId()
      const guestScopedKey = buildGuestScopedStorageKey(PROFILE_STORAGE_KEY, guestId)
      storage.write(guestScopedKey, normalizeProfile(profile, guestId))
    })
  },

  buildDefaultProfile,
}
