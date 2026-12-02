import { NextResponse } from "next/server"

import { getAutoPosts } from "@/lib/auto-jobs"
import { isCategoryKey } from "@/lib/categories"

export const revalidate = 1200

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categoryParam = searchParams.get("category") ?? ""
  const limitParam = Number.parseInt(searchParams.get("limit") ?? "", 10)

  const all = await getAutoPosts()
  const filtered =
    categoryParam && isCategoryKey(categoryParam)
      ? all.filter((post) => post.category === categoryParam)
      : all
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : filtered.length

  const items = filtered.slice(0, limit).map((post) => ({
    id: post.id,
    title: post.title,
    category: post.category,
    source: post.source,
    state: post.state,
    qualifications: post.qualifications,
    publishedAt: post.postDate,
    url: post.externalUrl,
  }))

  return NextResponse.json(
    { count: items.length, total: filtered.length, items },
    {
      headers: {
        "Cache-Control": "public, s-maxage=1200, stale-while-revalidate=300",
      },
    }
  )
}
