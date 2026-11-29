import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"
import { createInsertSchema, createUpdateSchema } from "drizzle-zod"

export const posts = pgTable(
  "posts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    organization: text("organization").notNull().default(""),
    state: text("state").notNull().default("All India"),
    qualifications: text("qualifications").array().notNull().default([]),
    postDate: timestamp("post_date", { withTimezone: true }).notNull(),
    lastDate: timestamp("last_date", { withTimezone: true }),
    summary: text("summary"),
    ageMin: integer("age_min"),
    ageMax: integer("age_max"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("posts_slug_unique").on(table.slug),
    index("posts_category_idx").on(table.category),
    index("posts_post_date_idx").on(table.postDate),
  ]
)

export const postDates = pgTable(
  "post_dates",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    value: text("value").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("post_dates_post_id_idx").on(table.postId)]
)

export const postFees = pgTable(
  "post_fees",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    amount: text("amount").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("post_fees_post_id_idx").on(table.postId)]
)

export const postAgeLimits = pgTable(
  "post_age_limits",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    value: text("value").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("post_age_limits_post_id_idx").on(table.postId)]
)

export const postVacancies = pgTable(
  "post_vacancies",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    postName: text("post_name").notNull(),
    total: text("total").notNull(),
    qualification: text("qualification").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("post_vacancies_post_id_idx").on(table.postId)]
)

export const postLinks = pgTable(
  "post_links",
  {
    id: text("id").primaryKey(),
    postId: text("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    url: text("url").notNull(),
    kind: text("kind").notNull().default("other"),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("post_links_post_id_idx").on(table.postId)]
)

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey(),
  whatsappUrl: text("whatsapp_url").notNull().default(""),
  telegramUrl: text("telegram_url").notNull().default(""),
  adsenseClient: text("adsense_client").notNull().default(""),
  adsenseSlot: text("adsense_slot").notNull().default(""),
  adsEnabled: boolean("ads_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const affiliateLinks = pgTable(
  "affiliate_links",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    description: text("description").notNull().default(""),
    badge: text("badge").notNull().default(""),
    active: boolean("active").notNull().default(true),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("affiliate_links_position_idx").on(table.position)]
)

export const postsRelations = relations(posts, ({ many }) => ({
  dates: many(postDates),
  fees: many(postFees),
  ageLimits: many(postAgeLimits),
  vacancies: many(postVacancies),
  links: many(postLinks),
}))

export const postDatesRelations = relations(postDates, ({ one }) => ({
  post: one(posts, {
    fields: [postDates.postId],
    references: [posts.id],
  }),
}))

export const postFeesRelations = relations(postFees, ({ one }) => ({
  post: one(posts, {
    fields: [postFees.postId],
    references: [posts.id],
  }),
}))

export const postAgeLimitsRelations = relations(postAgeLimits, ({ one }) => ({
  post: one(posts, {
    fields: [postAgeLimits.postId],
    references: [posts.id],
  }),
}))

export const postVacanciesRelations = relations(postVacancies, ({ one }) => ({
  post: one(posts, {
    fields: [postVacancies.postId],
    references: [posts.id],
  }),
}))

export const postLinksRelations = relations(postLinks, ({ one }) => ({
  post: one(posts, {
    fields: [postLinks.postId],
    references: [posts.id],
  }),
}))

export type PostRow = typeof posts.$inferSelect
export type NewPostRow = typeof posts.$inferInsert
export type PostDateRow = typeof postDates.$inferSelect
export type NewPostDateRow = typeof postDates.$inferInsert
export type PostFeeRow = typeof postFees.$inferSelect
export type PostLinkRow = typeof postLinks.$inferSelect
export type SiteSettingsRow = typeof siteSettings.$inferSelect
export type AffiliateLinkRow = typeof affiliateLinks.$inferSelect

export const insertPostSchema = createInsertSchema(posts)
export const updatePostSchema = createUpdateSchema(posts)
