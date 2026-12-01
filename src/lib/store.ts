import { randomUUID } from "crypto"
import { asc, desc, eq, inArray } from "drizzle-orm"

import { db } from "./db"
import {
  postAgeLimits,
  postDates,
  postFees,
  postLinks,
  posts,
  postVacancies,
  type PostRow,
} from "./schema"
import { isCategoryKey } from "./categories"
import type {
  FeeRow,
  Post,
  PostInput,
  PostLink,
  SearchItem,
  TableRow,
  VacancyRow,
} from "./types"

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

function toDate(value: string | undefined): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

type Children = {
  dates: TableRow[]
  fees: FeeRow[]
  ageLimit: TableRow[]
  vacancies: VacancyRow[]
  links: PostLink[]
}

function emptyChildren(): Children {
  return { dates: [], fees: [], ageLimit: [], vacancies: [], links: [] }
}

function toPost(row: PostRow, children: Children): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category as Post["category"],
    organization: row.organization,
    state: row.state,
    qualifications: row.qualifications ?? [],
    postDate: row.postDate.toISOString(),
    lastDate: row.lastDate ? row.lastDate.toISOString() : undefined,
    summary: row.summary ?? undefined,
    dates: children.dates,
    fees: children.fees,
    ageLimit: children.ageLimit,
    vacancies: children.vacancies,
    links: children.links,
    ageMin: row.ageMin ?? undefined,
    ageMax: row.ageMax ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

async function loadPosts(where?: {
  id?: string
  slug?: string
  category?: string
}): Promise<Post[]> {
  const rows = await db
    .select()
    .from(posts)
    .where(
      where?.id
        ? eq(posts.id, where.id)
        : where?.slug
          ? eq(posts.slug, where.slug)
          : where?.category
            ? eq(posts.category, where.category)
            : undefined
    )
    .orderBy(desc(posts.postDate), desc(posts.createdAt))

  if (rows.length === 0) return []

  const ids = rows.map((row) => row.id)

  const [dateRows, feeRows, ageRows, vacancyRows, linkRows] = await Promise.all([
    db.select().from(postDates).where(inArray(postDates.postId, ids)).orderBy(asc(postDates.position)),
    db.select().from(postFees).where(inArray(postFees.postId, ids)).orderBy(asc(postFees.position)),
    db.select().from(postAgeLimits).where(inArray(postAgeLimits.postId, ids)).orderBy(asc(postAgeLimits.position)),
    db.select().from(postVacancies).where(inArray(postVacancies.postId, ids)).orderBy(asc(postVacancies.position)),
    db.select().from(postLinks).where(inArray(postLinks.postId, ids)).orderBy(asc(postLinks.position)),
  ])

  const byPost = new Map<string, Children>()
  for (const id of ids) byPost.set(id, emptyChildren())

  for (const row of dateRows) {
    byPost.get(row.postId)?.dates.push({ label: row.label, value: row.value })
  }
  for (const row of feeRows) {
    byPost.get(row.postId)?.fees.push({ category: row.category, amount: row.amount })
  }
  for (const row of ageRows) {
    byPost.get(row.postId)?.ageLimit.push({ label: row.label, value: row.value })
  }
  for (const row of vacancyRows) {
    byPost.get(row.postId)?.vacancies.push({
      postName: row.postName,
      total: row.total,
      qualification: row.qualification,
    })
  }
  for (const row of linkRows) {
    byPost.get(row.postId)?.links.push({
      label: row.label,
      url: row.url,
      kind: row.kind as PostLink["kind"],
    })
  }

  return rows.map((row) => toPost(row, byPost.get(row.id) ?? emptyChildren()))
}

export async function getAllPosts(): Promise<Post[]> {
  return loadPosts()
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  return loadPosts({ category })
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const [post] = await loadPosts({ slug })
  return post ?? null
}

export async function getPostById(id: string): Promise<Post | null> {
  const [post] = await loadPosts({ id })
  return post ?? null
}

export async function getSearchIndex(): Promise<SearchItem[]> {
  const all = await getAllPosts()
  return all.map((p) => ({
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

const LINK_KINDS = new Set([
  "apply",
  "notification",
  "admit-card",
  "result",
  "answer-key",
  "official",
  "other",
])

export function normalizeLinkUrl(value: unknown): string {
  const raw = clean(value)
  if (!raw) return ""
  if (/^https?:\/\//i.test(raw)) return raw
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return raw
  return `https://${raw.replace(/^\/+/, "")}`
}

function labelFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function normalizeLinks(input: PostInput["links"]): PostLink[] {
  return (Array.isArray(input) ? input : [])
    .map((row) => {
      const url = normalizeLinkUrl(row?.url)
      const label = clean(row?.label)
      const kind = clean(row?.kind)
      return {
        url,
        label,
        kind: (LINK_KINDS.has(kind) ? kind : "official") as PostLink["kind"],
      }
    })
    .filter((row) => row.url)
    .map((row) => ({
      ...row,
      label: row.label || labelFromUrl(row.url),
    }))
}

function normalizeInput(
  input: PostInput,
  existing?: PostRow
): {
  row: typeof posts.$inferInsert
  children: Children
} {
  const title = clean(input.title)
  if (!title) throw new Error("Title is required")
  if (!isCategoryKey(input.category)) throw new Error("Valid category is required")

  const now = new Date()
  let slug = slugify(clean(input.slug) || title)
  if (!slug) slug = `post-${Date.now()}`

  return {
    row: {
      id: existing?.id ?? `${slug}-${randomUUID().slice(0, 5)}`,
      slug,
      title,
      category: input.category,
      organization: clean(input.organization),
      state: clean(input.state) || "All India",
      qualifications: Array.isArray(input.qualifications)
        ? input.qualifications.map(clean).filter(Boolean)
        : [],
      postDate: toDate(clean(input.postDate)) ?? now,
      lastDate: toDate(clean(input.lastDate)),
      summary: clean(input.summary) || null,
      ageMin: typeof input.ageMin === "number" ? input.ageMin : null,
      ageMax: typeof input.ageMax === "number" ? input.ageMax : null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    },
    children: {
      dates: (input.dates ?? []).filter((r) => clean(r?.label) || clean(r?.value)),
      fees: (input.fees ?? []).filter((r) => clean(r?.category) || clean(r?.amount)),
      ageLimit: (input.ageLimit ?? []).filter((r) => clean(r?.label) || clean(r?.value)),
      vacancies: (input.vacancies ?? []).filter(
        (r) => clean(r?.postName) || clean(r?.total) || clean(r?.qualification)
      ),
      links: normalizeLinks(input.links),
    },
  }
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
type Executor = typeof db | Tx

async function insertChildren(
  exec: Executor,
  postId: string,
  children: Children
): Promise<void> {
  if (children.dates.length) {
    await exec.insert(postDates).values(
      children.dates.map((row, i) => ({
        id: randomUUID(),
        postId,
        label: row.label,
        value: row.value,
        position: i,
      }))
    )
  }
  if (children.fees.length) {
    await exec.insert(postFees).values(
      children.fees.map((row, i) => ({
        id: randomUUID(),
        postId,
        category: row.category,
        amount: row.amount,
        position: i,
      }))
    )
  }
  if (children.ageLimit.length) {
    await exec.insert(postAgeLimits).values(
      children.ageLimit.map((row, i) => ({
        id: randomUUID(),
        postId,
        label: row.label,
        value: row.value,
        position: i,
      }))
    )
  }
  if (children.vacancies.length) {
    await exec.insert(postVacancies).values(
      children.vacancies.map((row, i) => ({
        id: randomUUID(),
        postId,
        postName: row.postName,
        total: row.total,
        qualification: row.qualification,
        position: i,
      }))
    )
  }
  if (children.links.length) {
    await exec.insert(postLinks).values(
      children.links.map((row, i) => ({
        id: randomUUID(),
        postId,
        label: row.label,
        url: row.url,
        kind: row.kind,
        position: i,
      }))
    )
  }
}

async function clearChildren(exec: Executor, postId: string): Promise<void> {
  await exec.delete(postDates).where(eq(postDates.postId, postId))
  await exec.delete(postFees).where(eq(postFees.postId, postId))
  await exec.delete(postAgeLimits).where(eq(postAgeLimits.postId, postId))
  await exec.delete(postVacancies).where(eq(postVacancies.postId, postId))
  await exec.delete(postLinks).where(eq(postLinks.postId, postId))
}

async function uniqueSlug(slug: string, ignoreId?: string): Promise<string> {
  let candidate = slug
  let counter = 2
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [existing] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.slug, candidate))
      .limit(1)
    if (!existing || existing.id === ignoreId) return candidate
    candidate = `${slug}-${counter++}`
  }
}

export async function createPost(input: PostInput): Promise<Post> {
  const { row, children } = normalizeInput(input)
  row.slug = await uniqueSlug(row.slug)
  row.id = `${row.slug}-${randomUUID().slice(0, 5)}`

  await db.transaction(async (tx) => {
    await tx.insert(posts).values(row)
    await insertChildren(tx, row.id, children)
  })

  const created = await getPostById(row.id)
  if (!created) throw new Error("Could not load the created post")
  return created
}

export async function updatePost(id: string, input: PostInput): Promise<Post> {
  const [existing] = await db.select().from(posts).where(eq(posts.id, id)).limit(1)
  if (!existing) throw new Error("Post not found")

  const { row, children } = normalizeInput(input, existing)
  row.slug = await uniqueSlug(row.slug, id)
  row.id = id

  await db.transaction(async (tx) => {
    await tx
      .update(posts)
      .set({
        slug: row.slug,
        title: row.title,
        category: row.category,
        organization: row.organization,
        state: row.state,
        qualifications: row.qualifications,
        postDate: row.postDate,
        lastDate: row.lastDate,
        summary: row.summary,
        ageMin: row.ageMin,
        ageMax: row.ageMax,
        updatedAt: row.updatedAt,
      })
      .where(eq(posts.id, id))

    await clearChildren(tx, id)
    await insertChildren(tx, id, children)
  })

  const updated = await getPostById(id)
  if (!updated) throw new Error("Could not load the updated post")
  return updated
}

export async function deletePost(id: string): Promise<void> {
  await db.delete(posts).where(eq(posts.id, id))
}
