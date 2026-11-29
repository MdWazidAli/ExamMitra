import { isAdmin } from "@/lib/auth"
import { getAffiliateLinks, getSiteSettings } from "@/lib/settings"
import { AdminHeader } from "@/components/admin/admin-header"
import { AdminLogin } from "@/components/admin/admin-login"
import { SettingsForm } from "@/components/admin/settings-form"

export const dynamic = "force-dynamic"

export default async function AdminSettingsPage() {
  if (!(await isAdmin())) return <AdminLogin />

  const [settings, affiliateLinks] = await Promise.all([
    getSiteSettings(),
    getAffiliateLinks(),
  ])

  return (
    <div>
      <AdminHeader
        title="Monetization & Community"
        subtitle="Ads, community channels and recommended links shown on the site."
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <SettingsForm
          initialSettings={settings}
          initialLinks={affiliateLinks}
        />
      </div>
    </div>
  )
}
