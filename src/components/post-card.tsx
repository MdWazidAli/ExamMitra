import Link from "next/link"
import { ArrowUpRight, CalendarClock, MapPin } from "lucide-react"

import { cn } from "@/lib/utils"
import { CATEGORY_MAP } from "@/lib/categories"
import { formatDate, isClosingSoon, isNew } from "@/lib/dates"
import type { Post, SearchItem } from "@/lib/types"

type CardPost = Post | SearchItem

export function NewBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-300",
        className
      )}
    >
      New
    </span>
  )
}

export function ClosingSoonBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-red-700 uppercase dark:bg-red-500/15 dark:text-red-300",
        className
      )}
    >
      Closing Soon
    </span>
  )
}

export function PostBadges({ post }: { post: CardPost }) {
  const newPost = isNew(post.postDate)
  const closing = isClosingSoon(post.lastDate)
  if (!newPost && !closing) return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5">
      {newPost && <NewBadge />}
      {closing && <ClosingSoonBadge />}
    </span>
  )
}

export function PostCard({
  post,
  showCategory = false,
  className,
}: {
  post: CardPost
  showCategory?: boolean
  className?: string
}) {
  const category = CATEGORY_MAP[post.category]
  const externalUrl = post.externalUrl
  const cardClass = cn(
    "group relative block rounded-xl border bg-card p-3.5 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md",
    className
  )

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {showCategory && (
            <span
              className={cn(
                "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                category.softClass,
                category.textClass
              )}
            >
              {category.shortLabel}
            </span>
          )}
          {externalUrl && (
            <span className="inline-flex items-center rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
              Live
            </span>
          )}
          <PostBadges post={post} />
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-brand" />
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm leading-snug font-semibold text-foreground group-hover:text-brand">
        {post.title}
      </h3>

      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
        {post.source ?? post.organization}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3" />
          {post.state}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="size-3" />
          {formatDate(post.postDate)}
        </span>
      </div>

      {post.qualifications.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {post.qualifications.slice(0, 3).map((q) => (
            <span
              key={q}
              className="rounded border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {q}
            </span>
          ))}
        </div>
      )}
    </>
  )

  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className={cardClass}
      >
        {body}
      </a>
    )
  }

  return (
    <Link href={`/post/${post.slug}`} className={cardClass}>
      {body}
    </Link>
  )
}
