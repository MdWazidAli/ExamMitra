const KEY = "examitra:saved-jobs"
export const SAVED_EVENT = "examitra:saved-changed"

export function getSavedIds(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : []
  } catch {
    return []
  }
}

function write(ids: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids))
    window.dispatchEvent(new Event(SAVED_EVENT))
  } catch {
    // storage may be unavailable
  }
}

export function toggleSavedId(id: string): string[] {
  const current = getSavedIds()
  const next = current.includes(id)
    ? current.filter((x) => x !== id)
    : [id, ...current]
  write(next)
  return next
}

export function removeSavedId(id: string): string[] {
  const next = getSavedIds().filter((x) => x !== id)
  write(next)
  return next
}

export function isSavedId(id: string): boolean {
  return getSavedIds().includes(id)
}
