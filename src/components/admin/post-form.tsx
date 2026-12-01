"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import {
  CATEGORIES,
  QUALIFICATIONS,
  STATES,
} from "@/lib/categories"
import type {
  CategoryKey,
  FeeRow,
  LinkKind,
  Post,
  PostLink,
  TableRow,
  VacancyRow,
} from "@/lib/types"
import type { AutofillResult } from "@/lib/ai/autofill"
import { AiAutofill } from "@/components/admin/ai-autofill"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type FormState = {
  title: string
  slug: string
  category: CategoryKey
  organization: string
  state: string
  qualifications: string[]
  postDate: string
  lastDate: string
  summary: string
  ageMin: string
  ageMax: string
  dates: TableRow[]
  fees: FeeRow[]
  ageLimit: TableRow[]
  vacancies: VacancyRow[]
  links: LinkRow[]
}

type LinkRow = PostLink & { key: string }

function newRowKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function withKeys(links: PostLink[]): LinkRow[] {
  return links.map((link) => ({ ...link, key: newRowKey() }))
}

export function normalizeLinkUrl(raw: string): string {
  const value = raw.trim()
  if (!value) return ""
  if (/^https?:\/\//i.test(value)) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value
  return `https://${value.replace(/^\/+/, "")}`
}

export function isValidLinkUrl(raw: string): boolean {
  const value = normalizeLinkUrl(raw)
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function toDateInput(value?: string): string {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ""
  return d.toISOString().slice(0, 10)
}

function todayInput(): string {
  const d = new Date()
  const offset = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - offset).toISOString().slice(0, 10)
}

function resolvePostDate(value: string): string {
  if (!value) return new Date().toISOString()
  if (value === todayInput()) return new Date().toISOString()
  return `${value}T00:00:00.000Z`
}

function initialState(post?: Post): FormState {
  if (post) {
    return {
      title: post.title,
      slug: post.slug,
      category: post.category,
      organization: post.organization,
      state: post.state,
      qualifications: [...post.qualifications],
      postDate: toDateInput(post.postDate),
      lastDate: toDateInput(post.lastDate),
      summary: post.summary ?? "",
      ageMin: post.ageMin != null ? String(post.ageMin) : "",
      ageMax: post.ageMax != null ? String(post.ageMax) : "",
      dates: post.dates.length ? post.dates : [{ label: "", value: "" }],
      fees: post.fees.length ? post.fees : [{ category: "", amount: "" }],
      ageLimit: post.ageLimit.length ? post.ageLimit : [{ label: "", value: "" }],
      vacancies: post.vacancies.length
        ? post.vacancies
        : [{ postName: "", total: "", qualification: "" }],
      links: withKeys(
        post.links.length
          ? post.links
          : [{ label: "", url: "", kind: "official" }]
      ),
    }
  }
  return {
    title: "",
    slug: "",
    category: "latest-jobs",
    organization: "",
    state: "All India",
    qualifications: [],
    postDate: todayInput(),
    lastDate: "",
    summary: "",
    ageMin: "",
    ageMax: "",
    dates: [{ label: "Application Begin", value: "" }],
    fees: [{ category: "General / OBC", amount: "" }],
    ageLimit: [{ label: "Age Limit", value: "" }],
    vacancies: [{ postName: "", total: "", qualification: "" }],
    links: withKeys([
      { label: "Apply Online", url: "", kind: "apply" },
      { label: "Official Website", url: "", kind: "official" },
    ]),
  }
}

const inputClass = "h-10"
const selectClass =
  "h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"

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
  children,
  className,
}: {
  label: string
  htmlFor?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs font-semibold">
        {label}
      </Label>
      {children}
    </div>
  )
}

function RowRemove({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      className="shrink-0 text-muted-foreground hover:text-red-600"
      aria-label="Remove row"
    >
      <Trash2 className="size-4" />
    </Button>
  )
}

const LINK_KINDS: { value: LinkKind; label: string }[] = [
  { value: "apply", label: "Apply Online" },
  { value: "notification", label: "Notification / PDF" },
  { value: "admit-card", label: "Admit Card" },
  { value: "result", label: "Result" },
  { value: "answer-key", label: "Answer Key" },
  { value: "official", label: "Official Website" },
  { value: "other", label: "Other" },
]

export function PostForm({
  post,
  aiConfigured = true,
}: {
  post?: Post
  aiConfigured?: boolean
}) {
  const router = useRouter()
  const [form, setForm] = React.useState<FormState>(() => initialState(post))
  const [saving, setSaving] = React.useState(false)
  const isEdit = Boolean(post)

  const hasExistingData =
    form.title.trim() !== "" ||
    form.dates.some((row) => row.label || row.value) ||
    form.fees.some((row) => row.category || row.amount) ||
    form.vacancies.some((row) => row.postName || row.total)

  function applyAutofill(result: AutofillResult) {
    const { fields, counts } = result
    setForm((prev) => ({
      ...prev,
      title: fields.title || prev.title,
      slug: "",
      organization: fields.organization || prev.organization,
      state: fields.state || prev.state,
      category: fields.category,
      qualifications:
        fields.qualifications.length > 0
          ? fields.qualifications
          : prev.qualifications,
      postDate: fields.postDate || prev.postDate,
      lastDate: fields.lastDate || prev.lastDate,
      summary: fields.summary || prev.summary,
      ageMin:
        fields.ageMin != null ? String(fields.ageMin) : prev.ageMin,
      ageMax:
        fields.ageMax != null ? String(fields.ageMax) : prev.ageMax,
      dates: counts.dates > 0 ? fields.dates : prev.dates,
      fees: counts.fees > 0 ? fields.fees : prev.fees,
      ageLimit: counts.ageLimit > 0 ? fields.ageLimit : prev.ageLimit,
      vacancies: counts.vacancies > 0 ? fields.vacancies : prev.vacancies,
    }))
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function toggleQualification(q: string) {
    setForm((prev) => ({
      ...prev,
      qualifications: prev.qualifications.includes(q)
        ? prev.qualifications.filter((x) => x !== q)
        : [...prev.qualifications, q],
    }))
  }

  function updateRow<T>(
    key: "dates" | "fees" | "ageLimit" | "vacancies" | "links",
    index: number,
    patch: Partial<T>
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((row, i) =>
        i === index ? { ...row, ...patch } : row
      ),
    }))
  }

  function addRow(key: "dates" | "fees" | "ageLimit" | "vacancies" | "links") {
    setForm((prev) => {
      if (key === "links") {
        return {
          ...prev,
          links: [
            ...prev.links,
            { label: "", url: "", kind: "official", key: newRowKey() },
          ],
        }
      }
      const blanks = {
        dates: { label: "", value: "" },
        fees: { category: "", amount: "" },
        ageLimit: { label: "", value: "" },
        vacancies: { postName: "", total: "", qualification: "" },
      }
      return { ...prev, [key]: [...prev[key], blanks[key]] }
    })
  }

  function removeRow(
    key: "dates" | "fees" | "ageLimit" | "vacancies" | "links",
    index: number
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error("Title is required")
      return
    }

    const badLink = form.links.find(
      (link) => link.url.trim() !== "" && !isValidLinkUrl(link.url)
    )
    if (badLink) {
      toast.error(
        `"${badLink.url.trim()}" is not a valid link. Use a full https:// URL.`
      )
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        category: form.category,
        organization: form.organization,
        state: form.state,
        qualifications: form.qualifications,
        postDate: resolvePostDate(form.postDate),
        lastDate: form.lastDate ? `${form.lastDate}T23:59:59.000Z` : undefined,
        summary: form.summary,
        ageMin: form.ageMin ? Number(form.ageMin) : undefined,
        ageMax: form.ageMax ? Number(form.ageMax) : undefined,
        dates: form.dates,
        fees: form.fees,
        ageLimit: form.ageLimit,
        vacancies: form.vacancies,
        links: form.links
          .filter((link) => link.url.trim() !== "")
          .map(({ label, url, kind }) => ({
            label: label.trim(),
            url: normalizeLinkUrl(url),
            kind,
          })),
      }

      const res = await fetch(
        isEdit ? `/api/posts/${encodeURIComponent(post!.id)}` : "/api/posts",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      )

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error ?? "Could not save post")
        return
      }

      toast.success(isEdit ? "Post updated" : "Post created")
      router.push("/admin")
      router.refresh()
    } catch {
      toast.error("Could not save post")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {!isEdit && (
        <AiAutofill
          configured={aiConfigured}
          hasExistingData={hasExistingData}
          onApply={applyAutofill}
        />
      )}

      <form onSubmit={onSubmit} className="space-y-4">
      <Section title="Basic Information" description="Core details shown on the post page.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Post Title *" htmlFor="title" className="sm:col-span-2">
            <Input
              id="title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. SSC CGL 2026 – Combined Graduate Level Examination"
              className={inputClass}
              required
            />
          </Field>
          <Field label="URL Slug" htmlFor="slug" className="sm:col-span-2">
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="Leave blank to auto-generate from title"
              className={inputClass}
            />
          </Field>
          <Field label="Category *" htmlFor="category">
            <select
              id="category"
              value={form.category}
              onChange={(e) => set("category", e.target.value as CategoryKey)}
              className={selectClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Conducting Body" htmlFor="organization">
            <Input
              id="organization"
              value={form.organization}
              onChange={(e) => set("organization", e.target.value)}
              placeholder="e.g. Staff Selection Commission (SSC)"
              className={inputClass}
            />
          </Field>
          <Field label="State" htmlFor="state">
            <select
              id="state"
              value={form.state}
              onChange={(e) => set("state", e.target.value)}
              className={selectClass}
            >
              {STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Post Date" htmlFor="postDate">
            <Input
              id="postDate"
              type="date"
              value={form.postDate}
              onChange={(e) => set("postDate", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Last Date (optional)" htmlFor="lastDate">
            <Input
              id="lastDate"
              type="date"
              value={form.lastDate}
              onChange={(e) => set("lastDate", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Minimum Age" htmlFor="ageMin">
            <Input
              id="ageMin"
              type="number"
              min={0}
              value={form.ageMin}
              onChange={(e) => set("ageMin", e.target.value)}
              placeholder="e.g. 18"
              className={inputClass}
            />
          </Field>
          <Field label="Maximum Age" htmlFor="ageMax">
            <Input
              id="ageMax"
              type="number"
              min={0}
              value={form.ageMax}
              onChange={(e) => set("ageMax", e.target.value)}
              placeholder="e.g. 32"
              className={inputClass}
            />
          </Field>
          <Field label="Short Summary" htmlFor="summary" className="sm:col-span-2">
            <Textarea
              id="summary"
              value={form.summary}
              onChange={(e) => set("summary", e.target.value)}
              placeholder="A short paragraph describing the post."
              rows={3}
            />
          </Field>
        </div>

        <div className="mt-4">
          <Label className="text-xs font-semibold">Qualification Tags</Label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUALIFICATIONS.map((q) => {
              const selected = form.qualifications.includes(q)
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => toggleQualification(q)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-brand bg-brand-surface text-white"
                      : "bg-background text-muted-foreground hover:border-brand/40 hover:text-foreground"
                  )}
                >
                  {q}
                </button>
              )
            })}
          </div>
        </div>
      </Section>

      <Section
        title="Important Dates"
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => addRow("dates")}>
            <Plus className="size-4" />
            Add
          </Button>
        }
      >
        <div className="space-y-2">
          {form.dates.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={row.label}
                onChange={(e) => updateRow<TableRow>("dates", i, { label: e.target.value })}
                placeholder="Label (e.g. Application Begin)"
                className={inputClass}
              />
              <Input
                value={row.value}
                onChange={(e) => updateRow<TableRow>("dates", i, { value: e.target.value })}
                placeholder="Value (e.g. 20 Nov 2026)"
                className={inputClass}
              />
              <RowRemove onClick={() => removeRow("dates", i)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Application Fee"
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => addRow("fees")}>
            <Plus className="size-4" />
            Add
          </Button>
        }
      >
        <div className="space-y-2">
          {form.fees.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={row.category}
                onChange={(e) => updateRow<FeeRow>("fees", i, { category: e.target.value })}
                placeholder="Category (e.g. General / OBC)"
                className={inputClass}
              />
              <Input
                value={row.amount}
                onChange={(e) => updateRow<FeeRow>("fees", i, { amount: e.target.value })}
                placeholder="Amount (e.g. ₹100)"
                className={inputClass}
              />
              <RowRemove onClick={() => removeRow("fees", i)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Age Limit"
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => addRow("ageLimit")}>
            <Plus className="size-4" />
            Add
          </Button>
        }
      >
        <div className="space-y-2">
          {form.ageLimit.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={row.label}
                onChange={(e) => updateRow<TableRow>("ageLimit", i, { label: e.target.value })}
                placeholder="Label (e.g. Minimum Age)"
                className={inputClass}
              />
              <Input
                value={row.value}
                onChange={(e) => updateRow<TableRow>("ageLimit", i, { value: e.target.value })}
                placeholder="Value (e.g. 18 Years)"
                className={inputClass}
              />
              <RowRemove onClick={() => removeRow("ageLimit", i)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Vacancy & Eligibility"
        description="Post-wise vacancy rows."
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => addRow("vacancies")}>
            <Plus className="size-4" />
            Add
          </Button>
        }
      >
        <div className="space-y-2">
          {form.vacancies.map((row, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={row.postName}
                onChange={(e) =>
                  updateRow<VacancyRow>("vacancies", i, { postName: e.target.value })
                }
                placeholder="Post name"
                className={inputClass}
              />
              <Input
                value={row.total}
                onChange={(e) =>
                  updateRow<VacancyRow>("vacancies", i, { total: e.target.value })
                }
                placeholder="Total"
                className={cn(inputClass, "sm:max-w-28")}
              />
              <Input
                value={row.qualification}
                onChange={(e) =>
                  updateRow<VacancyRow>("vacancies", i, { qualification: e.target.value })
                }
                placeholder="Qualification"
                className={inputClass}
              />
              <RowRemove onClick={() => removeRow("vacancies", i)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Important Links"
        description="Apply, notification, result and official URLs."
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => addRow("links")}>
            <Plus className="size-4" />
            Add
          </Button>
        }
      >
        <div className="space-y-2">
          {form.links.map((row, i) => {
            const invalid = row.url.trim() !== "" && !isValidLinkUrl(row.url)
            return (
            <div key={row.key} className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <Input
                value={row.label}
                onChange={(e) =>
                  updateRow<LinkRow>("links", i, { label: e.target.value })
                }
                placeholder="Button label"
                className={cn(inputClass, "sm:max-w-48")}
              />
              <div className="flex-1">
                <Input
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  value={row.url}
                  onChange={(e) =>
                    updateRow<LinkRow>("links", i, { url: e.target.value })
                  }
                  onBlur={(e) =>
                    updateRow<LinkRow>("links", i, {
                      url: normalizeLinkUrl(e.target.value),
                    })
                  }
                  placeholder="https://…"
                  aria-invalid={invalid}
                  aria-label={`Link URL ${i + 1}`}
                  className={cn(
                    inputClass,
                    invalid && "border-red-400 focus:border-red-400 focus:ring-red-400/20"
                  )}
                />
                {invalid && (
                  <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                    Enter a full link, e.g. https://example.com/page
                  </p>
                )}
              </div>
              <select
                value={row.kind}
                onChange={(e) =>
                  updateRow<LinkRow>("links", i, { kind: e.target.value as LinkKind })
                }
                className={cn(selectClass, "sm:max-w-44")}
                aria-label={`Link type ${i + 1}`}
              >
                {LINK_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
              <RowRemove onClick={() => removeRow("links", i)} />
            </div>
            )
          })}
        </div>
      </Section>

      <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-end gap-2 border-t bg-background/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin")}
          disabled={saving}
        >
          Cancel
        </Button>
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
          {isEdit ? "Update Post" : "Create Post"}
        </Button>
      </div>
      </form>
    </div>
  )
}
