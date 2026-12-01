const NEW_WINDOW_MS = 48 * 60 * 60 * 1000
const CLOSING_WINDOW_MS = 3 * 24 * 60 * 60 * 1000

export function isNew(postDate: string, now = Date.now()): boolean {
  const t = new Date(postDate).getTime()
  if (Number.isNaN(t)) return false
  return now - t <= NEW_WINDOW_MS && now >= t - 24 * 60 * 60 * 1000
}

export function isClosingSoon(lastDate?: string, now = Date.now()): boolean {
  if (!lastDate) return false
  const t = new Date(lastDate).getTime()
  if (Number.isNaN(t)) return false
  return t >= now && t - now <= CLOSING_WINDOW_MS
}

export function daysLeft(lastDate?: string, now = Date.now()): number | null {
  if (!lastDate) return null
  const t = new Date(lastDate).getTime()
  if (Number.isNaN(t)) return null
  return Math.ceil((t - now) / (24 * 60 * 60 * 1000))
}

export function formatDate(value?: string): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export function formatDateTime(value?: string): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function timeAgo(value: string, now = Date.now()): string {
  const d = new Date(value).getTime()
  if (Number.isNaN(d)) return ""
  const mins = Math.floor((now - d) / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

export function relativeTime(value: string): string {
  const d = new Date(value).getTime()
  if (Number.isNaN(d)) return ""
  const diff = Date.now() - d
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`
  return `${Math.floor(months / 12)}y ago`
}
