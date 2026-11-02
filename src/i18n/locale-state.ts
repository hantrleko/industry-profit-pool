import { createContext } from "react"
import type { Locale } from "../lib/locale.ts"

export const LocaleContext = createContext<{
  locale: Locale
  toggleLocale: () => void
}>({ locale: "zh", toggleLocale: () => {} })
