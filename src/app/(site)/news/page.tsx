import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ChevronRight, Home, Newspaper } from "lucide-react"

import { getNews } from "@/lib/news-feed"
import { NewsGridSkeleton } from "@/components/news-card"
import { NewsBrowser } from "@/components/news-browser"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Trending News — हिंदी व English",
  description:
    "भारत और दुनिया की ताज़ा खबरें हिंदी और English में — परीक्षा, राजनीति, क्रिकेट, बिज़नेस, मनोरंजन और टेक। हर 15 मिनट में ऑटो-अपडेट।",
}

async function NewsResults() {
  const bundle = await getNews()
  return <NewsBrowser bundle={bundle} />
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
              </div>
              <p className="mt-1 max-w-2xl text-sm text-white/80">
                परीक्षा, राजनीति, क्रिकेट, बिज़नेस और मनोरंजन की ताज़ा खबरें —
                हिंदी या English में चुनें। हर 15 मिनट में ऑटो-अपडेट।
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
