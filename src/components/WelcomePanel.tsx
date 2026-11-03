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
    <section
      id="welcome-guide"
      ref={ref}
      role="region"
      aria-labelledby="welcome-title"
      tabIndex={-1}
      className="welcome-panel no-print"
      onKeyDown={onKeyDown}
    >
      <div className="max-w-3xl">
        <p className="kicker kicker-brand" lang={primaryLang}>
          {primary.welcomeKicker}
        </p>
        <p className="mt-0.5 text-xs text-muted" lang={secondaryLang}>
          {secondary.welcomeKicker}
        </p>
        <h2 id="welcome-title" className="card-title mt-2">
          <span className="block" lang={primaryLang}>
            {primary.welcomeTitle}
          </span>
          <span className="mt-1 block text-sm font-normal text-muted" lang={secondaryLang}>
            {secondary.welcomeTitle}
          </span>
        </h2>
        <ol className="welcome-steps">
          {STEPS.map((key, index) => (
            <li key={key}>
              <span className="welcome-num" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <p lang={primaryLang}>{fill(primary[key], { date: compiled })}</p>
                <p className="mt-0.5 text-sm text-muted" lang={secondaryLang}>
                  {fill(secondary[key], { date: compiled })}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-4">
          <p className="kicker kicker-brand" lang={primaryLang}>
            {primary.welcomePath}
          </p>
          <p className="mt-0.5 text-xs text-muted" lang={secondaryLang}>
            {secondary.welcomePath}
          </p>
          <ul className="welcome-path">
            {PATH.map((item) => (
              <li key={item.to}>
                <Link to={{ pathname: item.to, hash }}>
                  <span lang={primaryLang}>{primary[item.key]}</span>
                  <span className="font-mono text-[10px] tracking-wider text-faint" lang={secondaryLang}>
                    {secondary[item.key]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-copper press"
            onClick={onDismiss}
            aria-label={`${primary.welcomeDismiss}. ${secondary.welcomeDismiss}`}
          >
            <span lang={primaryLang}>{primary.welcomeDismiss}</span>
            <span className="ml-2 font-mono text-[10px] tracking-wider text-faint" lang={secondaryLang}>
              {secondary.welcomeDismiss}
            </span>
          </button>
          <p className="text-xs text-faint">
            <span className="block" lang={primaryLang}>
              {primary.welcomeEsc}
            </span>
            <span className="block" lang={secondaryLang}>
              {secondary.welcomeEsc}
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
