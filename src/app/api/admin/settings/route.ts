import { NextResponse } from "next/server"

import { isAdmin } from "@/lib/auth"
import {
  getAffiliateLinks,
  getSiteSettings,
  saveAffiliateLinks,
  updateSiteSettings,
} from "@/lib/settings"
import type { AffiliateLinkInput, SiteSettings } from "@/lib/types"

export const runtime = "nodejs"

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [settings, affiliateLinks] = await Promise.all([
    getSiteSettings(),
    getAffiliateLinks(),
  ])

  return NextResponse.json({ settings, affiliateLinks })
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { settings?: Partial<SiteSettings>; affiliateLinks?: AffiliateLinkInput[] }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  try {
    const [settings, affiliateLinks] = await Promise.all([
      updateSiteSettings(body.settings ?? {}),
      saveAffiliateLinks(body.affiliateLinks ?? []),
    ])

    return NextResponse.json({ settings, affiliateLinks })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not save settings. Try again.",
      },
      { status: 400 }
    )
  }
}
