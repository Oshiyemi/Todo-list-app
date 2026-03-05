export interface StorageAdapter {
  read<T>(key: string, fallback: T): T
  write<T>(key: string, value: T): void
  remove(key: string): void
}

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private readonly namespace: string) {}

  private buildKey(key: string) {
    return `${this.namespace}.${key}`
  }

  read<T>(key: string, fallback: T): T {
    if (!canUseStorage()) return fallback

    try {
      const raw = window.localStorage.getItem(this.buildKey(key))
      if (!raw) return fallback
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }

  write<T>(key: string, value: T) {
    if (!canUseStorage()) return

    try {
      window.localStorage.setItem(this.buildKey(key), JSON.stringify(value))
    } catch {
      // Ignore quota errors and keep app usable.
    }
  }

  remove(key: string) {
    if (!canUseStorage()) return

    try {
      window.localStorage.removeItem(this.buildKey(key))
    } catch {
      // Ignore storage errors.
    }
  }
}

export function createLocalStorageAdapter(namespace: string) {
  return new LocalStorageAdapter(namespace)
}