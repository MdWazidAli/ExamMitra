import { createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

export const ADMIN_COOKIE = "examitra_admin"
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "examitra123"
}

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "examitra-local-dev-secret"
}

export function isHttpsRequest(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")
  if (forwarded) {
    return forwarded.split(",")[0]!.trim().toLowerCase() === "https"
  }
  if (request.headers.get("x-forwarded-ssl")?.toLowerCase() === "on") {
    return true
  }
  const standard = request.headers.get("forwarded")
  if (standard && /proto=https/i.test(standard)) {
    return true
  }
  try {
    return new URL(request.url).protocol === "https:"
  } catch {
    return false
  }
}

export function adminCookieOptions(
  request: Request
): {
  httpOnly: true
  sameSite: "none" | "lax"
  secure: boolean
  path: string
  maxAge: number
} {
  const https = isHttpsRequest(request)
  return {
    httpOnly: true,
    sameSite: https ? "none" : "lax",
    secure: https,
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  }
}

export function sessionToken(): string {
  return createHmac("sha256", sessionSecret()).update(adminPassword()).digest("hex")
}

export function verifyPassword(candidate: string): boolean {
  const expected = createHmac("sha256", sessionSecret())
    .update(adminPassword())
    .digest()
  const provided = createHmac("sha256", sessionSecret())
    .update(typeof candidate === "string" ? candidate : "")
    .digest()
  try {
    return timingSafeEqual(expected, provided)
  } catch {
    return false
  }
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies()
  const token = store.get(ADMIN_COOKIE)?.value
  return Boolean(token) && token === sessionToken()
}
