import { randomUUID } from "crypto"
import { asc, eq } from "drizzle-orm"

import { db } from "./db"
import {
  affiliateLinks,
  siteSettings,
  type AffiliateLinkRow,
  type SiteSettingsRow,
} from "./schema"
import type { AffiliateLink, AffiliateLinkInput, SiteSettings } from "./types"

const SETTINGS_ID = "default"

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsappUrl: "",
  telegramUrl: "",
  adsenseClient: "",
  adsenseSlot: "",
  adsEnabled: true,
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeUrl(value: unknown): string {
  const raw = clean(value)
  if (!raw) return ""
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://${raw}`
}

function toSettings(row: SiteSettingsRow | undefined): SiteSettings {
  if (!row) return { ...DEFAULT_SITE_SETTINGS }
  return {
    whatsappUrl: row.whatsappUrl,
    telegramUrl: row.telegramUrl,
    adsenseClient: row.adsenseClient,
    adsenseSlot: row.adsenseSlot,
    adsEnabled: row.adsEnabled,
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, SETTINGS_ID))
    .limit(1)
  return toSettings(row)
}

export async function updateSiteSettings(
  input: Partial<SiteSettings>
): Promise<SiteSettings> {
  const values = {
    whatsappUrl: normalizeUrl(input.whatsappUrl),
    telegramUrl: normalizeUrl(input.telegramUrl),
    adsenseClient: clean(input.adsenseClient),
    adsenseSlot: clean(input.adsenseSlot),
    adsEnabled: input.adsEnabled !== false,
    updatedAt: new Date(),
  }

  const [row] = await db
    .insert(siteSettings)
    .values({ id: SETTINGS_ID, ...values })
    .onConflictDoUpdate({ target: siteSettings.id, set: values })
    .returning()

  return toSettings(row)
}

function toAffiliateLink(row: AffiliateLinkRow): AffiliateLink {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    description: row.description,
    badge: row.badge,
    active: row.active,
    position: row.position,
  }
}

export async function getAffiliateLinks(): Promise<AffiliateLink[]> {
  const rows = await db
    .select()
    .from(affiliateLinks)
    .orderBy(asc(affiliateLinks.position))
  return rows.map(toAffiliateLink)
}

export async function getActiveAffiliateLinks(): Promise<AffiliateLink[]> {
  const all = await getAffiliateLinks()
  return all.filter((link) => link.active && link.url)
}

export async function saveAffiliateLinks(
  inputs: AffiliateLinkInput[]
): Promise<AffiliateLink[]> {
  const cleaned = (inputs ?? [])
    .map((input, index) => ({
      id: clean(input?.id) || randomUUID(),
      title: clean(input?.title),
      url: normalizeUrl(input?.url),
      description: clean(input?.description),
      badge: clean(input?.badge),
      active: input?.active !== false,
      position: index,
    }))
    .filter((row) => row.title && row.url)

  await db.transaction(async (tx) => {
    await tx.delete(affiliateLinks)
    if (cleaned.length > 0) {
      await tx.insert(affiliateLinks).values(cleaned)
    }
  })

  return getAffiliateLinks()
}
