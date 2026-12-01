import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Building2,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Home,
  KeyRound,
  MapPin,
  Ticket,
  Trophy,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { CATEGORY_MAP } from "@/lib/categories"
import { daysLeft, formatDate, isClosingSoon, isNew } from "@/lib/dates"
import { getPostBySlug, getPostsByCategory } from "@/lib/store"
import { getActiveAffiliateLinks, getSiteSettings } from "@/lib/settings"
import type { LinkKind } from "@/lib/types"
import { PostCard, ClosingSoonBadge, NewBadge } from "@/components/post-card"
import { SaveButton, ShareButtons } from "@/components/post-actions"
import { CategoryIcon } from "@/components/category-icon"
import { AdSlot } from "@/components/ad-slot"
import { AffiliateBox } from "@/components/affiliate-box"
import { CommunityButtons } from "@/components/community-buttons"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return { title: "Post not found" }
  return {
    title: post.title,
    description: post.summary ?? `${post.title} — ${post.organization}`,
  }
}

function safeHref(url: string): string {
  const value = url.trim()
  if (!value) return "#"
  if (/^https?:\/\//i.test(value)) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value
  return `https://${value.replace(/^\/+/, "")}`
}

function linkMeta(kind: LinkKind): { className: string; icon: React.ReactNode } {
  switch (kind) {
    case "apply":
      return {
        className: "bg-brand-orange text-white hover:bg-brand-orange/90",
        icon: <ExternalLink className="size-4" />,
      }
    case "notification":
      return {
        className: "bg-brand-surface text-white hover:bg-brand-surface/90",
        icon: <FileText className="size-4" />,
      }
    case "admit-card":
      return {
        className: "bg-violet-700 text-white hover:bg-violet-700/90",
        icon: <Ticket className="size-4" />,
      }
    case "result":
      return {
        className: "bg-emerald-700 text-white hover:bg-emerald-700/90",
        icon: <Trophy className="size-4" />,
      }
    case "answer-key":
      return {
        className: "bg-amber-600 text-white hover:bg-amber-600/90",
        icon: <KeyRound className="size-4" />,
      }
    case "official":
      return {
        className:
          "border border-brand/30 bg-background text-brand hover:bg-brand-soft",
        icon: <Globe className="size-4" />,
      }
    default:
      return {
        className: "border bg-background text-foreground hover:bg-muted",
        icon: <ExternalLink className="size-4" />,
      }
  }
}

function DataCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-card">
      <h2 className="border-b bg-muted/50 px-4 py-3 text-sm font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const category = CATEGORY_MAP[post.category]
  const related = (await getPostsByCategory(post.category))
    .filter((p) => p.id !== post.id)
    .slice(0, 3)

  const [settings, affiliateLinks] = await Promise.all([
    getSiteSettings(),
    getActiveAffiliateLinks(),
  ])

  const left = daysLeft(post.lastDate)
  const newPost = isNew(post.postDate)
  const closing = isClosingSoon(post.lastDate)

  return (
    <div className="container-page py-5 sm:py-7">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1 hover:text-brand">
          <Home className="size-3.5" />
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={category.href} className="hover:text-brand">
          {category.label}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="max-w-[60%] truncate text-foreground/80">{post.title}</span>
      </nav>

      <article className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className={cn("h-1.5 w-full", category.headerClass)} />
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={category.href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold",
                category.softClass,
                category.textClass
              )}
            >
              <CategoryIcon name={category.icon} className="size-3.5" />
              {category.label}
            </Link>
            {newPost && <NewBadge />}
            {closing && <ClosingSoonBadge />}
            {left !== null && left >= 0 && left <= 10 && (
              <span className="text-xs font-medium text-red-600 dark:text-red-400">
                {left === 0 ? "Last date today" : `${left} day${left === 1 ? "" : "s"} left`}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-xl leading-snug font-extrabold tracking-tight sm:text-2xl md:text-[1.7rem]">
            {post.title}
          </h1>

          <div className="mt-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Building2 className="size-4 shrink-0" />
            {post.organization}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-3.5" />
              Posted {formatDate(post.postDate)}
            </span>
            {post.lastDate && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-3.5" />
                Last date {formatDate(post.lastDate)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {post.state}
            </span>
          </div>

          {post.summary && (
            <p className="mt-4 rounded-xl bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">
              {post.summary}
            </p>
          )}

          <CommunityButtons
            whatsappUrl={settings.whatsappUrl}
            telegramUrl={settings.telegramUrl}
          />

          <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <SaveButton id={post.id} />
            <ShareButtons title={post.title} />
          </div>
        </div>
      </article>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="order-2 space-y-4 lg:order-1">
          {post.dates.length > 0 && (
            <DataCard title="Important Dates">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {post.dates.map((row, i) => (
                    <tr key={i} className={i % 2 ? "bg-muted/20" : undefined}>
                      <td className="w-1/2 px-4 py-2.5 text-muted-foreground">
                        {row.label}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataCard>
          )}

          {post.fees.length > 0 && (
            <DataCard title="Application Fee">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {post.fees.map((row, i) => (
                    <tr key={i} className={i % 2 ? "bg-muted/20" : undefined}>
                      <td className="w-1/2 px-4 py-2.5 text-muted-foreground">
                        {row.category}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{row.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataCard>
          )}

          {post.ageLimit.length > 0 && (
            <DataCard title="Age Limit">
              <table className="w-full text-sm">
                <tbody className="divide-y">
                  {post.ageLimit.map((row, i) => (
                    <tr key={i} className={i % 2 ? "bg-muted/20" : undefined}>
                      <td className="w-1/2 px-4 py-2.5 text-muted-foreground">
                        {row.label}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataCard>
          )}

          <DataCard title="Vacancy & Eligibility Details">
            {post.vacancies.length === 0 ? (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                Vacancy details will be updated soon.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead>
                    <tr className="border-b bg-muted/40 text-left text-[11px] tracking-wide text-muted-foreground uppercase">
                      <th className="px-4 py-2.5 font-semibold">Post Name</th>
                      <th className="px-4 py-2.5 font-semibold">Total</th>
                      <th className="px-4 py-2.5 font-semibold">Qualification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {post.vacancies.map((row, i) => (
                      <tr key={i} className={i % 2 ? "bg-muted/20" : undefined}>
                        <td className="px-4 py-2.5 font-medium">{row.postName}</td>
                        <td className="px-4 py-2.5 font-semibold whitespace-nowrap">
                          {row.total}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {row.qualification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </DataCard>

          <AffiliateBox links={affiliateLinks} />
        </div>

        <aside className="order-1 space-y-4 lg:order-2 lg:sticky lg:top-20 lg:self-start">
          {settings.adsEnabled && (
            <AdSlot
              variant="rectangle"
              client={settings.adsenseClient}
              slotId={settings.adsenseSlot}
            />
          )}

          <section className="overflow-hidden rounded-2xl border-2 border-brand/20 bg-card shadow-sm">
            <div className="bg-brand-surface px-4 py-3">
              <h2 className="text-sm font-bold text-white">Important Links</h2>
              <p className="mt-0.5 text-[11px] text-white/70">
                Official and verified resources
              </p>
            </div>
            <div className="flex flex-col gap-2 p-3">
              {post.links.length === 0 ? (
                <p className="px-1 py-3 text-sm text-muted-foreground">
                  Links will be added soon.
                </p>
              ) : (
                post.links.map((link, i) => {
                  const meta = linkMeta(link.kind)
                  return (
                    <a
                      key={i}
                      href={safeHref(link.url)}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={cn(
                        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
                        meta.className
                      )}
                    >
                      {meta.icon}
                      {link.label}
                    </a>
                  )
                })
              )}
            </div>
            <p className="border-t px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
              Always verify details on the official website before applying.
              ExamMitra is not responsible for any changes by the conducting
              body.
            </p>
          </section>

          <section className="rounded-2xl border bg-card p-4">
            <h2 className="text-sm font-bold">Share this post</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Help a friend who needs this.
            </p>
            <ShareButtons title={post.title} className="mt-3" />
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">More in {category.label}</h2>
            <Link
              href={category.href}
              className="text-sm font-semibold text-brand hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PostCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
