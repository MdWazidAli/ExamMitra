"use client"

import * as React from "react"
import {
  getSavedIds,
  SAVED_EVENT,
  toggleSavedId,
} from "@/lib/saved"

export function useSavedJobs() {
  const [saved, setSaved] = React.useState<string[]>([])
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    const sync = () => setSaved(getSavedIds())
    sync()
    setReady(true)
    window.addEventListener(SAVED_EVENT, sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener(SAVED_EVENT, sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  const toggle = React.useCallback((id: string) => {
    setSaved(toggleSavedId(id))
  }, [])

  const isSaved = React.useCallback((id: string) => saved.includes(id), [saved])

  return { saved, ready, toggle, isSaved, count: saved.length }
}
