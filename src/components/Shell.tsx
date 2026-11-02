import { useEffect, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { fill } from "../i18n/messages.ts"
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
      <header className="sticky top-0 z-20 border-b border-line bg-bg/92 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.18em] text-copper">{t.brandKicker}</p>
            <h1 className="mt-1 font-serif text-2xl leading-tight text-paper md:text-3xl">{t.brandTitle}</h1>
            <p className="text-sm text-muted">{t.brandSub}</p>
          </div>
          <div className="flex items-start gap-3 md:max-w-sm md:flex-col md:items-end">
            <button
              type="button"
              id="lang"
              onClick={toggleLocale}
              className="shrink-0 rounded-full border border-copper/70 px-3 py-1 font-mono text-xs tracking-widest text-copper hover:bg-copper/10"
              aria-label={t.langAria}
              lang={locale === "en" ? "zh-CN" : "en"}
            >
              {t.langButton}
            </button>
            <p className="text-sm text-muted">{t.brandAside}</p>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3" aria-label={t.navLabel}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm",
                  isActive ? "border-copper bg-copper/15 text-paper" : "border-line text-muted hover:text-paper",
                )
              }
            >
              {item.label}
              <span className="ml-2 font-mono text-[10px] tracking-wider text-faint">{item.en}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="desk" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-6">
        {children}
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs leading-relaxed text-faint">{fill(t.footer, { date: compiled })}</footer>
    </div>
  )
}
