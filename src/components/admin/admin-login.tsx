"use client"

import * as React from "react"
import { LockKeyhole, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/logo"

export function AdminLogin() {
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? "Incorrect password. Please check and try again.")
        return
      }
      // Full navigation so the freshly set session cookie is always sent
      // with the next request, even inside a cross-site preview iframe.
      window.location.assign("/admin/posts")
    } catch {
      setError("Something went wrong. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-surface px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, #60a5fa 0, transparent 40%), radial-gradient(circle at 85% 80%, #f97316 0, transparent 40%)",
        }}
      />
      <div className="relative w-full max-w-sm rounded-3xl bg-card p-6 shadow-2xl sm:p-8">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-6 flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2.5 text-brand">
          <ShieldCheck className="size-4 shrink-0" />
          <p className="text-xs font-semibold">Admin Panel · Secure Access</p>
        </div>

        <h1 className="mt-5 text-xl font-extrabold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter the admin password to manage posts.
        </p>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="h-11 pl-9"
                autoComplete="current-password"
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              aria-live="assertive"
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:border-red-500/40 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={loading || !password}
            className="h-11 w-full bg-brand-orange text-white hover:bg-brand-orange/90"
          >
            {loading ? "Checking…" : "Enter Admin Panel"}
          </Button>
        </form>
      </div>
    </div>
  )
}
