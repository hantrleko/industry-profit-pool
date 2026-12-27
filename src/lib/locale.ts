export type Locale = "zh" | "en"

export const LANG_KEY = "ippl-lang"

export function readStoredLocale(): Locale {
  try {
    if (typeof localStorage === "undefined") return "zh"
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === "en" || saved === "zh") return saved
  } catch {
    return "zh"
  }
  return "zh"
}

export function storeLocale(locale: Locale) {
  try {
    if (typeof localStorage === "undefined") return
    localStorage.setItem(LANG_KEY, locale)
  } catch {
    // Private mode can reject the write. The in-memory choice still applies.
  }
}

export function htmlLang(locale: Locale): "zh-CN" | "en" {
  return locale === "en" ? "en" : "zh-CN"
}
