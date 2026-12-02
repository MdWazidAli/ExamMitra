import { getAutoPosts } from "./auto-jobs"
import { getAllPosts } from "./store"
import type { CategoryKey, Post, SearchItem } from "./types"

function isManual(post: Post): boolean {
  return !post.externalUrl
}

function toSearchItem(post: Post): SearchItem {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    organization: post.organization,
    category: post.category,
    state: post.state,
    qualifications: post.qualifications,
    postDate: post.postDate,
    lastDate: post.lastDate,
    ageMin: post.ageMin,
    ageMax: post.ageMax,
    externalUrl: post.externalUrl,
    source: post.source,
  }
}

async function combined(): Promise<Post[]> {
  const [manual, auto] = await Promise.all([getAllPosts(), getAutoPosts()])
  const pinned = manual.filter(isManual)
  const pinnedIds = new Set(pinned.map((post) => post.id))
  return [...pinned, ...auto.filter((post) => !pinnedIds.has(post.id))]
}

export const getHomePosts = combined

export async function getCategoryContent(category: CategoryKey): Promise<Post[]> {
  const all = await combined()
  return all.filter((post) => post.category === category)
}

export async function getContentIndex(): Promise<SearchItem[]> {
  const all = await combined()
  return all.map(toSearchItem)
}
