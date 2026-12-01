"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { NewsItem, NewsLang } from "@/lib/news-types"
import {
  LanguageToggle,
  LiveBadge,
  NEWS_GRID_CLASS,
  NewsCard,
  NewsEmptyState,
} from "@/components/news-card"

export function NewsPreview({
  items,
  limit = 8,
}: {
  items: NewsItem[]
  limit?: number
}) {
  const [lang, setLang] = React.useState<NewsLang>("hinglish")
  const visible = items.slice(0, limit)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Top Trending News
            </h2>
            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand">
              Hinglish
            </span>
            <LiveBadge />
          </div>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Breaking, exam, cricket, business aur filmy duniya ki latest khabar
            — har 15 minute mein auto-update.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle lang={lang} onChange={setLang} />
          <Link
            href="/news"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            View All News
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <NewsEmptyState />
        ) : (
          <div className={NEWS_GRID_CLASS}>
            {visible.map((item) => (
              <NewsCard key={item.id} item={item} lang={lang} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex justify-center">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
        >
          View All News
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  )
}
