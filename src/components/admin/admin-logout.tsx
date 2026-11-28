"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"

export function AdminLogout() {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={async () => {
        setLoading(true)
        await fetch("/api/admin/logout", { method: "POST" })
        router.refresh()
      }}
    >
      <LogOut className="size-4" />
      Logout
    </Button>
  )
}
