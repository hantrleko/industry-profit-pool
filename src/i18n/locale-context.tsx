import { useEffect, useState, type ReactNode } from "react"
import { htmlLang, readStoredLocale, storeLocale, type Locale } from "../lib/locale.ts"
import { LocaleContext } from "./locale-state.ts"

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(readStoredLocale)

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale)
  }, [locale])

  const toggleLocale = () => {
    setLocale((current) => {
      const next: Locale = current === "en" ? "zh" : "en"
      storeLocale(next)
      return next
    })
  }

  return <LocaleContext.Provider value={{ locale, toggleLocale }}>{children}</LocaleContext.Provider>
}
