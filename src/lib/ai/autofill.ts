import { z } from "zod"

import {
  CATEGORIES,
  QUALIFICATIONS,
  STATES,
  isCategoryKey,
} from "@/lib/categories"
import type { CategoryKey, FeeRow, TableRow, VacancyRow } from "@/lib/types"

export type AutofillLanguage = "hinglish" | "english"

export type AutofillFields = {
  title: string
  organization: string
  state: string
  category: CategoryKey
  qualifications: string[]
  postDate: string
  lastDate: string
  ageMin: number | null
  ageMax: number | null
  summary: string
  dates: TableRow[]
  fees: FeeRow[]
  ageLimit: TableRow[]
  vacancies: VacancyRow[]
}

export type AutofillCounts = {
  dates: number
  fees: number
  ageLimit: number
  vacancies: number
  qualifications: number
}

export type AutofillResult = {
  fields: AutofillFields
  counts: AutofillCounts
  warnings: string[]
  model: string
}

const MAX_TEXT = 200000
const MIN_TEXT = 30

export class AutofillError extends Error {
  code: "not_configured" | "bad_input" | "upstream" | "rate_limit" | "bad_output" | "empty"
  status: number

  constructor(
    code: AutofillError["code"],
    message: string,
    status = 500
  ) {
    super(message)
    this.name = "AutofillError"
    this.code = code
    this.status = status
  }
}

const DEFAULT_MODEL = "gemini-3.5-flash"
const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
]

export function getAiConfig(): {
  apiKey: string
  model: string
  models: string[]
} | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) return null
  const primary = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)]
  return { apiKey, model: primary, models }
}

export function validateRawText(text: unknown): string {
  const value = typeof text === "string" ? text.trim() : ""
  if (value.length < MIN_TEXT) {
    throw new AutofillError(
      "bad_input",
      `Paste at least ${MIN_TEXT} characters of notification text.`,
      400
    )
  }
  if (value.length > MAX_TEXT) {
    throw new AutofillError(
      "bad_input",
      `That text is too long. Keep it under ${MAX_TEXT.toLocaleString("en-IN")} characters.`,
      400
    )
  }
  return value
}

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: {
      type: "STRING",
      description:
        "Official exam/post name only, e.g. 'SSC CGL 2026 – Combined Graduate Level Examination'. No clickbait, no 'Apply Online' prefix. Empty string if the text is not a job/exam notification.",
    },
    organization: {
      type: "STRING",
      description: "Conducting body, e.g. 'Staff Selection Commission (SSC)'.",
    },
    state: {
      type: "STRING",
      description: `Recruiting state, or 'Central' or 'All India'. Prefer one of: ${STATES.join(", ")}.`,
    },
    category: {
      type: "STRING",
      enum: CATEGORIES.map((c) => c.key),
      description:
        "latest-jobs = new vacancy; admit-card = hall ticket; result = result/merit list; answer-key = answer key; syllabus = syllabus/exam pattern; admission = admission/counselling/scholarship.",
    },
    qualifications: {
      type: "ARRAY",
      description: "Eligibility qualifications mentioned in the text.",
      items: { type: "STRING", enum: [...QUALIFICATIONS] },
    },
    postDate: {
      type: "STRING",
      description: "Notification/application start date as YYYY-MM-DD. Empty string if unknown.",
    },
    lastDate: {
      type: "STRING",
      description: "Last date to apply as YYYY-MM-DD. Empty string if unknown.",
    },
    ageMin: {
      type: "INTEGER",
      description: "Minimum age in years if a clear overall band is given, else 0.",
    },
    ageMax: {
      type: "INTEGER",
      description: "Maximum age in years if a clear overall band is given, else 0.",
    },
    summary: {
      type: "STRING",
      description: "2-4 short factual sentences for students. No emojis, no hype.",
    },
    dates: {
      type: "ARRAY",
      description: "Important-dates table rows, in order.",
      items: {
        type: "OBJECT",
        properties: {
          label: { type: "STRING", description: "e.g. Application Begin" },
          value: { type: "STRING", description: "e.g. 02 Dec 2026" },
        },
        required: ["label", "value"],
      },
    },
    fees: {
      type: "ARRAY",
      description: "Category-wise application fee rows.",
      items: {
        type: "OBJECT",
        properties: {
          category: { type: "STRING", description: "e.g. General / OBC / EWS" },
          amount: { type: "STRING", description: "e.g. ₹100 or ₹0" },
        },
        required: ["category", "amount"],
      },
    },
    ageLimit: {
      type: "ARRAY",
      description: "Age limit table rows.",
      items: {
        type: "OBJECT",
        properties: {
          label: { type: "STRING", description: "e.g. Minimum Age" },
          value: { type: "STRING", description: "e.g. 18 Years" },
        },
        required: ["label", "value"],
      },
    },
    vacancies: {
      type: "ARRAY",
      description: "Post-wise vacancy rows.",
      items: {
        type: "OBJECT",
        properties: {
          postName: { type: "STRING" },
          total: { type: "STRING", description: "Keep commas, e.g. 3,682" },
          qualification: { type: "STRING" },
        },
        required: ["postName", "total", "qualification"],
      },
    },
  },
  required: [
    "title",
    "organization",
    "state",
    "category",
    "qualifications",
    "postDate",
    "lastDate",
    "ageMin",
    "ageMax",
    "summary",
    "dates",
    "fees",
    "ageLimit",
    "vacancies",
  ],
}

function buildPrompt(text: string, language: AutofillLanguage): string {
  const languageRule =
    language === "hinglish"
      ? `Write the summary in Hinglish: natural Roman-script Hindi mixed with common English words, the way Indian students talk. Example: "SSC CGL 2026 ke liye online application shuru ho gaye hain. Graduate students apply kar sakte hain. Last date 02 December 2026 hai." Keep official names, post names and numbers in English.`
      : `Write the summary in simple, clear English.`

  return `You extract structured data from Indian government job and exam notification text.

STRICT RULES
1. Use ONLY facts present in the text below. Never invent a date, fee, age limit or vacancy count.
2. Copy numbers exactly as written. Keep commas in vacancy totals and keep the ₹ symbol in fees.
3. Output dates as YYYY-MM-DD. If a year is missing but clearly implied, infer it; otherwise use "".
4. qualifications: choose only from this list: ${QUALIFICATIONS.join(", ")}.
5. state: use "Central" or "All India" for national bodies, otherwise the state name.
6. Return empty arrays instead of guessing. Never add placeholder rows.
7. Do not extract links or URLs.
8. ${languageRule}
9. summary must be 2-4 short sentences, factual and student-friendly, mentioning what the post is, who is eligible, and the key deadline if known. No emojis, no hype, no "apply fast".
10. If the text is not a government job/exam notification, return title "" and empty arrays.

NOTIFICATION TEXT
"""
${text}
"""`.trim()
}

type RawResponse = {
  title?: string
  organization?: string
  state?: string
  category?: string
  qualifications?: string[]
  postDate?: string
  lastDate?: string
  ageMin?: number
  ageMax?: number
  summary?: string
  dates?: { label?: string; value?: string }[]
  fees?: { category?: string; amount?: string }[]
  ageLimit?: { label?: string; value?: string }[]
  vacancies?: { postName?: string; total?: string; qualification?: string }[]
}

const rawSchema: z.ZodType<RawResponse> = z.object({
  title: z.string().optional(),
  organization: z.string().optional(),
  state: z.string().optional(),
  category: z.string().optional(),
  qualifications: z.array(z.string()).optional(),
  postDate: z.string().optional(),
  lastDate: z.string().optional(),
  ageMin: z.number().optional(),
  ageMax: z.number().optional(),
  summary: z.string().optional(),
  dates: z.array(z.object({ label: z.string().optional(), value: z.string().optional() })).optional(),
  fees: z.array(z.object({ category: z.string().optional(), amount: z.string().optional() })).optional(),
  ageLimit: z.array(z.object({ label: z.string().optional(), value: z.string().optional() })).optional(),
  vacancies: z
    .array(
      z.object({
        postName: z.string().optional(),
        total: z.string().optional(),
        qualification: z.string().optional(),
      })
    )
    .optional(),
})

const clean = (value: unknown, max = 200): string =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : ""

const QUAL_ALIASES: Record<string, string> = {
  graduation: "Graduate",
  graduate: "Graduate",
  bachelor: "Graduate",
  "bachelor degree": "Graduate",
  "any graduate": "Graduate",
  "b.a": "Graduate",
  "b.sc": "Graduate",
  "b.com": "Graduate",
  matric: "10th",
  matriculation: "10th",
  "high school": "10th",
  "class 10": "10th",
  "10th pass": "10th",
  intermediate: "12th",
  "class 12": "12th",
  "higher secondary": "12th",
  "10+2": "12th",
  "12th pass": "12th",
  "post graduation": "Post Graduate",
  "post graduate": "Post Graduate",
  master: "Post Graduate",
  "m.a": "Post Graduate",
  "m.sc": "Post Graduate",
  "b.tech": "B.Tech",
  btech: "B.Tech",
  "b.e": "B.Tech",
  "b.ed": "B.Ed",
  bed: "B.Ed",
  mbbs: "MBBS",
  iti: "ITI",
  diploma: "Diploma",
  polytechnic: "Diploma",
}

function mapQualification(value: string): string | null {
  const s = clean(value, 60).toLowerCase()
  if (!s) return null
  const exact = QUALIFICATIONS.find((q) => q.toLowerCase() === s)
  if (exact) return exact
  if (QUAL_ALIASES[s]) return QUAL_ALIASES[s]
  if (s.includes("post grad")) return "Post Graduate"
  if (s.includes("graduate")) return "Graduate"
  if (s.includes("12th") || s.includes("10+2") || s.includes("intermediate")) return "12th"
  if (s.includes("10th") || s.includes("matric")) return "10th"
  return null
}

const STATE_ALIASES: Record<string, string> = {
  up: "Uttar Pradesh",
  "u.p.": "Uttar Pradesh",
  mp: "Madhya Pradesh",
  "m.p.": "Madhya Pradesh",
  india: "All India",
  "all india": "All India",
  centre: "Central",
  "central government": "Central",
  "govt of india": "Central",
  "government of india": "Central",
}

function mapState(value: string, text: string): string {
  const s = clean(value, 60).toLowerCase()
  const direct = STATES.find((state) => state.toLowerCase() === s)
  if (direct) return direct
  if (STATE_ALIASES[s]) return STATE_ALIASES[s]
  for (const state of STATES) {
    if (s.includes(state.toLowerCase())) return state
  }
  const fromText = STATES.find((state) =>
    text.toLowerCase().includes(state.toLowerCase())
  )
  return fromText ?? "All India"
}

const CATEGORY_KEYWORDS: { key: CategoryKey; words: string[] }[] = [
  { key: "answer-key", words: ["answer key", "answer-key", "response sheet", "objection"] },
  { key: "admit-card", words: ["admit card", "hall ticket", "call letter", "exam city", "intimation slip"] },
  { key: "result", words: ["result", "merit list", "score card", "scorecard", "cut off", "cut-off", "final selection"] },
  { key: "syllabus", words: ["syllabus", "exam pattern", "marking scheme"] },
  { key: "admission", words: ["admission", "counselling", "counseling", "scholarship", "entrance test"] },
]

function inferCategory(value: string, text: string): CategoryKey {
  const raw = clean(value, 40).toLowerCase()
  if (isCategoryKey(raw)) return raw
  const lower = text.toLowerCase()
  for (const group of CATEGORY_KEYWORDS) {
    if (group.words.some((word) => lower.includes(word))) return group.key
  }
  return "latest-jobs"
}

function toIsoDate(value: string): string {
  const raw = clean(value, 40)
  if (!raw) return ""

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) {
    const d = new Date(`${iso[1]}-${iso[2]}-${iso[3]}T00:00:00Z`)
    return Number.isNaN(d.getTime()) ? "" : iso[0]
  }

  const dmy = raw.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (dmy) {
    const day = Number(dmy[1])
    const month = Number(dmy[2])
    const year = Number(dmy[3])
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    }
    return ""
  }

  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return ""
  return parsed.toISOString().slice(0, 10)
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function normalize(raw: RawResponse, text: string): AutofillResult {
  const warnings: string[] = []

  const dates: TableRow[] = (raw.dates ?? [])
    .map((row) => ({ label: clean(row?.label, 80), value: clean(row?.value, 120) }))
    .filter((row) => row.label && row.value)
    .slice(0, 20)

  const fees: FeeRow[] = (raw.fees ?? [])
    .map((row) => ({ category: clean(row?.category, 80), amount: clean(row?.amount, 60) }))
    .filter((row) => row.category && row.amount)
    .slice(0, 12)

  const ageLimit: TableRow[] = (raw.ageLimit ?? [])
    .map((row) => ({ label: clean(row?.label, 80), value: clean(row?.value, 80) }))
    .filter((row) => row.label && row.value)
    .slice(0, 12)

  const vacancies: VacancyRow[] = (raw.vacancies ?? [])
    .map((row) => ({
      postName: clean(row?.postName, 120),
      total: clean(row?.total, 40),
      qualification: clean(row?.qualification, 80),
    }))
    .filter((row) => row.postName)
    .slice(0, 30)

  const qualifications = Array.from(
    new Set(
      (raw.qualifications ?? [])
        .map(mapQualification)
        .filter((q): q is string => Boolean(q))
    )
  )

  const ageMin = typeof raw.ageMin === "number" && raw.ageMin > 0 && raw.ageMin < 100 ? Math.round(raw.ageMin) : null
  const ageMax = typeof raw.ageMax === "number" && raw.ageMax > 0 && raw.ageMax < 100 ? Math.round(raw.ageMax) : null

  if (ageMin && ageMax && ageMin > ageMax) {
    warnings.push("The age range looked reversed, so the numbers were swapped.")
  }

  const postDate = toIsoDate(raw.postDate ?? "") || todayIso()
  const lastDate = toIsoDate(raw.lastDate ?? "")

  if (!lastDate) warnings.push("Last date not found — please add it.")
  if (vacancies.length === 0) warnings.push("No vacancy rows found — add them if the notification lists posts.")
  if (fees.length === 0) warnings.push("No fee rows found.")
  if (dates.length === 0) warnings.push("No important dates found.")

  return {
    fields: {
      title: clean(raw.title, 200),
      organization: clean(raw.organization, 160),
      state: mapState(raw.state ?? "", text),
      category: inferCategory(raw.category ?? "", text),
      qualifications,
      postDate,
      lastDate,
      ageMin: ageMin && ageMax && ageMin > ageMax ? ageMax : ageMin,
      ageMax: ageMin && ageMax && ageMin > ageMax ? ageMin : ageMax,
      summary: clean(raw.summary, 700),
      dates,
      fees,
      ageLimit,
      vacancies,
    },
    counts: {
      dates: dates.length,
      fees: fees.length,
      ageLimit: ageLimit.length,
      vacancies: vacancies.length,
      qualifications: qualifications.length,
    },
    warnings,
    model: "",
  }
}

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] }
    finishReason?: string
  }[]
  error?: { message?: string; status?: string; code?: number }
}

type AttemptResult =
  | { ok: true; result: AutofillResult }
  | { ok: false; error: AutofillError; retryable: boolean }

async function callModel(
  apiKey: string,
  model: string,
  prompt: string,
  text: string
): Promise<AttemptResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45000)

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
          systemInstruction: {
            parts: [
              {
                text: "You are a precise data-entry assistant for an Indian government job portal. You only output valid JSON matching the provided schema.",
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 4096,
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
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        retryable: true,
        error: new AutofillError(
          "upstream",
          "The AI took too long to respond. Try a shorter snippet.",
          504
        ),
      }
    }
    return {
      ok: false,
      retryable: true,
      error: new AutofillError(
        "upstream",
        "Could not reach the AI service. Check your connection and try again.",
        502
      ),
    }
  }
  clearTimeout(timeout)

  const payload = (await response.json().catch(() => null)) as GeminiResponse | null

  if (!response.ok) {
    const message = payload?.error?.message ?? ""
    if (response.status === 429) {
      return {
        ok: false,
        retryable: true,
        error: new AutofillError(
          "rate_limit",
          "AI rate limit reached. Wait a minute and try again.",
          429
        ),
      }
    }
    if (response.status === 404 || response.status === 503 || response.status === 500) {
      return {
        ok: false,
        retryable: true,
        error: new AutofillError(
          "upstream",
          message
            ? `AI service busy: ${message.slice(0, 160)}`
            : "The AI service is busy. Try again.",
          503
        ),
      }
    }
    if (response.status === 400 || response.status === 403) {
      return {
        ok: false,
        retryable: false,
        error: new AutofillError(
          "not_configured",
          "The Gemini API key was rejected. Check GEMINI_API_KEY in your .env file.",
          503
        ),
      }
    }
    return {
      ok: false,
      retryable: false,
      error: new AutofillError(
        "upstream",
        message
          ? `AI service error: ${message.slice(0, 160)}`
          : "The AI service failed. Try again.",
        502
      ),
    }
  }

  const candidate = payload?.candidates?.[0]
  const rawText =
    candidate?.content?.parts
      ?.filter((part) => !(part as { thought?: boolean }).thought)
      .map((part) => part.text ?? "")
      .join("") ?? ""

  if (!rawText.trim()) {
    return {
      ok: false,
      retryable: true,
      error: new AutofillError(
        "bad_output",
        "The AI returned an empty response. Try again.",
        502
      ),
    }
  }

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(rawText)
  } catch {
    const startBrace = rawText.indexOf("{")
    const endBrace = rawText.lastIndexOf("}")
    if (startBrace >= 0 && endBrace > startBrace) {
      try {
        parsedJson = JSON.parse(rawText.slice(startBrace, endBrace + 1))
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
      error: new AutofillError(
        "bad_output",
        "The AI response was not in the expected format. Try again.",
        502
      ),
    }
  }

  const result = normalize(parsed.data, text)
  result.model = model
  return { ok: true, result }
}

export async function runAutofill(
  text: string,
  language: AutofillLanguage
): Promise<AutofillResult> {
  const config = getAiConfig()
  if (!config) {
    throw new AutofillError(
      "not_configured",
      "AI auto-fill is not set up yet. Add GEMINI_API_KEY (and GEMINI_MODEL) to your environment variables — on Vercel, Project → Settings → Environment Variables — then redeploy.",
      503
    )
  }

  const prompt = buildPrompt(text, language)
  let lastError: AutofillError | null = null

  for (const model of config.models) {
    const attempt = await callModel(config.apiKey, model, prompt, text)
    if (attempt.ok) {
      if (!attempt.result.fields.title) {
        throw new AutofillError(
          "empty",
          "No job details found. Make sure you pasted a notification with dates, fees or vacancies.",
          422
        )
      }
      return attempt.result
    }

    lastError = attempt.error
    if (!attempt.retryable) break
  }

  throw (
    lastError ??
    new AutofillError("upstream", "The AI service is unavailable. Try again.", 502)
  )
}
