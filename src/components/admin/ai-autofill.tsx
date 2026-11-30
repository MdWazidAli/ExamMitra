"use client"

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import type { AutofillLanguage, AutofillResult } from "@/lib/ai/autofill"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

const MAX_TEXT = 200000

type Props = {
  configured: boolean
  hasExistingData: boolean
  onApply: (result: AutofillResult) => void
}

export function AiAutofill({ configured, hasExistingData, onApply }: Props) {
  const [text, setText] = React.useState("")
  const [language, setLanguage] = React.useState<AutofillLanguage>("hinglish")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")
  const [errorCode, setErrorCode] = React.useState("")
  const [result, setResult] = React.useState<AutofillResult | null>(null)
  const resultRef = React.useRef<HTMLDivElement>(null)

  const tooShort = text.trim().length < 30
  const tooLong = text.length > MAX_TEXT

  async function run() {
    setError("")
    setErrorCode("")
    setResult(null)
    setLoading(true)
    try {
      const res = await fetch("/api/admin/ai/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        error?: string
        code?: string
        message?: string
      }

      if (!res.ok) {
        setError(
          data.error ??
            data.message ??
            `Could not read the notification (HTTP ${res.status}). Try again.`
        )
        setErrorCode(data.code ?? `http_${res.status}`)
        return
      }

      const parsed = data as AutofillResult
      onApply(parsed)
      setResult(parsed)
      toast.success("Form auto-filled — review before publishing")
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      })
    } catch {
      setError("Network error. Check your connection and try again.")
      setErrorCode("network")
    } finally {
      setLoading(false)
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading || tooShort || tooLong) return
    if (hasExistingData) {
      const ok = window.confirm(
        "This will replace the title, dates, fees, age limit and vacancies already in the form. Your links stay untouched. Continue?"
      )
      if (!ok) return
    }
    void run()
  }

  const filledChips = result
    ? [
        ["Title", 1],
        ["Dates", result.counts.dates],
        ["Fees", result.counts.fees],
        ["Age limit", result.counts.ageLimit],
        ["Vacancies", result.counts.vacancies],
        ["Qualifications", result.counts.qualifications],
      ].filter(([, count]) => Number(count) > 0) as [string, number][]
    : []

  return (
    <section className="overflow-hidden rounded-2xl border-2 border-brand-orange/30 bg-gradient-to-br from-brand-orange/5 via-card to-card shadow-sm">
      <div className="flex items-start gap-3 border-b border-brand-orange/20 px-4 py-3.5 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-orange text-white shadow-sm">
          <Sparkles className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-bold sm:text-base">AI Smart Auto-Fill</h2>
            <span className="rounded-full bg-brand-orange/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand-orange uppercase">
              Beta
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Paste raw text from any job notification. We&apos;ll fill the title,
            dates, fees, age limit, vacancies and write a summary. You verify, add
            links, then publish.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="px-4 py-4 sm:px-5">
        {!configured && (
          <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-300/60 bg-amber-50 px-3 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="mt-1 space-y-1">
              <p>
                AI auto-fill needs a Gemini API key. Add{" "}
                <code className="rounded bg-amber-500/15 px-1 py-0.5 font-mono text-[11px]">
                  GEMINI_API_KEY
                </code>{" "}
                and{" "}
                <code className="rounded bg-amber-500/15 px-1 py-0.5 font-mono text-[11px]">
                  GEMINI_MODEL
                </code>{" "}
                to your environment variables, then restart or redeploy.
              </p>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/70">
                On Vercel: Project → Settings → Environment Variables → add both
                for Production (and Preview) → Redeploy. Locally, add them to{" "}
                <code className="font-mono text-[11px]">.env</code>. Everything
                else works without them.
              </p>
            </div>
          </div>
        )}

        <Label htmlFor="ai-source-text" className="text-xs font-semibold">
          Notification text
        </Label>
        <Textarea
          id="ai-source-text"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (error) {
              setError("")
              setErrorCode("")
            }
          }}
          placeholder={`Paste the notification here, for example:\n\nSSC CGL 2026\nApplication Begin: 20/11/2026\nLast Date: 02/12/2026\nFee: General ₹100, SC/ST ₹0\nAge: 18-32 years\nPosts: Assistant Section Officer - 3682 - Graduate ...`}
          rows={6}
          maxLength={MAX_TEXT}
          disabled={loading}
          className="mt-1.5 resize-y font-mono text-xs leading-relaxed"
          aria-describedby="ai-source-help"
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          <p id="ai-source-help" className="text-[11px] text-muted-foreground">
            English or Hindi text both work. Minimum 30 characters.
          </p>
          <span
            className={cn(
              "shrink-0 text-[11px] tabular-nums",
              tooLong ? "font-semibold text-red-600 dark:text-red-400" : "text-muted-foreground"
            )}
          >
            {text.length.toLocaleString("en-IN")} / {MAX_TEXT.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex rounded-lg border bg-background p-0.5"
            role="group"
            aria-label="Summary language"
          >
            {(
              [
                ["hinglish", "Hinglish"],
                ["english", "English"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setLanguage(value)}
                aria-pressed={language === value}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  language === value
                    ? "bg-brand-surface text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {text.length > 0 && !loading && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setText("")
                  setError("")
                  setErrorCode("")
                  setResult(null)
                }}
                className="text-muted-foreground"
              >
                <X className="size-4" />
                Clear
              </Button>
            )}
            <Button
              type="submit"
              disabled={loading || tooShort || tooLong || !configured}
              className="w-full bg-brand-orange text-white hover:bg-brand-orange/90 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Reading notification…
                </>
              ) : (
                <>
                  <Wand2 className="size-4" />
                  Auto-Fill Form
                </>
              )}
            </Button>
          </div>
        </div>

        <div aria-live="polite">
          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold">Auto-fill failed</p>
                <p className="mt-0.5 leading-relaxed break-words">{error}</p>
                {errorCode && (
                  <p className="mt-1 font-mono text-[10px] text-red-600/80 dark:text-red-400/80">
                    Error code: {errorCode}
                  </p>
                )}
              </div>
            </div>
          )}

          {result && (
            <div
              ref={resultRef}
              className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 dark:border-emerald-500/30 dark:bg-emerald-500/10"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="size-4" />
                Filled into the form below
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {filledChips.map(([label, count]) => (
                  <span
                    key={label}
                    className="rounded-md bg-white/70 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 ring-1 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-400/20"
                  >
                    {label}
                    {label !== "Title" ? ` · ${count}` : ""}
                  </span>
                ))}
              </div>
              {result.warnings.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-emerald-600/15 pt-2 text-[11px] text-amber-800 dark:text-amber-300">
                  {result.warnings.map((warning) => (
                    <li key={warning} className="flex items-start gap-1.5">
                      <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                      {warning}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-[11px] text-muted-foreground">
                Always verify against the official notification, then paste your
                official links below.
              </p>
            </div>
          )}
        </div>
      </form>
    </section>
  )
}
