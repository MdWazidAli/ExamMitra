import { NextResponse } from "next/server"

import { getNews, getNewsFor, isNewsCategory } from "@/lib/news-feed"
import type { NewsCategory } from "@/lib/news-types"

export const revalidate = 900

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categoryParam = searchParams.get("category") ?? "all"
  const limitParam = Number.parseInt(searchParams.get("limit") ?? "", 10)

  const category: NewsCategory | "all" =
    categoryParam !== "all" && isNewsCategory(categoryParam)
      ? categoryParam
      : "all"
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : 100

  const items = await getNewsFor(category, limit)
  const all = await getNews()

  return NextResponse.json(
    {
      category,
      count: items.length,
      total: all.length,
      latest: all[0]?.publishedAt ?? null,
      items,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
      },
    }
  )
}
