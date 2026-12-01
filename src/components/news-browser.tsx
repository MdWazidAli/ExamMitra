"use client"

import * as React from "react"
import { Search, X } from "lucide-react"

import type { NewsItem, NewsLang } from "@/lib/news-types"
import { NEWS_CATEGORIES } from "@/lib/news-types"
import { cn } from "@/lib/utils"
import {
  LanguageToggle,
  NEWS_GRID_CLASS,
  NewsCard,
  NewsEmptyState,
} from "@/components/news-card"

type FilterKey = "all" | NewsItem["category"]

const PAGE_SIZE = 12

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Trending" },
  ...NEWS_CATEGORIES.filter((category) => category.key !== "top").map(
    (category) => ({ key: category.key as FilterKey, label: category.label })
  ),
]

export function NewsBrowser({ items }: { items: NewsItem[] }) {
  const [lang, setLang] = React.useState<NewsLang>("hinglish")
  const [active, setActive] = React.useState<FilterKey>("all")
  const [query, setQuery] = React.useState("")
  const [visible, setVisible] = React.useState(PAGE_SIZE)

  const counts = React.useMemo(() => {
    const map: Record<FilterKey, number> = {
      all: items.length,
      top: 0,
      "exam-jobs": 0,
      politics: 0,
      sports: 0,
      finance: 0,
      entertainment: 0,
      "tech-world": 0,
    }
    for (const item of items) map[item.category] += 1
    return map
  }, [items])

  const filtered = React.useMemo(() => {
    const term = query.trim().toLowerCase()
    return items.filter((item) => {
      if (active !== "all" && item.category !== active) return false
      if (!term) return true
      return `${item.title} ${item.titleHinglish} ${item.summary} ${item.summaryHinglish} ${item.source}`
        .toLowerCase()
        .includes(term)
    })
  }, [items, active, query])

  React.useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [active, query])

  const shown = filtered.slice(0, visible)
  const hasMore = filtered.length > shown.length

  return (
    <div>
      <div className="sticky top-[72px] z-30 space-y-2.5 rounded-2xl border bg-background/90 p-2.5 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search news headlines…"
              aria-label="Search news headlines"
              className="h-10 w-full rounded-xl border bg-card pr-9 pl-9 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <LanguageToggle lang={lang} onChange={setLang} />
        </div>

        <div
          className="no-scrollbar -mx-0.5 flex gap-2 overflow-x-auto px-0.5 pb-0.5"
          role="tablist"
          aria-label="Filter news by category"
        >
          {FILTERS.map((filter) => {
            const selected = active === filter.key
            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(filter.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors",
                  selected
                    ? "bg-brand text-white shadow-sm"
                    : "border bg-card text-muted-foreground hover:border-brand/40 hover:text-brand"
                )}
              >
                {filter.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] font-bold",
                    selected ? "bg-white/20" : "bg-muted text-muted-foreground"
                  )}
                >
                  {counts[filter.key]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-semibold text-foreground">{shown.length}</span> of{" "}
        <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
        live {filtered.length === 1 ? "update" : "updates"}
      </p>

      {filtered.length === 0 ? (
        <NewsEmptyState className="mt-4" />
      ) : (
        <>
          <div className={cn(NEWS_GRID_CLASS, "mt-4")}>
            {shown.map((item) => (
              <NewsCard key={item.id} item={item} lang={lang} />
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-2">
            {hasMore ? (
              <button
                type="button"
                onClick={() => setVisible((count) => count + PAGE_SIZE)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand/90"
              >
                Load More News
              </button>
            ) : (
              <p className="text-xs text-muted-foreground">
                You have reached the end of today&apos;s news.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
