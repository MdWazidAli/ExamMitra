import { promises as fs } from "fs"
import path from "path"
import { buildSeedPosts } from "./seed"
import type { Post, PostInput, SearchItem } from "./types"
import { isCategoryKey } from "./categories"

const DATA_DIR = path.join(process.cwd(), "data")
const FILE = path.join(DATA_DIR, "posts.json")

let writeQueue: Promise<unknown> = Promise.resolve()

function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort(
    (a, b) => new Date(b.postDate).getTime() - new Date(a.postDate).getTime()
  )
}

async function persist(posts: Post[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const tmp = `${FILE}.tmp`
  await fs.writeFile(tmp, JSON.stringify(posts, null, 2), "utf8")
  await fs.rename(tmp, FILE)
}

async function readFileSafe(): Promise<Post[] | null> {
  try {
    const raw = await fs.readFile(FILE, "utf8")
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as Post[]
  } catch {
    // fall through to seed
  }
  return null
}

export async function getAllPosts(): Promise<Post[]> {
  const existing = await readFileSafe()
  if (existing) return sortPosts(existing)
  const seed = buildSeedPosts()
  await persist(seed)
  return sortPosts(seed)
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const posts = await getAllPosts()
  return posts.filter((p) => p.category === category)
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const posts = await getAllPosts()
  return posts.find((p) => p.slug === slug) ?? null
}

export async function getPostById(id: string): Promise<Post | null> {
  const posts = await getAllPosts()
  return posts.find((p) => p.id === id) ?? null
}

export async function getSearchIndex(): Promise<SearchItem[]> {
  const posts = await getAllPosts()
  return posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    organization: p.organization,
    category: p.category,
    state: p.state,
    qualifications: p.qualifications,
    postDate: p.postDate,
    lastDate: p.lastDate,
    ageMin: p.ageMin,
    ageMax: p.ageMax,
  }))
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeInput(input: PostInput, posts: Post[], existingId?: string): Post {
  const title = clean(input.title)
  if (!title) throw new Error("Title is required")
  if (!isCategoryKey(input.category)) throw new Error("Valid category is required")

  const now = new Date().toISOString()
  const existing = existingId ? posts.find((p) => p.id === existingId) : undefined

  let slug = slugify(clean(input.slug) || title)
  if (!slug) slug = `post-${Date.now()}`
  const baseSlug = slug
  let counter = 2
  while (posts.some((p) => p.slug === slug && p.id !== existingId)) {
    slug = `${baseSlug}-${counter++}`
  }

  const id = existingId ?? `${slug}-${Math.random().toString(36).slice(2, 7)}`

  return {
    id,
    slug,
    title,
    category: input.category,
    organization: clean(input.organization),
    state: clean(input.state) || "All India",
    qualifications: Array.isArray(input.qualifications)
      ? input.qualifications.map(clean).filter(Boolean)
      : [],
    postDate: clean(input.postDate) || now,
    lastDate: clean(input.lastDate) || undefined,
    summary: clean(input.summary) || undefined,
    dates: (input.dates ?? []).filter((r) => clean(r?.label) || clean(r?.value)),
    fees: (input.fees ?? []).filter((r) => clean(r?.category) || clean(r?.amount)),
    ageLimit: (input.ageLimit ?? []).filter((r) => clean(r?.label) || clean(r?.value)),
    vacancies: (input.vacancies ?? []).filter(
      (r) => clean(r?.postName) || clean(r?.total) || clean(r?.qualification)
    ),
    links: (input.links ?? []).filter((r) => clean(r?.label) || clean(r?.url)),
    ageMin: typeof input.ageMin === "number" ? input.ageMin : undefined,
    ageMax: typeof input.ageMax === "number" ? input.ageMax : undefined,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task)
  writeQueue = run.catch(() => undefined)
  return run
}

export async function createPost(input: PostInput): Promise<Post> {
  return enqueue(async () => {
    const posts = await getAllPosts()
    const post = normalizeInput(input, posts)
    await persist(sortPosts([post, ...posts]))
    return post
  })
}

export async function updatePost(id: string, input: PostInput): Promise<Post> {
  return enqueue(async () => {
    const posts = await getAllPosts()
    if (!posts.some((p) => p.id === id)) throw new Error("Post not found")
    const post = normalizeInput(input, posts, id)
    await persist(sortPosts(posts.map((p) => (p.id === id ? post : p))))
    return post
  })
}

export async function deletePost(id: string): Promise<void> {
  return enqueue(async () => {
    const posts = await getAllPosts()
    await persist(posts.filter((p) => p.id !== id))
  })
}
