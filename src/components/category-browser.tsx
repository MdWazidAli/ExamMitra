"use client"

import * as React from "react"
import { Search, SlidersHorizontal } from "lucide-react"

import { QUALIFICATIONS, STATES } from "@/lib/categories"
import { matchesQuery } from "@/lib/search"
import type { SearchItem } from "@/lib/types"
import { PostCard } from "@/components/post-card"

const controlClass =
  "h-10 rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"

export function CategoryBrowser({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = React.useState("")
  const [qualification, setQualification] = React.useState("")
  const [state, setState] = React.useState("")

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (query && !matchesQuery(item, query)) return false
      if (
        qualification &&
        !item.qualifications.some(
          (q) => q.toLowerCase() === qualification.toLowerCase()
        )
      )
        return false
      if (state && item.state.toLowerCase() !== state.toLowerCase()) return false
      return true
    })
  }, [items, query, qualification, state])

  const hasFilters = Boolean(query || qualification || state)

  return (
    <div>
      <div className="flex flex-col gap-2 rounded-2xl border bg-card p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in this section…"
            className={`${controlClass} w-full pl-9`}
            aria-label="Search in this section"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
          <select
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className={controlClass}
            aria-label="Filter by qualification"
          >
            <option value="">All qualifications</option>
            {QUALIFICATIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={controlClass}
            aria-label="Filter by state"
          >
            <option value="">All states</option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "post" : "posts"}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setQualification("")
              setState("")
            }}
            className="text-xs font-medium text-brand hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium">No posts match your filters.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different qualification, state or keyword.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((item) => (
            <PostCard key={item.id} post={item} showCategory />
          ))}
        </div>
      )}
    </div>
  )
}
