import type { Metadata } from "next"
import Link from "next/link"
import { Search, SlidersHorizontal } from "lucide-react"

import { filterEligible, searchPosts } from "@/lib/search"
import { getContentIndex } from "@/lib/content"
import { PostCard } from "@/components/post-card"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Search",
}

type Props = {
  searchParams: Promise<{ q?: string; qual?: string; age?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", qual = "", age = "" } = await searchParams
  const ageNum = age && !Number.isNaN(Number(age)) ? Number(age) : undefined
  const index = await getContentIndex()

  let results = searchPosts(index, q)
  if (qual || ageNum !== undefined) {
    results = filterEligible(results, qual || undefined, ageNum)
  }

  const filters = [
    q ? `“${q}”` : null,
    qual ? `Qualification: ${qual}` : null,
    ageNum !== undefined ? `Age: ${ageNum}` : null,
  ].filter(Boolean)

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Search className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Search results</h1>
          <p className="text-sm text-muted-foreground">
            {filters.length > 0
              ? `Showing matches for ${filters.join(" · ")}`
              : "All posts on ExamMitra"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{results.length}</span>{" "}
          {results.length === 1 ? "post" : "posts"} found
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          <SlidersHorizontal className="size-3.5" />
          Change filters on home
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <h2 className="text-lg font-bold">Nothing found</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Try a shorter keyword, a qualification like “Graduate”, or a state
            like “Bihar”.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-xl bg-brand-surface px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-surface/90"
          >
            Back to home
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <PostCard key={item.id} post={item} showCategory />
          ))}
        </div>
      )}
    </div>
  )
}
