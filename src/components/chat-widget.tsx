"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, Bot, Loader2, Send, X } from "lucide-react"

import { cn } from "@/lib/utils"

const MAX_MESSAGE = 300

type AssistantMessage = {
  id: string
  role: "assistant"
  text: string
  disclaimer?: string
  link?: { label: string; href: string }
  tone?: "normal" | "error"
}

type UserMessage = {
  id: string
  role: "user"
  text: string
}

type Message = AssistantMessage | UserMessage

const WELCOME: AssistantMessage = {
  id: "welcome",
  role: "assistant",
  text: "Namaste! Main ExamMitra Sahayak hoon. Jobs, admit card, result, dates aur fees ke baare mein poochhiye.",
}

const SUGGESTIONS = [
  "Kaunsi nayi jobs aayi hain?",
  "Latest result kab aaya?",
  "Admit card kab release hoga?",
]

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function ChatWidget() {
  const [open, setOpen] = React.useState(false)
  const [messages, setMessages] = React.useState<Message[]>([WELCOME])
  const [input, setInput] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const panelRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const node = scrollRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, sending, open])

  React.useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  const remaining = MAX_MESSAGE - input.length

  async function send(text: string) {
    const trimmed = text.trim().slice(0, MAX_MESSAGE)
    if (!trimmed || sending) return

    setMessages((prev) => [...prev, { id: uid(), role: "user", text: trimmed }])
    setInput("")
    setSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        answer?: string
        disclaimer?: string
        link?: { label: string; href: string }
        message?: string
      }

      const answer = data.answer

      if (!res.ok || !answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: uid(),
            role: "assistant",
            tone: "error",
            text: data.message ?? "Abhi bot vyast hai, thodi der baad try karein.",
          },
        ])
        return
      }

      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          text: answer,
          disclaimer: data.disclaimer,
          link: data.link,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          tone: "error",
          text: "Abhi bot vyast hai, thodi der baad try karein.",
        },
      ])
    } finally {
      setSending(false)
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    void send(input)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close ExamMitra Sahayak" : "Open ExamMitra Sahayak"}
        aria-expanded={open}
        className={cn(
          "fixed right-4 bottom-24 z-50 grid size-14 place-items-center rounded-full bg-brand-surface text-white shadow-lg shadow-black/25 transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:outline-none md:right-6 md:bottom-6",
          open && "hidden"
        )}
      >
        <Bot className="size-6" />
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="ExamMitra Sahayak chat"
          className="fixed right-3 bottom-3 z-50 flex h-[min(560px,80vh)] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-black/30 sm:right-6 sm:bottom-6"
        >
          <div className="flex items-start justify-between gap-3 bg-brand-surface px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-white/15">
                <Bot className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">ExamMitra Sahayak</p>
                <p className="text-[11px] text-white/70">
                  Jobs, dates aur fees ke baare mein poochhiye
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid size-8 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-3 py-4"
            aria-live="polite"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand-surface px-3.5 py-2 text-sm leading-relaxed text-white">
                    {message.text}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex justify-start">
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed",
                      message.tone === "error"
                        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                        : "bg-muted/60 text-foreground"
                    )}
                  >
                    <p>{message.text}</p>
                    {message.link && (
                      <Link
                        href={message.link.href}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-surface px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-surface/90"
                      >
                        {message.link.label}
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    )}
                    {message.disclaimer && (
                      <p className="mt-2 border-t pt-2 text-[11px] leading-relaxed text-muted-foreground">
                        {message.disclaimer}
                      </p>
                    )}
                  </div>
                </div>
              )
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-muted/60 px-3.5 py-3">
                  <span className="sr-only">Sahayak is typing</span>
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.2s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.1s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" />
                </div>
              </div>
            )}

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void send(suggestion)}
                    className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand/40 hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="border-t bg-background px-3 py-2.5"
            style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value.slice(0, MAX_MESSAGE))
                }
                maxLength={MAX_MESSAGE}
                placeholder="Apna sawaal likhein…"
                aria-label="Apna sawaal likhein"
                disabled={sending}
                className="h-10 min-w-0 flex-1 rounded-xl border bg-card px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-orange text-white transition-colors hover:bg-brand-orange/90 disabled:pointer-events-none disabled:opacity-50"
              >
                {sending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </button>
            </div>
            <p
              className={cn(
                "mt-1 px-1 text-[10px]",
                remaining <= 30
                  ? "text-brand-orange"
                  : "text-muted-foreground"
              )}
            >
              {remaining} characters left
            </p>
          </form>
        </div>
      )}
    </>
  )
}
