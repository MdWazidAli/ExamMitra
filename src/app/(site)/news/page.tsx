import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ChevronRight, Home, Newspaper } from "lucide-react"

import { getNews } from "@/lib/news-feed"
import { LiveBadge, NewsGridSkeleton } from "@/components/news-card"
import { NewsBrowser } from "@/components/news-browser"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Trending News — Hinglish",
  description:
    "Live Indian and global news in easy Hinglish — exams, politics, cricket, business, entertainment and tech. Auto-updated every 15 minutes.",
}

async function NewsResults() {
  const items = await getNews()
  return <NewsBrowser items={items} />
}

export default function NewsPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, #60a5fa 0, transparent 35%), radial-gradient(circle at 90% 10%, #f97316 0, transparent 30%)",
          }}
        />
        <div className="container-page relative py-8 sm:py-10">
          <nav className="flex items-center gap-1 text-xs text-white/70">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Home className="size-3.5" />
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-white/90">Trending News</span>
          </nav>

          <div className="mt-4 flex flex-wrap items-start gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
              <Newspaper className="size-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Trending &amp; Daily News
                </h1>
                <LiveBadge />
              </div>
              <p className="mt-1 max-w-2xl text-sm text-white/80">
                Exams, politics, cricket, business aur filmy duniya ki latest
                khabar — easy Hinglish mein, har 15 minute mein auto-update.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <Suspense fallback={<NewsGridSkeleton count={9} />}>
          <NewsResults />
        </Suspense>
      </div>
    </div>
  )
}
