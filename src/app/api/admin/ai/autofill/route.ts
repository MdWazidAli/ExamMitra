import { NextResponse } from "next/server"

import { isAdmin } from "@/lib/auth"
import {
  AutofillError,
  getAiConfig,
  runAutofill,
  validateRawText,
  type AutofillLanguage,
} from "@/lib/ai/autofill"

export const runtime = "nodejs"
export const maxDuration = 60

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const payload = body as { text?: unknown; language?: unknown }
  const language: AutofillLanguage =
    payload.language === "english" ? "english" : "hinglish"

  try {
    const text = validateRawText(payload.text)
    const result = await runAutofill(text, language)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof AutofillError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      )
    }
    console.error("Autofill failed:", error)
    return NextResponse.json(
      { error: "Something went wrong while reading the notification.", code: "upstream" },
      { status: 500 }
    )
  }
}

export async function GET() {
  const configured = Boolean(getAiConfig())
  return NextResponse.json({ configured })
}
