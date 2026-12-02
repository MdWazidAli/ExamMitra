import Link from "next/link"
import { Suspense } from "react"
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react"

import { CATEGORIES } from "@/lib/categories"
import { getHomePosts, getContentIndex } from "@/lib/content"
import { getSiteSettings } from "@/lib/settings"
import { HeroSearch } from "@/components/hero-search"
import { EligibilityFinder } from "@/components/eligibility-finder"
import { CategoryIcon } from "@/components/category-icon"
import { PostCard } from "@/components/post-card"
import { AdSlot } from "@/components/ad-slot"
import { TrendingNews } from "@/components/trending-news"
import { NewsGridSkeleton } from "@/components/news-card"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [posts, index, settings] = await Promise.all([
    getHomePosts(),
    getContentIndex(),
    getSiteSettings(),
  ])

  const byCategory = CATEGORIES.map((category) => ({
    category,
    posts: posts.filter((p) => p.category === category.key).slice(0, 4),
  }))

  return (
    <div>
      <section className="relative bg-brand-surface text-white">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #60a5fa 0, transparent 35%), radial-gradient(circle at 85% 10%, #f97316 0, transparent 30%)",
          }}
        />
        <div className="container-page relative py-10 sm:py-14">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur">
              <ShieldCheck className="size-3.5" />
              Sarkari jobs, without the clutter
            </span>
            <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              Your exam journey,
              <span className="text-brand-orange"> simplified.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Government jobs, admit cards, results, answer keys and syllabus,
              all in one clean place. Students ka dost.
            </p>
          </div>

          <div className="mx-auto mt-7 max-w-3xl rounded-3xl bg-card p-3 text-foreground shadow-2xl shadow-black/20 sm:p-4">
            <HeroSearch items={index} />
          </div>

          {settings.adsEnabled && (
            <div className="mx-auto mt-5 w-full max-w-[728px] rounded-xl bg-card p-2 shadow-lg shadow-black/10">
              <AdSlot
                variant="leaderboard"
                client={settings.adsenseClient}
                slotId={settings.adsenseSlot}
              />
            </div>
          )}

          <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/80 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-4 text-brand-orange" />
              {posts.length}+ live updates
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-400" />
              Official links included
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-sky-300" />
              100% free, no login
            </span>
          </div>
        </div>
      </section>

      <div className="container-page -mt-0 pt-8 sm:pt-10">
        <EligibilityFinder items={index} />
      </div>

      <section className="container-page py-8 sm:py-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Everything you need, in one place
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Six focused sections. Zero clutter.
            </p>
          </div>
          <Link
            href="/latest-jobs"
            className="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:inline-flex"
          >
            Browse all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {byCategory.map(({ category, posts: catPosts }) => (
            <div
              key={category.key}
              className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div
                className={cn(
                  "flex items-center justify-between gap-2 px-4 py-3",
                  category.headerClass
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15">
                    <CategoryIcon name={category.icon} className="size-4" />
                  </span>
                  <h3 className="truncate text-sm font-bold">{category.boxLabel}</h3>
                </div>
                <Link
                  href={category.href}
                  className="inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white/90 transition-colors hover:bg-white/15 hover:text-white"
                >
                  View all
                  <ArrowRight className="size-3" />
                </Link>
              </div>

              <div className="flex flex-1 flex-col gap-2 p-3">
                {catPosts.length === 0 ? (
                  <p className="px-1 py-6 text-center text-sm text-muted-foreground">
                    Fresh updates coming soon.
                  </p>
                ) : (
                  catPosts.map((post) => (
                    <PostCard key={post.id} post={post} className="border-0 shadow-none hover:bg-muted/50" />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-10">
        <Suspense fallback={<NewsGridSkeleton count={8} />}>
          <TrendingNews limit={8} />
        </Suspense>
      </section>

      <section className="container-page pb-12">
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-brand-soft/60 px-6 py-8 text-center">
          <h2 className="text-lg font-bold sm:text-xl">
            Never miss a deadline again
          </h2>
          <p className="max-w-lg text-sm text-muted-foreground">
            Bookmark the posts you care about. They stay saved in your browser —
            no login, no OTP, no fuss.
          </p>
          <Link
            href="/saved"
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange/90"
          >
            View my saved jobs
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
