import type { PostLang } from "./types"

const DEVANAGARI = /[\u0900-\u097F]/

export function detectLang(text: string): PostLang {
  return DEVANAGARI.test(text) ? "hi" : "en"
}
