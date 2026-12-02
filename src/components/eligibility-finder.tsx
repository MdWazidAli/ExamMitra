"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, Sparkles, ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { QUALIFICATIONS } from "@/lib/categories"
import { filterEligible } from "@/lib/search"
import type { SearchItem } from "@/lib/types"
import { CATEGORY_MAP } from "@/lib/categories"
import { PostBadges } from "@/components/post-card"

const selectClass =
  "h-11 w-full rounded-xl border bg-background px-3 text-sm font-medium outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"

export function EligibilityFinder({ items }: { items: SearchItem[] }) {
  const [qualification, setQualification] = React.useState("")
  const [age, setAge] = React.useState("")

  const ageNum = age.trim() === "" ? undefined : Number(age)
  const validAge =
    ageNum === undefined || (!Number.isNaN(ageNum) && ageNum > 0 && ageNum < 100)

  const active = qualification !== "" || age.trim() !== ""

  const results = React.useMemo(() => {
    if (!active || !validAge) return []
    return filterEligible(items, qualification || undefined, ageNum)
  }, [items, qualification, ageNum, active, validAge])

  function reset() {
    setQualification("")
    setAge("")
  }

  const searchHref = `/search?${new URLSearchParams({
    ...(qualification ? { qual: qualification } : {}),
    ...(age ? { age } : {}),
  }).toString()}`

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Sparkles className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold sm:text-base">Smart Eligibility Finder</h2>
            <p className="text-xs text-muted-foreground">
              Find posts you can actually apply for
            </p>
          </div>
        </div>
        {active && (
          <button
            type="button"
            onClick={reset}
            className="text-xs font-medium text-muted-foreground underline-offset-2 hover:text-brand hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">
            Your Qualification
          </span>
          <select
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className={selectClass}
          >
            <option value="">Any qualification</option>
            {QUALIFICATIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">
            Your Age
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={14}
            max={70}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 24"
            className={selectClass}
          />
        </label>
        <div className="flex items-end">
          <Link
            href={active ? searchHref : "/latest-jobs"}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-surface px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-surface/90 sm:w-auto"
          >
            {active ? `${results.length} eligible` : "Browse all"}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {active && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          {!validAge ? (
            <p className="text-sm text-muted-foreground">Enter a valid age (14–70).</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No posts match these filters right now. Try a different qualification or
              check back soon.
            </p>
          ) : (
            <>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="size-4" />
                {results.length} {results.length === 1 ? "post" : "posts"} you are
                eligible for
              </p>
              <ul className="mt-2 divide-y divide-emerald-200/60 dark:divide-emerald-900/40">
                {results.slice(0, 4).map((item) => {
                  const category = CATEGORY_MAP[item.category]
                  return (
                    <li key={item.id}>
                      {item.externalUrl ? (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="flex items-start justify-between gap-3 py-2 transition-colors hover:text-brand"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">
                              {item.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {category.shortLabel} ·{" "}
                              {item.source ?? item.organization}
                            </span>
                          </span>
                          <PostBadges post={item} />
                        </a>
                      ) : (
                        <Link
                          href={`/post/${item.slug}`}
                          className="flex items-start justify-between gap-3 py-2 transition-colors hover:text-brand"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">
                              {item.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {category.shortLabel} · {item.organization}
                            </span>
                          </span>
                          <PostBadges post={item} />
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
              {results.length > 4 && (
                <Link
                  href={searchHref}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
                >
                  View all {results.length} eligible posts
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
