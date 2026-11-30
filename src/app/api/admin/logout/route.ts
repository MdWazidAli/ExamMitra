import { NextResponse } from "next/server"
import { ADMIN_COOKIE, adminCookieOptions } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true })
  const options = adminCookieOptions(request)
  response.cookies.set(ADMIN_COOKIE, "", { ...options, maxAge: 0 })
  return response
}
