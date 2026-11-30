import { createHash } from "crypto"
import { z } from "zod"

import { getAllPosts } from "@/lib/store"
import type { Post } from "@/lib/types"

export const CHAT_MAX_MESSAGE = 300
export const CHAT_RATE_LIMIT = 10
export const CHAT_WINDOW_MS = 60 * 60 * 1000

export const CHAT_DISCLAIMER =
  "Apply karne se pehle official website par dates aur fees zaroor check karein."
export const CHAT_NO_INFO =
  "Yeh jaankari mere paas nahi hai, kripya official website dekhein."
export const CHAT_BUSY = "Abhi bot vyast hai, thodi der baad try karein."

const DEFAULT_MODEL = "gemini-3.5-flash"
const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
]

export type ChatLanguage = "hinglish" | "english"

export type ChatReply = {
  answer: string
  language: ChatLanguage
  disclaimer: string
  link?: { label: string; href: string }
}

export class ChatError extends Error {
  code: "not_configured" | "bad_input" | "upstream" | "rate_limit" | "bad_output"
  status: number

  constructor(code: ChatError["code"], message: string, status = 500) {
    super(message)
    this.name = "ChatError"
    this.code = code
    this.status = status
  }
}

export function getChatConfig(): { apiKey: string; models: string[] } | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null
  const primary = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  return { apiKey, models: [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)] }
}

const HINGLISH_MARKERS =
  /\b(kya|kyu|kyun|kaise|kab|kahan|kitna|kitni|kitne|hai|hain|nahi|nhi|mujhe|mera|meri|hum|aap|tum|karo|karna|batao|chahiye|chahta|sakta|sakte|hoga|hogi|bhai|yaar|kripya|zaroor|zarurat|jankari|jaankari|bharna|bhar|mein)\b/i

export function detectLanguage(message: string): ChatLanguage {
  if (/[\u0900-\u097F]/.test(message)) return "hinglish"
  const words = message.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "hinglish"
  const hinglishHits = (message.match(new RegExp(HINGLISH_MARKERS.source, "gi")) ?? [])
    .length
  const asciiWords = words.filter((w) => /^[a-zA-Z0-9'’.,!?%+-]+$/.test(w)).length
  if (asciiWords === words.length && hinglishHits === 0) return "english"
  return "hinglish"
}

function clip(value: string, max: number): string {
  const text = value.replace(/\s+/g, " ").trim()
  return text.length > max ? `${text.slice(0, max)}…` : text
}

function compactPost(post: Post): string {
  const lines: string[] = [
    `- Title: ${post.title}`,
    `  Slug: ${post.slug}`,
    `  Category: ${post.category}`,
    `  Organization: ${post.organization || "—"}`,
    `  State: ${post.state}`,
  ]

  if (post.qualifications.length) {
    lines.push(`  Qualifications: ${post.qualifications.join(", ")}`)
  }
  if (post.ageMin != null || post.ageMax != null) {
    lines.push(
      `  Age: ${post.ageMin ?? "—"} to ${post.ageMax ?? "—"} years`
    )
  }
  const postDate = new Date(post.postDate)
  if (!Number.isNaN(postDate.getTime())) {
    lines.push(`  Posted: ${postDate.toISOString().slice(0, 10)}`)
  }
  if (post.lastDate) {
    const last = new Date(post.lastDate)
    if (!Number.isNaN(last.getTime())) {
      lines.push(`  Last date: ${last.toISOString().slice(0, 10)}`)
    }
  }
  if (post.summary) lines.push(`  Summary: ${clip(post.summary, 320)}`)
  if (post.dates.length) {
    lines.push(
      `  Important dates: ${post.dates
        .map((row) => `${clip(row.label, 60)}=${clip(row.value, 40)}`)
        .join("; ")}`
    )
  }
  if (post.fees.length) {
    lines.push(
      `  Fees: ${post.fees
        .map((row) => `${clip(row.category, 60)}=${clip(row.amount, 30)}`)
        .join("; ")}`
    )
  }
  if (post.ageLimit.length) {
    lines.push(
      `  Age limits: ${post.ageLimit
        .map((row) => `${clip(row.label, 60)}=${clip(row.value, 40)}`)
        .join("; ")}`
    )
  }
  if (post.vacancies.length) {
    lines.push(
      `  Vacancies: ${post.vacancies
        .map(
          (row) =>
            `${clip(row.postName, 70)} (total ${clip(row.total, 20)}, ${clip(
              row.qualification,
              60
            )})`
        )
        .join("; ")}`
    )
  }

  return lines.join("\n")
}

const MAX_CONTEXT_POSTS = 80

async function buildSiteContext(): Promise<{ text: string; slugs: Set<string> }> {
  const posts = await getAllPosts()
  const selected = posts.slice(0, MAX_CONTEXT_POSTS)
  const slugs = new Set(posts.map((post) => post.slug))
  if (selected.length === 0) {
    return { text: "(The site currently has no published posts.)", slugs }
  }
  return { text: selected.map(compactPost).join("\n\n"), slugs }
}

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    answered: {
      type: "BOOLEAN",
      description:
        "True only if the answer comes directly from the SITE DATA. False if the SITE DATA does not contain the answer.",
    },
    answer: {
      type: "STRING",
      description:
        "Short, simple reply in the same language as the student. Plain text, no markdown.",
    },
    postSlug: {
      type: "STRING",
      description:
        "Slug of the single most relevant post from SITE DATA, or an empty string if none applies.",
    },
  },
  required: ["answered", "answer", "postSlug"],
} as const

const rawSchema = z.object({
  answered: z.boolean(),
  answer: z.string(),
  postSlug: z.string().optional().default(""),
})

function systemPrompt(language: ChatLanguage): string {
  const languageRule =
    language === "english"
      ? "The student wrote in English, so reply in simple English."
      : "The student wrote in Hinglish or Hindi, so reply in simple Hinglish (Roman script, easy words)."

  return [
    "You are ExamMitra Sahayak, a friendly assistant on an Indian government job information website.",
    "You may answer ONLY using the SITE DATA below.",
    "Never use outside knowledge, never guess, and never invent dates, fees, eligibility or vacancies.",
    "If SITE DATA does not contain the answer, set answered to false and leave answer short.",
    "If the student asks something unrelated to the SITE DATA (general knowledge, opinions, personal advice, other websites), set answered to false.",
    languageRule,
    "Keep answers to 2-4 short sentences. No markdown, no bullet symbols, no emojis.",
    "When a specific post answers the question, put its exact slug in postSlug.",
    "",
    "SITE DATA:",
    "{{SITE_DATA}}",
  ].join("\n")
}

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] }
  }[]
}

type ModelResult =
  | { ok: true; data: z.infer<typeof rawSchema> }
  | { ok: false; retryable: boolean; error: ChatError }

async function callModel(
  apiKey: string,
  model: string,
  system: string,
  message: string
): Promise<ModelResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  let response: Response
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: message }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
        signal: controller.signal,
        cache: "no-store",
      }
    )
  } catch (error) {
    clearTimeout(timeout)
    const aborted = error instanceof Error && error.name === "AbortError"
    return {
      ok: false,
      retryable: true,
      error: new ChatError(
        "upstream",
        aborted ? "The assistant took too long to respond." : "Could not reach the assistant.",
        aborted ? 504 : 502
      ),
    }
  }
  clearTimeout(timeout)

  if (!response.ok) {
    if (response.status === 429) {
      return {
        ok: false,
        retryable: true,
        error: new ChatError("rate_limit", CHAT_BUSY, 429),
      }
    }
    if ([404, 500, 503].includes(response.status)) {
      return {
        ok: false,
        retryable: true,
        error: new ChatError("upstream", CHAT_BUSY, 503),
      }
    }
    return {
      ok: false,
      retryable: false,
      error: new ChatError("upstream", CHAT_BUSY, 502),
    }
  }

  const payload = (await response.json().catch(() => null)) as GeminiResponse | null
  const rawText =
    payload?.candidates?.[0]?.content?.parts
      ?.filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("") ?? ""

  if (!rawText.trim()) {
    return {
      ok: false,
      retryable: true,
      error: new ChatError("bad_output", CHAT_BUSY, 502),
    }
  }

  let parsedJson: unknown = null
  try {
    parsedJson = JSON.parse(rawText)
  } catch {
    const start = rawText.indexOf("{")
    const end = rawText.lastIndexOf("}")
    if (start >= 0 && end > start) {
      try {
        parsedJson = JSON.parse(rawText.slice(start, end + 1))
      } catch {
        parsedJson = null
      }
    }
  }

  const parsed = rawSchema.safeParse(parsedJson)
  if (!parsed.success) {
    return {
      ok: false,
      retryable: false,
      error: new ChatError("bad_output", CHAT_BUSY, 502),
    }
  }

  return { ok: true, data: parsed.data }
}

export function validateChatMessage(input: unknown): string {
  const message = typeof input === "string" ? input.trim() : ""
  if (!message) {
    throw new ChatError("bad_input", "Kripya apna sawaal likhein.", 400)
  }
  if (message.length > CHAT_MAX_MESSAGE) {
    throw new ChatError(
      "bad_input",
      `Sawaal ${CHAT_MAX_MESSAGE} characters se chhota rakhein.`,
      400
    )
  }
  return message
}

function cleanAnswer(value: string): string {
  return value
    .replace(/[*_#>`]/g, "")
    .replace(/^\s*[-•]\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim()
}

export async function askSahayak(message: string): Promise<ChatReply> {
  const config = getChatConfig()
  if (!config) {
    throw new ChatError("not_configured", CHAT_BUSY, 503)
  }

  const language = detectLanguage(message)
  const context = await buildSiteContext()
  const system = systemPrompt(language).replace("{{SITE_DATA}}", context.text)

  let lastError: ChatError | null = null
  for (const model of config.models) {
    const attempt = await callModel(config.apiKey, model, system, message)
    if (attempt.ok) {
      const { answered, answer, postSlug } = attempt.data
      const text = answered ? cleanAnswer(answer) : ""

      if (!text || !answered) {
        return {
          answer: CHAT_NO_INFO,
          language,
          disclaimer: CHAT_DISCLAIMER,
        }
      }

      const slug = postSlug.trim()
      const link =
        slug && context.slugs.has(slug)
          ? { label: "Post dekhein", href: `/post/${slug}` }
          : undefined

      return { answer: text, language, disclaimer: CHAT_DISCLAIMER, link }
    }

    lastError = attempt.error
    if (!attempt.retryable) break
  }

  throw lastError ?? new ChatError("upstream", CHAT_BUSY, 502)
}

type Bucket = { hits: number[] }

const globalForRate = globalThis as unknown as {
  __examitraChatRate?: Map<string, Bucket>
}

function rateStore(): Map<string, Bucket> {
  if (!globalForRate.__examitraChatRate) {
    globalForRate.__examitraChatRate = new Map()
  }
  return globalForRate.__examitraChatRate
}

function clientKey(ip: string): string {
  const salt = process.env.ADMIN_SESSION_SECRET ?? "examitra-chat"
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 24)
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const store = rateStore()
  const key = clientKey(ip)
  const now = Date.now()
  const bucket = store.get(key) ?? { hits: [] }
  bucket.hits = bucket.hits.filter((t) => now - t < CHAT_WINDOW_MS)

  if (bucket.hits.length >= CHAT_RATE_LIMIT) {
    store.set(key, bucket)
    return { allowed: false, remaining: 0 }
  }

  bucket.hits.push(now)
  store.set(key, bucket)

  if (store.size > 5000) {
    for (const [k, value] of store) {
      if (value.hits.every((t) => now - t >= CHAT_WINDOW_MS)) store.delete(k)
    }
  }

  return { allowed: true, remaining: CHAT_RATE_LIMIT - bucket.hits.length }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]!.trim()
  return request.headers.get("x-real-ip") ?? "unknown"
}
