import { CATEGORY_MAP } from "./categories"
import type { SearchItem } from "./types"

function haystack(item: SearchItem): string {
  return [
    item.title,
    item.organization,
    item.state,
    item.qualifications.join(" "),
    CATEGORY_MAP[item.category]?.label ?? "",
  ]
    .join(" ")
    .toLowerCase()
}

export function matchesQuery(item: SearchItem, query: string): boolean {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return true
  const hay = haystack(item)
  return tokens.every((token) => hay.includes(token))
}

function score(item: SearchItem, query: string): number {
  const q = query.toLowerCase().trim()
  if (!q) return 0
  const title = item.title.toLowerCase()
  const org = item.organization.toLowerCase()
  let s = 0
  if (title.startsWith(q)) s += 100
  if (title.includes(q)) s += 50
  if (org.includes(q)) s += 25
  if (item.state.toLowerCase() === q) s += 20
  if (item.qualifications.some((x) => x.toLowerCase() === q)) s += 20
  if (haystack(item).includes(q)) s += 5
  return s
}

export function searchPosts(
  items: SearchItem[],
  query: string,
  limit?: number
): SearchItem[] {
  if (!query.trim()) return limit ? items.slice(0, limit) : items
  const results = items
    .filter((item) => matchesQuery(item, query))
    .map((item) => ({ item, s: score(item, query) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.item)
  return limit ? results.slice(0, limit) : results
}

export function filterEligible(
  items: SearchItem[],
  qualification?: string,
  age?: number
): SearchItem[] {
  return items.filter((item) => {
    const qualOk =
      !qualification ||
      qualification === "Any" ||
      item.qualifications.some(
        (q) => q.toLowerCase() === qualification.toLowerCase()
      )
    const ageOk =
      age == null ||
      (item.ageMin == null || age >= item.ageMin) &&
        (item.ageMax == null || age <= item.ageMax)
    return qualOk && ageOk
  })
}
