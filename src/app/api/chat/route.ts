import { NextResponse } from "next/server"

import {
  CHAT_BUSY,
  ChatError,
  askSahayak,
  checkRateLimit,
  clientIp,
  validateChatMessage,
} from "@/lib/ai/chat"

export const runtime = "nodejs"
export const maxDuration = 45

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "bad_input", message: "Kripya apna sawaal likhein." },
      { status: 400 }
    )
  }

  let message: string
  try {
    message = validateChatMessage(
      (body as { message?: unknown } | null)?.message
    )
  } catch (error) {
    if (error instanceof ChatError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { error: "bad_input", message: "Kripya apna sawaal likhein." },
      { status: 400 }
    )
  }

  const { allowed } = checkRateLimit(clientIp(request))
  if (!allowed) {
    return NextResponse.json(
      { error: "rate_limit", message: CHAT_BUSY },
      { status: 429 }
    )
  }

  try {
    const reply = await askSahayak(message)
    return NextResponse.json(reply)
  } catch (error) {
    if (error instanceof ChatError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { error: "upstream", message: CHAT_BUSY },
      { status: 500 }
    )
  }
}
