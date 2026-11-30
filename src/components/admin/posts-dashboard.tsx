import Link from "next/link"
import { FileText, Layers, Pencil, Plus, Sparkles } from "lucide-react"

import { isAdmin } from "@/lib/auth"
import { CATEGORY_MAP, CATEGORIES } from "@/lib/categories"
import { formatDate, isNew } from "@/lib/dates"
import { getAllPosts } from "@/lib/store"
import { AdminLogin } from "@/components/admin/admin-login"
import { AdminHeader } from "@/components/admin/admin-header"
import { DeletePostButton } from "@/components/admin/delete-post-button"
import { Button } from "@/components/ui/button"

export async function PostsDashboard() {
  if (!(await isAdmin())) return <AdminLogin />

  const posts = await getAllPosts()
  const newCount = posts.filter((p) => isNew(p.postDate)).length

  const stats = [
    { label: "Total Posts", value: posts.length, icon: FileText, tone: "text-brand bg-brand-soft" },
    { label: "Categories", value: CATEGORIES.length, icon: Layers, tone: "text-violet-700 bg-violet-100 dark:text-violet-300 dark:bg-violet-500/15" },
    { label: "New in 48h", value: newCount, icon: Sparkles, tone: "text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-500/15" },
  ]

  return (
    <div>
      <AdminHeader
        title="Manage Posts"
        subtitle="Create, edit and delete ExamMitra posts."
        action={
          <Button asChild className="bg-brand-orange text-white hover:bg-brand-orange/90">
            <Link href="/admin/posts/new">
              <Plus className="size-4" />
              New Post
            </Link>
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border bg-card p-3 sm:p-4">
              <span className={`grid size-8 place-items-center rounded-lg ${stat.tone}`}>
                <stat.icon className="size-4" />
              </span>
              <p className="mt-2 text-xl font-extrabold sm:text-2xl">{stat.value}</p>
              <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-bold sm:text-base">All Posts</h2>
          <span className="text-xs text-muted-foreground">Newest first</span>
        </div>

        <div className="mt-3 space-y-2">
          {posts.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-4 py-12 text-center">
              <p className="text-sm font-semibold">No posts yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create your first post to see it here and on the site.
              </p>
              <Button asChild className="mt-4 bg-brand-orange text-white hover:bg-brand-orange/90">
                <Link href="/admin/posts/new">
                  <Plus className="size-4" />
                  New Post
                </Link>
              </Button>
            </div>
          ) : (
            posts.map((post) => {
              const category = CATEGORY_MAP[post.category]
              return (
                <div
                  key={post.id}
                  className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${category.softClass} ${category.textClass}`}
                      >
                        {category.shortLabel}
                      </span>
                      {isNew(post.postDate) && (
                        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase dark:bg-emerald-500/15 dark:text-emerald-300">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold">{post.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {post.organization} · {post.state} · {formatDate(post.postDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/posts/${encodeURIComponent(post.id)}/edit`}>
                        <Pencil className="size-4" />
                        Edit
                      </Link>
                    </Button>
                    <DeletePostButton id={post.id} title={post.title} />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
