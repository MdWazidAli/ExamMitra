import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"

import { CATEGORY_MAP, isCategoryKey } from "@/lib/categories"
import { getCategoryContent } from "@/lib/content"
import { CategoryIcon } from "@/components/category-icon"
import { CategoryBrowser } from "@/components/category-browser"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  if (!isCategoryKey(category)) return { title: "Not found" }
  const config = CATEGORY_MAP[category]
  return {
    title: config.label,
    description: config.description,
  }
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params
  if (!isCategoryKey(category)) notFound()

  const config = CATEGORY_MAP[category]
  const posts = await getCategoryContent(category)

  return (
    <div>
      <section className={`relative overflow-hidden ${config.headerClass}`}>
        <div className="container-page py-8 sm:py-10">
          <nav className="flex items-center gap-1 text-xs text-white/70">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-white">
              <Home className="size-3.5" />
              Home
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-white/90">{config.label}</span>
          </nav>

          <div className="mt-4 flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
              <CategoryIcon name={config.icon} className="size-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {config.label}
              </h1>
              <p className="mt-0.5 text-sm text-white/80">{config.description}</p>
            </div>
          </div>

          <p className="mt-4 text-xs font-medium text-white/80">
            {posts.length} {posts.length === 1 ? "update" : "updates"} available
          </p>
        </div>
      </section>

      <div className="container-page py-6 sm:py-8">
        <CategoryBrowser items={posts} />
      </div>
    </div>
  )
}
