"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { CATEGORY_MAP, QUICK_FILTERS } from "@/lib/categories"
import { searchPosts } from "@/lib/search"
import type { SearchItem } from "@/lib/types"
import { PostBadges } from "@/components/post-card"

export function HeroSearch({ items }: { items: SearchItem[] }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)

  const suggestions = React.useMemo(
    () => searchPosts(items, query, 6),
    [items, query]
  )

  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  function go(item: SearchItem) {
    setOpen(false)
    if (item.externalUrl) {
      window.open(item.externalUrl, "_blank", "noopener,noreferrer")
      return
    }
    router.push(`/post/${item.slug}`)
  }

  function submit() {
    if (active >= 0 && suggestions[active]) {
      go(suggestions[active])
      return
    }
    const q = query.trim()
    if (!q) return
    setOpen(false)
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, -1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      submit()
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <div className="w-full">
      <div ref={wrapRef} className="relative">
        <div className="flex items-center gap-2 rounded-2xl border bg-background p-2 shadow-lg shadow-brand/5 ring-1 ring-black/5 dark:ring-white/5">
          <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(-1)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search exam, 10th/12th/Graduate, or state…"
            className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/80 sm:text-base"
            aria-label="Search exams and jobs"
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls="hero-search-results"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-orange px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-orange/90 sm:inline-flex"
          >
            Search
            <ArrowRight className="size-4" />
          </button>
        </div>

        {open && query.trim().length > 0 && (
          <div
            id="hero-search-results"
            className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border bg-popover shadow-xl"
          >
            {suggestions.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                No matches for &ldquo;{query}&rdquo;. Try SSC, Bihar or Graduate.
              </div>
            ) : (
              <ul className="max-h-[22rem] overflow-y-auto py-1">
                {suggestions.map((item, i) => {
                  const category = CATEGORY_MAP[item.category]
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(item)}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors",
                          active === i ? "bg-brand-soft" : "hover:bg-muted/70"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                            category.softClass,
                            category.textClass
                          )}
                        >
                          {category.shortLabel}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {item.organization} · {item.state}
                          </span>
                        </span>
                        <PostBadges post={item} />
                      </button>
                    </li>
                  )
                })}
                <li className="border-t">
                  <button
                    type="button"
                    onClick={submit}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-brand hover:bg-brand-soft"
                  >
                    View all results for &ldquo;{query}&rdquo;
                    <ArrowRight className="size-3.5" />
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 text-xs font-medium text-muted-foreground">
          Quick filters:
        </span>
        {QUICK_FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => {
              setQuery(filter.query)
              setActive(-1)
              setOpen(true)
              inputRef.current?.focus()
            }}
            className="shrink-0 rounded-full border bg-background/70 px-3 py-1.5 text-xs font-semibold text-foreground/80 backdrop-blur transition-colors hover:border-brand-orange hover:text-brand-orange"
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  )
}
