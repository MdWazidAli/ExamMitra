import { NextResponse } from "next/server"
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  sessionToken,
  verifyPassword,
} from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  let password = ""
  try {
    const body = await request.json()
    password = typeof body?.password === "string" ? body.password : ""
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    )
  }

  if (!verifyPassword(password)) {
    return NextResponse.json(
      { error: "Incorrect password. Please check and try again." },
      { status: 401 }
    )
  }

  const response = NextResponse.json({ ok: true, redirectTo: "/admin/posts" })
  const options = adminCookieOptions(request)
  response.cookies.set(ADMIN_COOKIE, sessionToken(), options)
  response.headers.set("Cache-Control", "no-store")
  return response
}
