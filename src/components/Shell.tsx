import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { FixtureShare } from "./FixtureShare.tsx"
import { WelcomePanel } from "./WelcomePanel.tsx"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { useChain } from "../lib/use-chain.ts"
import { cn } from "../lib/format.ts"
import { htmlLang, type Locale } from "../lib/locale.ts"
import {
  dismissOnboard,
  isOnboardDismissed,
  ONBOARD_STORAGE_KEY,
  reopenOnboard,
  type OnboardStore,
} from "../lib/onboarding.ts"
import { SIBLING_DESKS } from "../lib/siblings.ts"
import { DESK_VERSION, DESK_VERSION_LABEL, FAMILY_NAME, PAGES_HOME } from "../lib/site.ts"
import { useShareHash } from "../lib/use-share.ts"

function memoryStore(): OnboardStore {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

function browserStore(): OnboardStore {
  try {
    if (typeof localStorage === "undefined") return memoryStore()
    localStorage.getItem(ONBOARD_STORAGE_KEY)
    return localStorage
  } catch {
    return memoryStore()
  }
}

export function Shell({ children }: { children: ReactNode }) {
  const { locale, toggleLocale } = useLocale()
  const t = useT()
  const { pathname } = useLocation()
  const expectations = pathname.startsWith("/expectations")
  const researchLabel = locale === "zh" ? "股价要求" : "Implied growth"
  const state = useChain()
  const compiled = state.status === "ready" ? state.data.meta.compiledAt : "2026-11-02"
  const [store] = useState<OnboardStore>(() => browserStore())
  const [guideOpen, setGuideOpen] = useState(false)
  const [guideLive, setGuideLive] = useState("")
  const replayRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef(false)
  const secondaryLocale: Locale = locale === "en" ? "zh" : "en"
  const secondary = messages[secondaryLocale]
  const hash = useShareHash()

  // Keep onboarding storage contract wired cleanly when the user opens or dismisses the guide.
  void ONBOARD_STORAGE_KEY
  void isOnboardDismissed

  useEffect(() => {
    const page = expectations ? researchLabel :
      pathname.startsWith("/timeline")
        ? t.docTimeline
        : pathname.startsWith("/scenario")
          ? t.docScenario
          : pathname.startsWith("/report")
            ? t.docReport
            : pathname.startsWith("/judgments")
              ? t.docJudgments
              : t.docChain
    document.title = `${page} · ${t.brandTitle} · ${FAMILY_NAME}`
  }, [pathname, t, expectations, researchLabel])

  useEffect(() => {
    if (guideOpen || !returnFocus.current) return
    returnFocus.current = false
    replayRef.current?.focus()
  }, [guideOpen])

  const dismissGuide = useCallback(() => {
    try {
      dismissOnboard(store)
    } catch {
      // The panel still closes for this visit when storage is blocked.
    }
    returnFocus.current = true
    setGuideLive(messages[locale].onboardClosed)
    setGuideOpen(false)
  }, [locale, store])

  const replayGuide = () => {
    try {
      reopenOnboard(store)
    } catch {
      // The panel still opens in memory when storage is blocked.
    }
    setGuideLive("")
    if (guideOpen) {
      document.getElementById("welcome-guide")?.focus()
      return
    }
    setGuideOpen(true)
  }

  const nav = [
    { to: "/", label: t.navChain, en: t.navChainEn },
    { to: "/expectations", label: researchLabel, en: locale === "zh" ? "Expectations" : "股价要求" },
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
      <header className="desk-header">
        <div className="mx-auto max-w-6xl px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <p className="kicker kicker-brand">{t.brandKicker}</p>
              <span className="version-chip" title={DESK_VERSION}>
                {DESK_VERSION_LABEL}
              </span>
              <span className="hidden font-mono text-[11px] text-faint sm:inline">
                · {pathname.startsWith("/expectations/rolling") ? (locale === "zh" ? "滚动四季" : "Rolling study") : expectations ? (locale === "zh" ? "历史回放" : "Historical replay") : compiled}
              </span>
            </div>
            <div className="no-print flex shrink-0 items-center gap-2">
              <button
                type="button"
                id="replay-guide"
                ref={replayRef}
                onClick={replayGuide}
                className="replay-guide press"
                aria-expanded={guideOpen}
                aria-controls={guideOpen ? "welcome-guide" : undefined}
                aria-label={`${messages.zh.replayAria}。${messages.en.replayAria}`}
              >
                <span lang={htmlLang(locale)}>{t.replayGuide}</span>
              </button>
              <button
                type="button"
                id="lang"
                onClick={toggleLocale}
                className="lang-toggle press inline-flex min-h-9 shrink-0 items-center rounded-full border border-line bg-panel px-3 font-mono text-xs font-medium tracking-widest text-paper"
                aria-label={t.langAria}
                lang={locale === "en" ? "zh-CN" : "en"}
              >
                {t.langButton}
              </button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h1 className="desk-brand text-paper">{t.brandTitle}</h1>
            <p className="desk-sub">{t.brandSub}</p>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {t.langNow}
        </p>
      </header>
      <div className="nav-sticky no-print sticky top-0 z-30">
        <nav className="chart-scroll mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 md:px-6" aria-label={t.navLabel}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={{ pathname: item.to, hash }}
              end={item.to === "/"}
              className={({ isActive }) => cn("nav-link press", isActive && "nav-link-on")}
            >
              <span>{item.label}</span>
              <span className="ml-1.5 hidden font-mono text-[10px] tracking-wider text-faint sm:inline">{item.en}</span>
            </NavLink>
          ))}
          {!expectations && <span
            className="nav-date ml-auto hidden shrink-0 font-mono text-[11px] text-faint lg:inline"
            lang={htmlLang(locale)}
            title={fill(t.fixtureChip, { date: compiled })}
          >
            {compiled}
          </span>}
        </nav>
      </div>
      <main id="desk" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-6 outline-none md:px-6 md:py-8">
        {!expectations && state.status === "ready" ? <FixtureShare data={state.data} /> : null}
        <WelcomePanel open={guideOpen} compiled={compiled} onDismiss={dismissGuide} />
        {children}
      </main>
      <footer className="desk-footer no-print mx-auto max-w-6xl px-4 pb-12 text-xs leading-relaxed text-faint md:px-6">
        {expectations ? <>
          <p className="text-muted" lang={htmlLang(locale)}>{pathname.startsWith("/expectations/rolling")
            ? (locale==="zh" ? "仅比较三家公司的合并毛利。各公司财季不同，价格采用同一天的常规收盘价。估值情景仅供研究。"
              : "Consolidated gross profit of three companies, with different fiscal periods and a common close. Research scenarios only.")
            : locale==="zh"
            ? "历史回放使用研究时点已公开的年报。报价按交易时刻核对，价格佐证文件可能稍后发布。情景结果仅供研究。"
            : "Replay uses annual reports available by the cutoff. Filings may document a price later. Scenarios are for research only."}</p>
          <p className="mt-3 font-medium text-paper" lang={htmlLang(locale)}>{t.footerLead}</p>
        </> : <>
        <p className="fixture-chip mb-4 rounded-md px-3 py-2 text-xs" role="note" title={fill(secondary.fixtureChip, { date: compiled })}>
          <span lang={htmlLang(locale)}>{fill(t.fixtureChip, { date: compiled })}</span>
        </p>
        <p className="text-muted" lang={htmlLang(locale)}>{t.brandAside}</p>
        <p className="mt-3 font-medium text-paper" lang={htmlLang(locale)}>{t.footerLead}</p>
        <p className="mt-1" lang={htmlLang(locale)}>
          {fill(t.footer, { date: compiled })}
        </p>
        </>}
        <p className="mt-2">
          <a href={PAGES_HOME}>{PAGES_HOME}</a>
        </p>
        <nav className="sibling-strip mt-4 border-t border-line pt-4" aria-label={t.siblingLabel}>
          <p className="font-medium text-muted" lang={htmlLang(locale)}>{t.siblingLead}</p>
          <ul>
            {SIBLING_DESKS.map((desk) => (
              <li key={desk.id}>
                <a href={desk.href} rel="noreferrer">
                  {locale === "en" ? desk.nameEn : desk.nameZh}
                </a>
                <span className="sibling-note" lang={htmlLang(secondaryLocale)}>
                  {locale === "en" ? desk.nameZh : desk.nameEn}
                </span>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
      <p className="sr-only" aria-live="polite">
        {guideLive}
      </p>
    </div>
  )
}
