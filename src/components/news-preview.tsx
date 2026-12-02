"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { NewsBundle, NewsLang } from "@/lib/news-types"
import {
  LanguageToggle,
  LiveBadge,
  NEWS_GRID_CLASS,
  NewsCard,
  NewsEmptyState,
} from "@/components/news-card"

export function NewsPreview({
  bundle,
  limit = 8,
}: {
  bundle: NewsBundle
  limit?: number
}) {
  const [lang, setLang] = React.useState<NewsLang>("hi")
  const visible = bundle[lang].slice(0, limit)

  const copy =
    lang === "hi"
      ? {
          title: "टॉप ट्रेंडिंग न्यूज़",
          subtitle:
            "ब्रेकिंग, परीक्षा, क्रिकेट, बिज़नेस और मनोरंजन की ताज़ा खबरें — हर 15 मिनट में ऑटो-अपडेट।",
          viewAll: "सभी खबरें देखें",
        }
      : {
          title: "Top Trending News",
          subtitle:
            "Breaking, exam, cricket, business and entertainment stories — auto-updated every 15 minutes.",
          viewAll: "View All News",
        }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {copy.title}
            </h2>
            <LiveBadge lang={lang} />
          </div>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            {copy.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle lang={lang} onChange={setLang} />
          <Link
            href="/news"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
          >
            {copy.viewAll}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <NewsEmptyState lang={lang} />
        ) : (
          <div className={NEWS_GRID_CLASS}>
            {visible.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex justify-center">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-5 py-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
        >
          {copy.viewAll}
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  )
}
