import { ComparisonSetup } from "./ComparisonSetup.tsx"
import { isTicker } from "../industry/comparison.ts"
import { pointForPage } from "../industry/session.ts"
import { ResearchSetup } from "./ResearchSetup.tsx"
import type { Selection } from "../industry/contract.ts"
import type { ReturnPoint, YearChoice } from "../industry/session.ts"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useLocale, useT } from "../i18n/use-t.ts"
import { latestPoint, marginSeries, metricOf, poolRow, sortedPoints, toUsd, yoyRatio } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { capexIntensitySeries, profitCoverageSeries } from "../lib/cycle-analytics.ts"
import { formatPct, formatUsdMillion, formatValue } from "../lib/format.ts"
import { companyLabel, segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"
import { Sparkline } from "./Viz.tsx"

export function CompanySpotlight({
  data,
  companyId,
  onClose,
  study,
  year,
  lens,
}: {
  study?: Selection
  year?: YearChoice
  lens?: ReturnPoint["lens"]
  data: ChainFile
  companyId: string | null
  onClose: () => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const navigate = useNavigate()
  const ref = useRef<HTMLElement>(null)
  const [replay,setReplay] = useState(!!study)
  const historical = isTicker(companyId) && replay

  useEffect(() => {
    if (!companyId) return
    const trigger = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    ref.current?.focus({preventScroll:true})
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key !== "Tab" || !ref.current) return
      const items = Array.from(ref.current.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],input,select,summary"))
        .filter(node => node.getClientRects().length > 0)
      const first = items[0]
      const last = items[items.length-1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
      if (trigger instanceof HTMLElement && trigger !== document.body && trigger.isConnected) trigger.focus({preventScroll:true})
      else if (companyId === "nvda") document.getElementById("nvda-replay-open")?.focus({preventScroll:true})
    }
  }, [companyId, onClose])

  if (!companyId) return null
  const company = data.companies.find((item) => item.id === companyId)
  if (!company) return null

  const segment = data.segments.find((item) => item.id === company.segment)
  const color = SEGMENT_COLOR[company.segment]

  const revMetric = metricOf(company, "revenue")
  const revPt = latestPoint(company, "revenue")
  const revUsd = revPt && revMetric ? toUsd(revPt, revMetric.unit)?.usdMillion ?? null : null
  const pool = poolRow(company)
  const latestMargin = marginSeries(company).at(-1)
  const coverage = profitCoverageSeries(company).at(-1)?.value ?? null
  const intensity = capexIntensitySeries(company).at(-1)?.value ?? null

  const trendSpecs = [
    { id: "revenue", label: t.metricRevenue },
    { id: "grossMargin", label: t.metricMargin },
    { id: "capex", label: t.metricCapex },
    { id: "inventory", label: t.metricInventory },
  ] as const

  const sendToDuel = (side: "left" | "right") => {
    if (side === "left") patchShare({ duelLeft: company.id })
    else patchShare({ duelRight: company.id })
    onClose()
    window.requestAnimationFrame(() => {
      document.getElementById("duel-section")?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const openTimeline = () => {
    patchShare({ layer: company.segment, companies: [company.id] })
    onClose()
    navigate("/timeline")
  }

  return (
    <div
      className="drawer-backdrop no-print"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="spotlight-title"
        tabIndex={-1}
        className="drawer-panel space-y-5"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white"
                style={{ background: color }}
              >
                {segment ? segmentLabel(segment, locale) : company.segment}
              </span>
              <span className="font-mono text-xs text-faint">{company.ticker}</span>
            </div>
            <h2 id="spotlight-title" className="mt-2 font-serif text-2xl font-bold text-paper">
              {companyLabel(company, locale)}
            </h2>
            {!historical && <p className="mt-1 text-sm text-muted">{company.role}</p>}
          </div>
          <button type="button" className="btn press shrink-0" onClick={onClose}>
            {t.spotlightClose}
          </button>
        </div>

        {isTicker(companyId) ? (
          <div className="seg rs-switch" role="group" aria-label={locale === "zh" ? "资料时点" : "Information set"}>
            {[false,true].map(mode => <button type="button" key={String(mode)} aria-pressed={replay === mode}
              className={replay === mode ? "seg-btn press seg-btn-on" : "seg-btn press"} onClick={() => setReplay(mode)}>
              {mode ? (locale === "zh" ? "按研究日回放" : "Historical replay") : (locale === "zh" ? "最新概览" : "Latest overview")}
            </button>)}
          </div>
        ) : company.segment === "design" && (
          <p className="text-sm text-muted">{companyId === "qcom"
            ? (locale === "zh" ? "高通尚缺已核对的申报时点，暂不加入估值回放。" : "QCOM filing times are unverified.")
            : (locale === "zh" ? "此公司尚缺可核对的报价和年报。" : "Verified data is unavailable for this issuer.")}</p>
        )}
        {historical ? companyId === "nvda" ? <ResearchSetup data={data} initial={study} drawer year={year} lens={lens}/> :
          <ComparisonSetup drawer data={data} initial={study} target={companyId} resume={{...pointForPage(true,year,lens),companyId}}/> : <>
        {/* 4 Key KPI Tiles */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="font-mono text-[10.5px] text-faint">{t.colRevenue}</p>
            <p className="mt-1 font-mono text-lg font-bold text-paper">
              {revUsd !== null
                ? formatUsdMillion(revUsd, locale)
                : revPt && revMetric
                  ? formatValue(revPt.value, revMetric.unit, locale)
                  : "—"}
            </p>
            <p className="font-mono text-[10px] text-faint">{revPt?.fiscalLabel ?? "—"}</p>
          </div>
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="font-mono text-[10.5px] text-faint">
              {company.poolBasis === "grossProfit" ? t.grossProfit : t.operatingProfit}
            </p>
            <p className="mt-1 font-mono text-lg font-bold" style={{ color }}>
              {pool.usd ? formatUsdMillion(pool.usd.usdMillion, locale) : "—"}
            </p>
            <p className="font-mono text-[10px] text-faint">{pool.point.fiscalLabel}</p>
          </div>
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="font-mono text-[10.5px] text-faint">{t.metricMargin}</p>
            <p className="mt-1 font-mono text-lg font-bold text-paper">
              {latestMargin ? `${latestMargin.point.value.toFixed(1)}%` : "—"}
            </p>
            <p className="font-mono text-[10px] text-faint">
              {latestMargin?.operatingProxy ? t.smileProxy : latestMargin?.point.fiscalLabel ?? "—"}
            </p>
          </div>
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="font-mono text-[10.5px] text-faint">{t.duelCoverage}</p>
            <p className="mt-1 font-mono text-lg font-bold text-paper">
              {coverage !== null ? `${coverage.toFixed(2)}×` : "—"}
            </p>
            <p className="font-mono text-[10px] text-faint">
              {t.duelIntensity}: {intensity !== null ? `${intensity.toFixed(1)}%` : "—"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-copper press" onClick={() => sendToDuel("left")}>
            {t.spotlightSetLeft}
          </button>
          <button type="button" className="btn press" onClick={() => sendToDuel("right")}>
            {t.spotlightSetRight}
          </button>
          <button type="button" className="btn press" onClick={openTimeline}>
            {t.spotlightOpenTimeline}
          </button>
        </div>

        {/* 4-Metric Sparkline Grid */}
        <div className="space-y-2.5">
          <p className="kicker">{t.spotlightTrends}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {trendSpecs.map((spec) => {
              const metric = metricOf(company, spec.id)
              const pts = sortedPoints(metric)
              const last = pts.at(-1)
              const change = yoyRatio(company, spec.id)
              return (
                <div key={spec.id} className="rounded-lg border border-line bg-panel p-3">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium text-muted">{spec.label}</span>
                    {change ? (
                      <span
                        className="font-mono text-[10.5px] font-semibold"
                        style={{ color: change.ratio >= 0 ? "var(--color-sage)" : "var(--color-clay)" }}
                      >
                        {formatPct(change.ratio, locale)}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-2">
                    <p className="font-mono text-sm font-semibold text-paper">
                      {last && metric ? formatValue(last.value, metric.unit, locale) : "—"}
                    </p>
                    {pts.length >= 2 ? (
                      <Sparkline values={pts.map((item) => item.value)} color={color} label={`${company.ticker} ${spec.label}`} />
                    ) : null}
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-faint">
                    {pts.length > 0 ? `${pts[0]?.axisYear}–${last?.axisYear}` : t.blank}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Business Exposure & Risks */}
        <div className="space-y-3 border-t border-line pt-4 text-sm leading-relaxed">
          <p className="text-paper">
            <span className="font-semibold text-copper">{t.exposure}：</span>
            {company.exposure}
          </p>
          {company.risks.length > 0 ? (
            <div>
              <p className="kicker">{t.spotlightRisks}</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-muted">
                {company.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {company.anchors.length > 0 ? (
            <div className="space-y-2 rounded-lg border border-line bg-bg p-3 text-xs">
              <p className="kicker">{t.anchors}</p>
              {company.anchors.map((anchor) => (
                <div key={anchor.label}>
                  <p className="font-semibold text-paper">
                    {anchor.label}: {anchor.value}
                  </p>
                  <p className="mt-0.5 text-muted">{anchor.caution}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        </>}
      </aside>
    </div>
  )
}
