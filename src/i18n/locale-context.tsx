import { useCallback, useEffect, useSyncExternalStore, type ReactNode } from "react"
import { htmlLang, storeLocale } from "../lib/locale.ts"
import { getShare, patchShare, subscribeShare } from "../lib/share.ts"
import { LocaleContext } from "./locale-state.ts"

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeShare, () => getShare().locale, () => getShare().locale)

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale)
    storeLocale(locale)
  }, [locale])

  const toggleLocale = useCallback(() => {
    const next = getShare().locale === "en" ? "zh" : "en"
    storeLocale(next)
    patchShare({ locale: next })
  }, [])

  return <LocaleContext.Provider value={{ locale, toggleLocale }}>{children}</LocaleContext.Provider>
}
