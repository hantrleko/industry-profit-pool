import { useEffect, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { useChain } from "../lib/use-chain.ts"
import { cn } from "../lib/format.ts"

export function Shell({ children }: { children: ReactNode }) {
  const { locale, toggleLocale } = useLocale()
  const t = useT()
  const { pathname } = useLocation()
  const state = useChain()
  const compiled = state.status === "ready" ? state.data.meta.compiledAt : "2026-11-02"

  useEffect(() => {
    const page =
      pathname.startsWith("/timeline")
        ? t.docTimeline
        : pathname.startsWith("/scenario")
          ? t.docScenario
          : pathname.startsWith("/report")
            ? t.docReport
            : pathname.startsWith("/judgments")
              ? t.docJudgments
              : t.docChain
    document.title = `${page} · ${t.brandTitle}`
  }, [pathname, t])

  const nav = [
    { to: "/", label: t.navChain, en: t.navChainEn },
    { to: "/timeline", label: t.navTimeline, en: t.navTimelineEn },
    { to: "/scenario", label: t.navScenario, en: t.navScenarioEn },
    { to: "/report", label: t.navReport, en: t.navReportEn },
    { to: "/judgments", label: t.navJudgments, en: t.navJudgmentsEn },
  ]

  return (
    <div className="min-h-screen">
      <a href="#desk" className="skip-link">
        {t.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 md:py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.16em] text-copper md:text-[11px]">{t.brandKicker}</p>
            <h1 className="mt-0.5 font-serif text-lg leading-tight text-paper md:text-3xl">{t.brandTitle}</h1>
            <p className="truncate text-xs text-muted sm:whitespace-normal sm:text-sm">{t.brandSub}</p>
          </div>
          <button
            type="button"
            id="lang"
            onClick={toggleLocale}
            className="lang-toggle no-print inline-flex min-h-11 shrink-0 items-center rounded-full border border-copper/70 px-3 font-mono text-xs tracking-widest text-copper hover:bg-copper/10"
            aria-label={t.langAria}
            lang={locale === "en" ? "zh-CN" : "en"}
          >
            {t.langButton}
          </button>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-2 text-xs leading-snug text-muted md:text-sm">{t.brandAside}</p>
        <nav className="chart-scroll no-print mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-1" aria-label={t.navLabel}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-sm",
                  isActive ? "border-copper bg-copper/15 text-paper" : "border-line text-muted hover:text-paper",
                )
              }
            >
              {item.label}
              <span className="ml-2 font-mono text-[10px] tracking-wider text-faint">{item.en}</span>
            </NavLink>
          ))}
        </nav>
        <p className="fixture-chip border-t border-copper/40 px-4 py-1.5 text-center text-[11px] leading-snug text-copper" role="note">
          <span className="block" lang="zh-CN">
            {fill(messages.zh.fixtureChip, { date: compiled })}
          </span>
          <span className="block" lang="en">
            {fill(messages.en.fixtureChip, { date: compiled })}
          </span>
        </p>
        <p className="sr-only" aria-live="polite">
          {t.langNow}
        </p>
      </header>
      <main id="desk" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-56 px-4 py-4 outline-none md:scroll-mt-48 md:py-6">
        {children}
      </main>
      <footer className="no-print mx-auto max-w-6xl px-4 pb-10 text-xs leading-relaxed text-faint">
        {fill(t.footer, { date: compiled })}
      </footer>
    </div>
  )
}
