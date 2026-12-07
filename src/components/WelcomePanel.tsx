import { useEffect, useRef, type KeyboardEvent } from "react"
import { Link } from "react-router-dom"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale } from "../i18n/use-t.ts"
import { htmlLang, type Locale } from "../lib/locale.ts"
import { useShareHash } from "../lib/use-share.ts"

const STEPS = ["welcomeStep1", "welcomeStep2", "welcomeStep3"] as const

const PATH = [
  { to: "/", key: "navChain" },
  { to: "/timeline", key: "navTimeline" },
  { to: "/judgments", key: "navJudgments" },
] as const

export function WelcomePanel({
  open,
  compiled,
  onDismiss,
}: {
  open: boolean
  compiled: string
  onDismiss: () => void
}) {
  const { locale } = useLocale()
  const ref = useRef<HTMLElement>(null)
  const primary = messages[locale]
  const secondaryLocale: Locale = locale === "en" ? "zh" : "en"
  const secondary = messages[secondaryLocale]
  const primaryLang = htmlLang(locale)
  const secondaryLang = htmlLang(secondaryLocale)
  const hash = useShareHash()

  useEffect(() => {
    if (!open) return
    ref.current?.focus()
  }, [open])

  if (!open) return null

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    onDismiss()
  }

  return (
    <div
      className="guide-backdrop no-print"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
    >
      <section
        id="welcome-guide"
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        tabIndex={-1}
        className="welcome-panel"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="kicker kicker-brand" lang={primaryLang}>
              {primary.welcomeKicker}
            </p>
            <h2 id="welcome-title" className="card-title mt-1" lang={primaryLang}>
              {primary.welcomeTitle}
            </h2>
          </div>
          <button
            type="button"
            className="btn press shrink-0"
            onClick={onDismiss}
            aria-label={`${primary.welcomeDismiss}. ${secondary.welcomeDismiss}`}
          >
            {primary.welcomeDismiss}
          </button>
        </div>
        <ol className="welcome-steps">
          {STEPS.map((key, index) => (
            <li key={key}>
              <span className="welcome-num" aria-hidden="true">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-paper" lang={primaryLang}>
                {fill(primary[key], { date: compiled })}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-5 border-t border-line pt-4">
          <p className="kicker kicker-brand" lang={primaryLang}>
            {primary.welcomePath}
          </p>
          <ul className="welcome-path">
            {PATH.map((item) => (
              <li key={item.to}>
                <Link to={{ pathname: item.to, hash }} onClick={onDismiss}>
                  <span lang={primaryLang}>{primary[item.key]}</span>
                  <span className="font-mono text-[10px] tracking-wider text-faint" lang={secondaryLang}>
                    {secondary[item.key]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-xs text-faint" lang={primaryLang}>
          {primary.welcomeEsc}
        </p>
      </section>
    </div>
  )
}
