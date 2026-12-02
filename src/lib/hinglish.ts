const CACHE_TTL_MS = 30 * 60 * 1000
const MAX_ITEMS_PER_CALL = 28
const BATCH_SIZE = 28
const AI_MIN_INTERVAL_MS = 30 * 60 * 1000
const REQUEST_TIMEOUT_MS = 20_000

type Source = { id: string; title: string; summary: string }
type Hinglish = { title: string; summary: string }

const cache = new Map<string, { at: number; value: Hinglish }>()

let aiCooldownUntil = 0
let lastAiRun = 0

const COOLDOWN_QUOTA_MS = 30 * 60 * 1000
const COOLDOWN_ERROR_MS = 5 * 60 * 1000
const COOLDOWN_NETWORK_MS = 2 * 60 * 1000

const DEVANAGARI = /[\u0900-\u097F]/

const CONS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n",
  च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n",
  त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
  य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
  क़: "q", ख़: "kh", ग़: "g", ज़: "z", ड़: "r", ढ़: "rh", फ़: "f", य़: "y",
}

const VOWEL: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo",
  ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o",
}

const MATRA: Record<string, string> = {
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
  "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e", "ॆ": "e",
}

const DIGITS: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
}

const VIRAMA = "\u094D"

export function transliterate(input: string): string {
  const chars = Array.from(input)
  let out = ""

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]

    if (CONS[ch]) {
      out += CONS[ch]
      const next = chars[i + 1]
      if (next === VIRAMA) {
        i += 1
        continue
      }
      if (next && MATRA[next]) {
        out += MATRA[next]
        i += 1
        continue
      }
      out += "a"
      continue
    }

    if (VOWEL[ch]) {
      out += VOWEL[ch]
      continue
    }
    if (MATRA[ch]) {
      out += MATRA[ch]
      continue
    }
    if (ch === "ं" || ch === "ँ") {
      out += "n"
      continue
    }
    if (ch === "ः") {
      out += "h"
      continue
    }
    if (DIGITS[ch]) {
      out += DIGITS[ch]
      continue
    }
    if (ch === "।") {
      out += "."
      continue
    }
    out += ch
  }

  return out.replace(/\s+/g, " ").trim()
}

function fallbackHinglish(text: string): string {
  if (!text) return ""
  return DEVANAGARI.test(text) ? transliterate(text) : text
}

function buildPrompt(batch: Source[]): string {
  const input = batch.map((item, index) => ({
    i: index,
    title: item.title,
    summary: item.summary,
  }))

  return [
    "You are a news editor for an Indian audience.",
    "Rewrite each headline and summary into natural, crisp Hinglish: Hindi + English mixed, written ONLY in Roman (English) script.",
    "Keep names, organisations, numbers, dates and exam names accurate. Do not add new facts or opinions.",
    "Headline: max 110 characters, catchy but clear. Summary: max 180 characters, 1-2 short lines.",
    "If a summary is empty, write one short neutral Hinglish line that only restates the headline context. Never invent numbers, dates or facts. Never use Devanagari script.",
    "Return ONLY a JSON array, no markdown, in the same order, using this shape:",
    '[{"i":0,"t":"Hinglish headline","s":"Hinglish summary"}]',
    "Source items:",
    JSON.stringify(input),
  ].join("\n")
}

function extractJsonArray(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim()
  const start = cleaned.indexOf("[")
  const end = cleaned.lastIndexOf("]")
  if (start === -1 || end === -1 || end <= start) return null
  try {
    return JSON.parse(cleaned.slice(start, end + 1))
  } catch {
    return null
  }
}

async function rewriteBatch(batch: Source[]): Promise<Hinglish[]> {
  const key = process.env.GEMINI_API_KEY
  if (!key || batch.length === 0) return []
  if (Date.now() < aiCooldownUntil) return []

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash"
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`

  const body = {
    contents: [{ role: "user", parts: [{ text: buildPrompt(batch) }] }],
    generationConfig: {
      temperature: 0.5,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
    },
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      if (response.status === 429) {
        aiCooldownUntil = Date.now() + COOLDOWN_QUOTA_MS
      } else if (response.status >= 500) {
        aiCooldownUntil = Date.now() + COOLDOWN_ERROR_MS
      }
      return []
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[]
    }
    const parts = data.candidates?.[0]?.content?.parts ?? []
    const text = parts.map((part) => part.text ?? "").join("")
    const parsed = extractJsonArray(text)
    if (!Array.isArray(parsed)) return []

    const results: Hinglish[] = batch.map(() => ({ title: "", summary: "" }))
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue
      const index = Number((entry as { i?: unknown }).i)
      if (!Number.isInteger(index) || index < 0 || index >= batch.length) continue
      const title = (entry as { t?: unknown }).t
      const summary = (entry as { s?: unknown }).s
      if (typeof title !== "string" || !title.trim()) continue
      results[index] = {
        title: title.trim(),
        summary: typeof summary === "string" ? summary.trim() : "",
      }
    }
    return results
  } catch {
    aiCooldownUntil = Date.now() + COOLDOWN_NETWORK_MS
    return []
  }
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size))
  }
  return out
}

export async function toHinglish(
  items: Source[]
): Promise<Map<string, Hinglish>> {
  const result = new Map<string, Hinglish>()
  const now = Date.now()
  const pending: Source[] = []

  for (const item of items) {
    const cached = cache.get(item.id)
    if (cached && now - cached.at < CACHE_TTL_MS) {
      result.set(item.id, cached.value)
    } else {
      pending.push(item)
    }
  }

  const target = pending.slice(0, MAX_ITEMS_PER_CALL)

  if (
    target.length > 0 &&
    process.env.GEMINI_API_KEY &&
    now - lastAiRun >= AI_MIN_INTERVAL_MS
  ) {
    lastAiRun = now
    const batches = chunk(target, BATCH_SIZE)
    const responses = await Promise.all(batches.map((batch) => rewriteBatch(batch)))

    batches.forEach((batch, batchIndex) => {
      const rewritten = responses[batchIndex] ?? []
      batch.forEach((item, itemIndex) => {
        const ai = rewritten[itemIndex]
        if (ai && ai.title) {
          const value: Hinglish = {
            title: ai.title,
            summary: ai.summary || fallbackHinglish(item.summary),
          }
          cache.set(item.id, { at: now, value })
          result.set(item.id, value)
        }
      })
    })
  }

  for (const item of items) {
    if (result.has(item.id)) continue
    result.set(item.id, {
      title: fallbackHinglish(item.title),
      summary: fallbackHinglish(item.summary),
    })
  }

  return result
}
