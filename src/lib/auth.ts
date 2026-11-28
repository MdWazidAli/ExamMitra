import { createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

export const ADMIN_COOKIE = "examitra_admin"

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "examitra123"
}

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "examitra-local-dev-secret"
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
