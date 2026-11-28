import type { Metadata } from "next"
import { Bookmark } from "lucide-react"

import { getAllPosts } from "@/lib/store"
import { SavedList } from "@/components/saved-list"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Saved Jobs",
  description: "All the government job posts you bookmarked on ExamMitra.",
}

export default async function SavedPage() {
  const posts = await getAllPosts()

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-brand-orange/10 text-brand-orange">
          <Bookmark className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Saved Jobs</h1>
          <p className="text-sm text-muted-foreground">
            Your personal shortlist, stored right in your browser.
          </p>
        </div>
      </div>

      <SavedList posts={posts} />
    </div>
  )
}
