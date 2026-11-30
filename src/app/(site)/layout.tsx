import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { MobileStickyAd } from "@/components/mobile-sticky-ad"
import { ChatWidget } from "@/components/chat-widget"
import { getSiteSettings } from "@/lib/settings"

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSiteSettings()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {settings.adsEnabled && (
        <MobileStickyAd
          client={settings.adsenseClient}
          slotId={settings.adsenseSlot}
        />
      )}
      <ChatWidget />
    </div>
  )
}
