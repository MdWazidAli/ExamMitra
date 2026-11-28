"use client"

import Link from "next/link"
import { ArrowRight, Bookmark, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { CATEGORY_MAP } from "@/lib/categories"
import { formatDate, isClosingSoon, isNew } from "@/lib/dates"
import { removeSavedId } from "@/lib/saved"
import type { Post } from "@/lib/types"
import { useSavedJobs } from "@/hooks/use-saved-jobs"
import { ClosingSoonBadge, NewBadge } from "@/components/post-card"

export function SavedList({ posts }: { posts: Post[] }) {
  const { saved, ready } = useSavedJobs()

  if (!ready) {
    return (
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border bg-muted/40" />
        ))}
      </div>
    )
  }

  const savedPosts = saved
    .map((id) => posts.find((p) => p.id === id))
    .filter((p): p is Post => Boolean(p))

  if (savedPosts.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Bookmark className="size-7" />
        </span>
        <h2 className="mt-4 text-lg font-bold">No saved jobs yet</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Tap the Save button on any post and it will appear here. Saved jobs stay
          in your browser — no login needed.
        </p>
        <Link
          href="/latest-jobs"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-surface px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-surface/90"
        >
          Browse latest jobs
          <ArrowRight className="size-4" />
        </Link>
      </div>
    )
  }

  return (
    <div>
      <p className="mt-2 text-sm text-muted-foreground">
        {savedPosts.length} {savedPosts.length === 1 ? "job" : "jobs"} saved in this
        browser.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {savedPosts.map((post) => {
          const category = CATEGORY_MAP[post.category]
          return (
            <div
              key={post.id}
              className="flex flex-col justify-between rounded-2xl border bg-card p-4 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                      category.softClass,
                      category.textClass
                    )}
                  >
                    {category.shortLabel}
                  </span>
                  {isNew(post.postDate) && <NewBadge />}
                  {isClosingSoon(post.lastDate) && <ClosingSoonBadge />}
                </div>
                <Link
                  href={`/post/${post.slug}`}
                  className="mt-2 block text-sm font-semibold hover:text-brand"
                >
                  {post.title}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">
                  {post.organization} · {post.state}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Posted {formatDate(post.postDate)}
                  {post.lastDate ? ` · Last date ${formatDate(post.lastDate)}` : ""}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t pt-3">
                <Link
                  href={`/post/${post.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  View details
                  <ArrowRight className="size-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    removeSavedId(post.id)
                    toast.success("Removed from saved jobs")
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
