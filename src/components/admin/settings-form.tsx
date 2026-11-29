"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import type { AffiliateLink, SiteSettings } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

type LinkDraft = {
  id: string
  title: string
  url: string
  description: string
  badge: string
  active: boolean
}

const inputClass = "h-10"

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function toDraft(link: AffiliateLink): LinkDraft {
  return {
    id: link.id,
    title: link.title,
    url: link.url,
    description: link.description,
    badge: link.badge,
    active: link.active,
  }
}

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold sm:text-base">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  hint?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs font-semibold">
        {label}
      </Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function SettingsForm({
  initialSettings,
  initialLinks,
}: {
  initialSettings: SiteSettings
  initialLinks: AffiliateLink[]
}) {
  const router = useRouter()
  const [settings, setSettings] = React.useState<SiteSettings>(initialSettings)
  const [links, setLinks] = React.useState<LinkDraft[]>(() =>
    initialLinks.map(toDraft)
  )
  const [saving, setSaving] = React.useState(false)

  function setSetting<K extends keyof SiteSettings>(
    key: K,
    value: SiteSettings[K]
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function updateLink(index: number, patch: Partial<LinkDraft>) {
    setLinks((prev) =>
      prev.map((link, i) => (i === index ? { ...link, ...patch } : link))
    )
  }

  function addLink() {
    setLinks((prev) => [
      ...prev,
      {
        id: newId(),
        title: "",
        url: "",
        description: "",
        badge: "",
        active: true,
      },
    ])
  }

  function removeLink(index: number) {
    setLinks((prev) => prev.filter((_, i) => i !== index))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    const incomplete = links.some(
      (link) => Boolean(link.title.trim()) !== Boolean(link.url.trim())
    )
    if (incomplete) {
      toast.error("Each recommendation needs both a title and a URL.")
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings,
          affiliateLinks: links
            .filter((link) => link.title.trim() && link.url.trim())
            .map((link, index) => ({ ...link, position: index })),
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error ?? "Could not save settings")
        return
      }

      const data = (await res.json()) as {
        settings: SiteSettings
        affiliateLinks: AffiliateLink[]
      }
      setSettings(data.settings)
      setLinks(data.affiliateLinks.map(toDraft))
      toast.success("Settings saved")
      router.refresh()
    } catch {
      toast.error("Could not save settings")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Section
        title="Community Channels"
        description="Shown as buttons below the header on every job page. Leave blank to hide a button."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="WhatsApp Channel URL"
            htmlFor="whatsappUrl"
            hint="e.g. https://whatsapp.com/channel/…"
          >
            <Input
              id="whatsappUrl"
              type="url"
              inputMode="url"
              value={settings.whatsappUrl}
              onChange={(e) => setSetting("whatsappUrl", e.target.value)}
              placeholder="https://whatsapp.com/channel/…"
              className={inputClass}
            />
          </Field>
          <Field
            label="Telegram URL"
            htmlFor="telegramUrl"
            hint="e.g. https://t.me/…"
          >
            <Input
              id="telegramUrl"
              type="url"
              inputMode="url"
              value={settings.telegramUrl}
              onChange={(e) => setSetting("telegramUrl", e.target.value)}
              placeholder="https://t.me/…"
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Advertisements"
        description="Placements appear on the homepage, job pages and as a mobile banner."
      >
        <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 px-3 py-2.5">
          <div>
            <p className="text-sm font-semibold">Show ad slots</p>
            <p className="text-[11px] text-muted-foreground">
              Turn off to hide every ad placement across the site.
            </p>
          </div>
          <Switch
            checked={settings.adsEnabled}
            onCheckedChange={(checked) => setSetting("adsEnabled", checked)}
            aria-label="Show ad slots"
          />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            label="Google AdSense Publisher ID (optional)"
            htmlFor="adsenseClient"
            hint="Leave blank to show clearly labeled placeholders."
          >
            <Input
              id="adsenseClient"
              value={settings.adsenseClient}
              onChange={(e) => setSetting("adsenseClient", e.target.value)}
              placeholder="ca-pub-0000000000000000"
              className={inputClass}
            />
          </Field>
          <Field
            label="AdSense Slot ID (optional)"
            htmlFor="adsenseSlot"
            hint="Needed with the publisher ID to serve real responsive units."
          >
            <Input
              id="adsenseSlot"
              value={settings.adsenseSlot}
              onChange={(e) => setSetting("adsenseSlot", e.target.value)}
              placeholder="1234567890"
              inputMode="numeric"
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Recommended Books & Mock Tests"
        description="Affiliate cards shown on every job page. Drag-free: order follows this list."
        action={
          <Button type="button" variant="outline" size="sm" onClick={addLink}>
            <Plus className="size-4" />
            Add link
          </Button>
        }
      >
        {links.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/20 px-4 py-8 text-center">
            <p className="text-sm font-medium">No recommendations yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Add your first book, test series or course link.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addLink}
              className="mt-3"
            >
              <Plus className="size-4" />
              Add link
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((link, index) => (
              <div
                key={link.id}
                className="rounded-xl border bg-background p-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Link {index + 1}
                  </p>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <Switch
                        size="sm"
                        checked={link.active}
                        onCheckedChange={(checked) =>
                          updateLink(index, { active: checked })
                        }
                        aria-label={`Show link ${index + 1}`}
                      />
                      Visible
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeLink(index)}
                      className="text-muted-foreground hover:text-red-600"
                      aria-label={`Remove link ${index + 1}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    value={link.title}
                    onChange={(e) =>
                      updateLink(index, { title: e.target.value })
                    }
                    placeholder="Title (e.g. SSC CGL Previous Year Papers)"
                    className={inputClass}
                    aria-label={`Link ${index + 1} title`}
                  />
                  <Input
                    value={link.url}
                    onChange={(e) => updateLink(index, { url: e.target.value })}
                    placeholder="https://…"
                    inputMode="url"
                    className={inputClass}
                    aria-label={`Link ${index + 1} URL`}
                  />
                  <Textarea
                    value={link.description}
                    onChange={(e) =>
                      updateLink(index, { description: e.target.value })
                    }
                    placeholder="Short description (optional)"
                    rows={2}
                    aria-label={`Link ${index + 1} description`}
                  />
                  <Input
                    value={link.badge}
                    onChange={(e) =>
                      updateLink(index, { badge: e.target.value })
                    }
                    placeholder="Badge (e.g. Best seller)"
                    className={inputClass}
                    aria-label={`Link ${index + 1} badge`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-end gap-2 border-t bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-4">
        <Button
          type="submit"
          disabled={saving}
          className="bg-brand-orange text-white hover:bg-brand-orange/90"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  )
}
