import { useContext } from "react"
import { messages } from "./messages.ts"
import { LocaleContext } from "./locale-state.ts"

export function useLocale() {
  return useContext(LocaleContext)
}

export function useT() {
  const { locale } = useLocale()
  return messages[locale]
}
