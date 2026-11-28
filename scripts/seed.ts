import "dotenv/config"
import { randomUUID } from "crypto"
import { sql } from "drizzle-orm"

import { db } from "../src/lib/db"
import {
  postAgeLimits,
  postDates,
  postFees,
  postLinks,
  posts,
  postVacancies,
} from "../src/lib/schema"
import { buildSeedPosts } from "../src/lib/seed"

async function seed() {
  const [existing] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)

  if ((existing?.count ?? 0) > 0) {
    console.log(
      `Database already has ${existing.count} post(s). Skipping seed so nothing is overwritten.`
    )
    console.log("Delete rows in the posts table first if you want to re-seed.")
    return
  }

  const seedPosts = buildSeedPosts()
  console.log(`Seeding ${seedPosts.length} posts…`)

  await db.transaction(async (tx) => {
    await tx.insert(posts).values(
      seedPosts.map((post) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        category: post.category,
        organization: post.organization,
        state: post.state,
        qualifications: post.qualifications,
        postDate: new Date(post.postDate),
        lastDate: post.lastDate ? new Date(post.lastDate) : null,
        summary: post.summary ?? null,
        ageMin: post.ageMin ?? null,
        ageMax: post.ageMax ?? null,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt),
      }))
    )

    const dateRows = seedPosts.flatMap((post) =>
      post.dates.map((row, i) => ({
        id: randomUUID(),
        postId: post.id,
        label: row.label,
        value: row.value,
        position: i,
      }))
    )
    if (dateRows.length) await tx.insert(postDates).values(dateRows)

    const feeRows = seedPosts.flatMap((post) =>
      post.fees.map((row, i) => ({
        id: randomUUID(),
        postId: post.id,
        category: row.category,
        amount: row.amount,
        position: i,
      }))
    )
    if (feeRows.length) await tx.insert(postFees).values(feeRows)

    const ageRows = seedPosts.flatMap((post) =>
      post.ageLimit.map((row, i) => ({
        id: randomUUID(),
        postId: post.id,
        label: row.label,
        value: row.value,
        position: i,
      }))
    )
    if (ageRows.length) await tx.insert(postAgeLimits).values(ageRows)

    const vacancyRows = seedPosts.flatMap((post) =>
      post.vacancies.map((row, i) => ({
        id: randomUUID(),
        postId: post.id,
        postName: row.postName,
        total: row.total,
        qualification: row.qualification,
        position: i,
      }))
    )
    if (vacancyRows.length) await tx.insert(postVacancies).values(vacancyRows)

    const linkRows = seedPosts.flatMap((post) =>
      post.links.map((row, i) => ({
        id: randomUUID(),
        postId: post.id,
        label: row.label,
        url: row.url,
        kind: row.kind,
        position: i,
      }))
    )
    if (linkRows.length) await tx.insert(postLinks).values(linkRows)
  })

  console.log("Seed complete.")
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error)
    process.exit(1)
  })
