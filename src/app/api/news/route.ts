import { NextResponse } from "next/server"

import {
  getNews,
  getNewsFor,
  isNewsCategory,
  isNewsLang,
} from "@/lib/news-feed"
import type { NewsCategory, NewsLang } from "@/lib/news-types"

export const revalidate = 900

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const langParam = searchParams.get("lang") ?? "hi"
  const categoryParam = searchParams.get("category") ?? "all"
  const limitParam = Number.parseInt(searchParams.get("limit") ?? "", 10)

  const lang: NewsLang = isNewsLang(langParam) ? langParam : "hi"
  const category: NewsCategory | "all" =
    categoryParam !== "all" && isNewsCategory(categoryParam)
      ? categoryParam
      : "all"
  const limit = Number.isFinite(limitParam)
    ? Math.min(Math.max(limitParam, 1), 100)
    : 100

  const items = await getNewsFor(lang, category, limit)
  const bundle = await getNews()
  const all = bundle[lang]

  return NextResponse.json(
    {
      lang,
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
