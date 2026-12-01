"use client"

import { ArrowUpRight, Clock, Flame, Newspaper } from "lucide-react"

import { cn } from "@/lib/utils"
import { timeAgo } from "@/lib/dates"
import {
  NEWS_CATEGORY_BADGE,
  NEWS_CATEGORY_GRADIENT,
  NEWS_CATEGORY_LABEL,
  type NewsItem,
  type NewsLang,
} from "@/lib/news-types"

export const NEWS_GRID_CLASS =
  "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"

export function LiveBadge({
  label = "LIVE • Auto-Updated",
}: {
  label?: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold tracking-wide text-emerald-700 uppercase ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
      {label}
    </span>
  )
}

export function LanguageToggle({
  lang,
  onChange,
  className,
}: {
  lang: NewsLang
  onChange: (lang: NewsLang) => void
  className?: string
}) {
  const options: { key: NewsLang; label: string }[] = [
    { key: "hinglish", label: "Hinglish" },
    { key: "english", label: "English" },
  ]

  return (
    <div
      role="group"
      aria-label="News language"
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border bg-card p-0.5 text-xs font-semibold",
        className
      )}
    >
      {options.map((option) => {
        const active = lang === option.key
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            className={cn(
              "rounded-full px-3 py-1.5 transition-colors",
              active
                ? "bg-brand text-white shadow-sm"
                : "text-muted-foreground hover:text-brand"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function CategoryBadge({
  category,
  className,
}: {
  category: NewsItem["category"]
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
        NEWS_CATEGORY_BADGE[category],
        className
      )}
    >
      {NEWS_CATEGORY_LABEL[category]}
    </span>
  )
}

export function NewsCard({
  item,
  lang = "hinglish",
  className,
}: {
  item: NewsItem
  lang?: NewsLang
  className?: string
}) {
  const title = lang === "hinglish" ? item.titleHinglish : item.title
  const summary = lang === "hinglish" ? item.summaryHinglish : item.summary
  const cta = lang === "hinglish" ? "Poori Khabar Padhein" : "Read Full News"

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md",
        className
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={cn(
              "flex size-full flex-col items-center justify-center gap-1 bg-gradient-to-br text-white/90",
              NEWS_CATEGORY_GRADIENT[item.category]
            )}
          >
            {item.category === "top" ? (
              <Flame className="size-7" />
            ) : (
              <Newspaper className="size-7" />
            )}
            <span className="text-[11px] font-semibold tracking-wide uppercase">
              {NEWS_CATEGORY_LABEL[item.category]}
            </span>
          </div>
        )}
        <span className="absolute top-2 left-2">
          <CategoryBadge category={item.category} className="shadow-sm" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="truncate font-semibold text-brand">{item.source}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
            <Clock className="size-3" />
            <time dateTime={item.publishedAt} suppressHydrationWarning>
              {timeAgo(item.publishedAt)}
            </time>
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-3 text-sm leading-snug font-bold text-foreground transition-colors group-hover:text-brand">
          {title}
        </h3>

        {summary && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {summary}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-brand">
          {cta}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </a>
  )
}

export function NewsCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="aspect-[16/10] w-full animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col p-4">
        <span className="h-3 w-28 animate-pulse rounded bg-muted" />
        <div className="mt-3 space-y-2">
          <span className="block h-3.5 w-full animate-pulse rounded bg-muted" />
          <span className="block h-3.5 w-4/5 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-3 space-y-1.5">
          <span className="block h-3 w-full animate-pulse rounded bg-muted/70" />
          <span className="block h-3 w-2/3 animate-pulse rounded bg-muted/70" />
        </div>
        <span className="mt-4 h-3 w-28 animate-pulse rounded bg-muted" />
      </div>
    </div>
  )
}

export function NewsGridSkeleton({
  count = 6,
  className,
}: {
  count?: number
  className?: string
}) {
  return (
    <div className={cn(NEWS_GRID_CLASS, className)}>
      {Array.from({ length: count }).map((_, index) => (
        <NewsCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function NewsEmptyState({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed bg-card px-6 py-12 text-center",
        className
      )}
    >
      <Newspaper className="mx-auto size-8 text-muted-foreground/50" />
      <p className="mt-3 text-sm font-semibold">News abhi update ho rahi hai</p>
      <p className="mt-1 text-sm text-muted-foreground">
        We could not reach the news feeds right now. Please check back in a few
        minutes.
      </p>
    </div>
  )
}
