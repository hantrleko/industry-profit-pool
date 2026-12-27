import { DesignChange } from "../components/DesignChange.tsx"
import { example, type Selection } from "../industry/contract.ts"
import { validPoint, type ReturnPoint } from "../industry/session.ts"
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Link, useLocation } from "react-router-dom"
import { CompanyDuel } from "../components/CompanyDuel.tsx"
import { CycleCoupling } from "../components/CycleCoupling.tsx"
import { DiagnosisBanner } from "../components/DiagnosisBanner.tsx"
import { Fold, MethodNote } from "../components/Fold.tsx"
import { PoolBars } from "../components/PoolBars.tsx"
import { SmileCurve } from "../components/SmileCurve.tsx"
import { Gate, KindBadge } from "../components/States.tsx"
import { DeltaBar, ShareBar, Sparkline } from "../components/Viz.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { latestPoint, marginSeries, metricOf, poolRow, sortedPoints, toUsd, yoyRatio } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { companyInView, segmentsForView } from "../lib/cycle-analytics.ts"
import { cn, formatPct, formatUsdMillion, formatValue } from "../lib/format.ts"
import { chartTag, companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { lastSentence } from "../lib/lead.ts"
import { patchShare } from "../lib/share.ts"
import { nextTab } from "../lib/tabs.ts"
import { useShare, useShareHash } from "../lib/use-share.ts"
import type { ChainFile, Company, Segment, SegmentId } from "../lib/types.ts"

const CompanySpotlight = lazy(() => import("../components/CompanySpotlight.tsx").then(({ CompanySpotlight }) => ({default: CompanySpotlight})))

type HeroLens = "profit" | "revenue"
type YearChoice = "latest" | 2023 | 2024 | 2025
const YEAR_STEPS: readonly YearChoice[] = [2023, 2024, 2025, "latest"]

export function ChainPage() {
  return (
    <Gate>
      {(data) => <ChainDesk data={data} />}
    </Gate>
  )
}

function layerTotalUsd(
  companies: Company[],
  segmentId: SegmentId,
  lens: HeroLens,
  year: YearChoice,
): { usd: number; count: number } {
  let usd = 0
  let count = 0
  for (const company of companies) {
    if (company.segment !== segmentId) continue
    if (lens === "profit" && company.poolBasis !== "grossProfit") continue
    const metricId = lens === "profit" ? "grossProfit" : "revenue"
    const metric = metricOf(company, metricId)
    if (!metric) continue
    const pt = year === "latest" ? latestPoint(company, metricId) : metric.points.find((item) => item.axisYear === year)
    if (!pt) continue
    const converted = toUsd(pt, metric.unit)
    if (!converted || converted.usdMillion <= 0) continue
    usd += converted.usdMillion
    count += 1
  }
  return { usd, count }
}

function layerMedianMargin(data: ChainFile, id: SegmentId): number | null {
  const margins = data.companies
    .filter((company) => company.segment === id)
    .map((company) => marginSeries(company).at(-1)?.point.value)
    .filter((value): value is number => value !== undefined)
    .sort((a, b) => a - b)
  if (margins.length === 0) return null
  const mid = Math.floor(margins.length / 2)
  return margins.length % 2 === 1 ? margins[mid]! : (margins[mid - 1]! + margins[mid]!) / 2
}

function ChainDesk({ data }: { data: ChainFile }) {
  const share = useShare()
  const hash = useShareHash()
  const view = share.view
  const ORDER = segmentsForView(view)
  const activeSegmentId = ORDER.includes(share.segment) ? share.segment : "devices"
  const segmentId = activeSegmentId
  const location = useLocation()
  const [restored] = useState(() => {
    const point = location.state?.resume as ReturnPoint | undefined
    return validPoint(point) ? point : undefined
  })
  const [lens, setLens] = useState<HeroLens>(restored?.lens ?? "profit")
  const [yearMode, setYearMode] = useState<YearChoice>(restored?.year ?? "latest")
  const [playing, setPlaying] = useState(false)
  const [study,setStudy] = useState<Selection | undefined>(() => restored?.drawer ? location.state?.selection ?? example : undefined)
  const [spotlightId, setSpotlightId] = useState<string | null>(study ? restored?.companyId ?? "nvda" : null)
  const closeSpotlight = useCallback(() => {
    setStudy(undefined)
    setSpotlightId(null)
  },[setSpotlightId,setStudy])
  useLayoutEffect(() => {
    if (!restored) return
    let live = true
    const restore = () => window.scrollTo({top:restored.scroll,behavior:"instant"})
    restore()
    // A late font swap can change the height of the section above the original trigger.
    void document.fonts.ready.then(() => {
      if (live && restored.drawer && document.querySelector(".drawer-panel")) restore()
    })
    return () => { live = false }
  },[restored])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setYearMode((prev) => {
        const idx = YEAR_STEPS.indexOf(prev)
        const next = YEAR_STEPS[(idx + 1) % YEAR_STEPS.length] ?? "latest"
        if (next === "latest") setPlaying(false)
        return next
      })
    }, 1350)
    return () => window.clearInterval(timer)
  }, [playing])

  const setSegmentId = (id: SegmentId) => patchShare({ segment: id })
  const setView = (next: "five" | "baseline") => {
    const segment = next === "baseline" && !segmentsForView(next).includes(share.segment) ? "devices" : share.segment
    patchShare({ view: next, segment })
  }

  const segment = data.segments.find((item) => item.id === segmentId) ?? data.segments[0]
  const companies = data.companies.filter((company) => company.segment === segmentId)
  const visibleCompanies = data.companies.filter((company) => companyInView(company, view))
  const rows = visibleCompanies.map(poolRow)
  const { locale } = useLocale()
  const t = useT()

  const layerTotals = ORDER.map((id) => ({ id, ...layerTotalUsd(visibleCompanies, id, lens, yearMode) }))
  const grandTotalUsd = layerTotals.reduce((sum, item) => sum + item.usd, 0)
  const reportedCount = layerTotals.reduce((sum, item) => sum + item.count, 0)
  const shareByLayer = new Map(layerTotals.map((item) => [item.id, grandTotalUsd > 0 ? item.usd / grandTotalUsd : 0]))
  const usdByLayer = new Map(layerTotals.map((item) => [item.id, item.usd]))

  const chainGrid = ORDER.length === 5 ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-1 sm:grid-cols-3"

  if (!segment) return null

  const onChainKey = (event: KeyboardEvent<HTMLButtonElement>, id: SegmentId) => {
    const next = nextTab(ORDER, id, event.key)
    if (!next) return
    event.preventDefault()
    setSegmentId(next)
    window.requestAnimationFrame(() => document.getElementById(`chain-tab-${next}`)?.focus())
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    setYearMode(2023)
    setPlaying(true)
  }

  const yearLabel = yearMode === "latest" ? t.yearLatest : String(yearMode)

  return (
    <div className="swap-in space-y-8">
      {spotlightId && <Suspense fallback={<p className="sr-only" role="status">{locale === "zh" ? "正在打开公司详情" : "Opening company details"}</p>}>
        <CompanySpotlight key={spotlightId} data={data} companyId={spotlightId} onClose={closeSpotlight}
          study={study} year={yearMode} lens={lens}/>
      </Suspense>}

      {/* 1. Editorial Hero + Interactive Revenue-vs-Profit Theater & Year Scrubber */}
      <section className="hero-panel space-y-5 p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="kicker">{t.heroKicker}</p>
            <h2 className="hero-headline mt-1.5">{t.heroHeadline}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">{t.heroLede}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2" role="group" aria-label={t.viewLabel}>
            <div className="seg">
              <button
                type="button"
                className={cn("seg-btn press", view === "five" && "seg-btn-on")}
                aria-pressed={view === "five"}
                onClick={() => setView("five")}
              >
                {t.viewFive}
              </button>
              <button
                type="button"
                className={cn("seg-btn press", view === "baseline" && "seg-btn-on")}
                aria-pressed={view === "baseline"}
                onClick={() => setView("baseline")}
              >
                {t.viewBaseline}
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Controls Strip: Lens Switch (Profit vs Revenue) + Year Scrubber */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-bg px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="seg" role="group" aria-label={t.lensProfit}>
              <button
                type="button"
                className={cn("seg-btn press", lens === "profit" && "seg-btn-on")}
                aria-pressed={lens === "profit"}
                onClick={() => setLens("profit")}
              >
                {t.lensProfit}
              </button>
              <button
                type="button"
                className={cn("seg-btn press", lens === "revenue" && "seg-btn-on")}
                aria-pressed={lens === "revenue"}
                onClick={() => setLens("revenue")}
              >
                {t.lensRevenue}
              </button>
            </div>
            <span className="text-xs text-muted">
              {lens === "profit" ? t.lensHintProfit : t.lensHintRevenue}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {YEAR_STEPS.map((choice) => (
              <button
                key={String(choice)}
                type="button"
                className={cn("scrubber-btn press", yearMode === choice && "scrubber-btn-on")}
                aria-pressed={yearMode === choice}
                onClick={() => {
                  setPlaying(false)
                  setYearMode(choice)
                }}
              >
                {choice === "latest" ? t.yearLatest : choice}
              </button>
            ))}
            <button
              type="button"
              className={cn("scrubber-btn press", playing && "border-copper text-copper")}
              onClick={togglePlay}
            >
              {playing ? `❚❚ ${t.yearPause}` : `▶ ${t.yearPlay}`}
            </button>
          </div>
        </div>

        {/* Full-width Animated Proportional Split Bar */}
        {grandTotalUsd > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span className="font-medium text-paper">
                {yearLabel} · {lens === "profit" ? t.lensProfit : t.lensRevenue} · {formatUsdMillion(grandTotalUsd, locale)} ({reportedCount})
              </span>
              <span className="font-mono text-[11px] text-faint">{t.heroClickHint}</span>
            </div>
            <div className="hero-pool-bar" role="group" aria-label={`${yearLabel} ${lens}`}>
              {ORDER.map((id) => {
                const ratio = shareByLayer.get(id) ?? 0
                if (ratio <= 0) return null
                const item = data.segments.find((segmentItem) => segmentItem.id === id)
                const label = item ? segmentLabel(item, locale) : id
                const pctText = `${(ratio * 100).toFixed(1)}%`
                return (
                  <button
                    key={id}
                    type="button"
                    className="hero-pool-seg"
                    style={{
                      width: `${Math.max(ratio * 100, 1.4)}%`,
                      background: SEGMENT_COLOR[id],
                      opacity: segmentId === id ? 1 : 0.85,
                    }}
                    title={`${label} ${pctText}`}
                    aria-label={`${label} ${pctText}`}
                    onClick={() => setSegmentId(id)}
                  >
                    {ratio >= 0.12 ? `${label} ${pctText}` : ratio >= 0.05 ? pctText : ""}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {/* 5-Layer Connected Chain Cards with $100 Split & Clickable Company Pills */}
        <div className={cn("grid gap-2.5", chainGrid)} role="tablist" aria-label={t.chainTabs}>
          {ORDER.map((id, index) => {
            const item = data.segments.find((segmentItem) => segmentItem.id === id)
            const names = data.companies.filter((company) => company.segment === id)
            const layerUsd = usdByLayer.get(id) ?? 0
            const layerShare = shareByLayer.get(id) ?? 0
            const medianMargin = layerMedianMargin(data, id)
            if (!item) return null
            return (
              <div
                key={id}
                role="tab"
                id={`chain-tab-${id}`}
                aria-selected={segmentId === id}
                aria-controls="segment-panel"
                tabIndex={segmentId === id ? 0 : -1}
                onClick={() => setSegmentId(id)}
                onKeyDown={(event) => onChainKey(event as unknown as KeyboardEvent<HTMLButtonElement>, id)}
                className={cn("chain-card press", segmentId === id && "chain-card-on")}
                style={{ "--seg": SEGMENT_COLOR[id] } as CSSProperties}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] tracking-wider text-faint">0{index + 1}</span>
                    <span className="font-mono text-[10px] text-faint">{fill(t.heroFirmsShort, { count: String(names.length) })}</span>
                  </div>
                  <h3 className="card-title">{segmentLabel(item, locale)}</h3>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {names.map((company) => (
                      <button
                        key={company.id}
                        type="button"
                        className="ticker-pill"
                        title={companyLabel(company, locale)}
                        onClick={(event) => {
                          event.stopPropagation()
                          setSpotlightId(company.id)
                        }}
                      >
                        {chartTag(company)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 border-t border-line pt-2.5">
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-[11px] text-muted">{lens === "profit" ? t.perHundred : t.perHundredRev}</span>
                    <span className="font-mono text-lg font-bold" style={{ color: SEGMENT_COLOR[id] }}>
                      ${(layerShare * 100).toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-1">
                    <span className="text-[11px] text-muted">{t.heroMarginShort}</span>
                    <span className="font-mono text-xs font-semibold text-paper">
                      {medianMargin !== null ? `${medianMargin.toFixed(1)}%` : "—"}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-1">
                    <span className="text-[11px] text-muted">{lens === "profit" ? t.grossProfit : t.revenueScale}</span>
                    <span className="font-mono text-xs text-muted">
                      {layerUsd > 0 ? formatUsdMillion(layerUsd, locale) : "—"}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {ORDER.includes("design") && <DesignChange data={data} axis={yearMode === "latest" ? 2025 : yearMode}
        selected={segmentId === "design"} open={() => {setPlaying(false); setStudy(example); setSpotlightId("nvda")}} />}

      {/* 2. Three Editorial Discovery Cards */}
      <DiagnosisBanner data={data} view={view} />

      {/* 3. Signature Visual: Value-Chain Smile Curve */}
      <SmileCurve data={data} view={view} onSelectCompany={setSpotlightId} />

      {/* 4. Deep Obsidian Editorial Band: Head-to-Head Duel Arena */}
      <CompanyDuel data={data} onInspect={setSpotlightId} />

      {/* 5. Cycle Quadrant & Profit Pool Migration */}
      <CycleCoupling data={data} view={view} onSelectCompany={setSpotlightId} />

      {/* 6. Selected Layer Breakdown + Collapsible Company Table */}
      <SegmentDetail segment={segment} companies={companies} onInspect={setSpotlightId} />

      {/* 7. Full Profit Pool Bar Ranking */}
      <PoolBars rows={rows} highlight={segmentId} view={view} />

      {/* 8. Compact CTA to Scenario Sandbox */}
      <section className="panel flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-copper p-5 md:p-6">
        <div className="max-w-2xl">
          <p className="kicker">{t.scenarioCtaKicker}</p>
          <h2 className="card-title mt-1 text-xl">{t.scenarioCtaTitle}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.scenarioCtaBody}</p>
        </div>
        <Link to={{ pathname: "/scenario", hash }} className="btn btn-copper press shrink-0">
          {t.scenarioCtaBtn}
        </Link>
      </section>

      {/* 9. Collapsible Methodology & Scope Notes */}
      <MethodNote id="gaps" title={t.leftBlank} conclusion={t.concludeGaps}>
        <div className="grid gap-3 md:grid-cols-2">
          {data.gaps.map((gap) => (
            <article key={gap.topic}>
              <h3 className="font-semibold text-paper">{gap.topic}</h3>
              <p className="mt-1">{gap.detail}</p>
            </article>
          ))}
        </div>
        <p className="mt-3">
          {t.notInV1}: {data.meta.notInScope.join(locale === "en" ? "; " : "；")}.
        </p>
        <p className="mt-2 text-xs text-faint">
          {t.mapArrows} {data.meta.alignment}
        </p>
      </MethodNote>
    </div>
  )
}

function SegmentDetail({
  segment,
  companies,
  onInspect,
}: {
  segment: Segment
  companies: Company[]
  onInspect: (companyId: string) => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const color = SEGMENT_COLOR[segment.id]
  const revenue = companies.map((company) => {
    const metric = metricOf(company, "revenue")
    const point = latestPoint(company, "revenue")
    return { company, metric, point, usd: point && metric ? toUsd(point, metric.unit) : null }
  })
  const convertible = revenue.filter((item) => item.usd)
  const revenueSum = convertible.reduce((total, item) => total + (item.usd?.usdMillion ?? 0), 0)
  const revenueMax = Math.max(...revenue.map((item) => item.usd?.usdMillion ?? 0), 1)

  return (
    <section id="segment-panel" role="tabpanel" aria-labelledby={`chain-tab-${segment.id}`} key={segment.id} className="swap-in space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rounded-sm" style={{ background: color }} />
          <h2 className="section-title">{segmentLabel(segment, locale)}</h2>
          <span className="font-mono text-xs text-faint">{segmentKicker(segment, locale)}</span>
        </div>
        <span className="font-mono text-xs text-muted">
          {convertible.length > 0 ? fill(t.sampleSumLead, { amount: formatUsdMillion(revenueSum, locale) }) : t.sampleSumNone}
        </span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{segment.summary}</p>
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="panel p-4">
          <h3 className="kicker">{t.revenueScale}</h3>
          <ul className="meter-list mt-3">
            {revenue.map((item) => {
              const amount = item.point && item.metric ? formatValue(item.point.value, item.metric.unit, locale) : "—"
              const usd = item.usd?.usdMillion
              const fx = item.usd?.fxKind === "proxy" ? t.fxProxy : item.usd?.fxKind === "derived" ? t.fxDerived : ""
              return (
                <li key={item.company.id} className="meter-row">
                  <button
                    type="button"
                    className="meter-name text-left hover:text-copper hover:underline"
                    onClick={() => onInspect(item.company.id)}
                  >
                    {companyLabel(item.company, locale)}
                    {item.company.windowNote ? (
                      <span className="ml-1 text-clay" title={item.company.windowNote}>
                        *
                      </span>
                    ) : null}
                  </button>
                  <span className="meter-fig font-mono">
                    {usd != null ? formatUsdMillion(usd, locale) : amount}
                    <span className="text-faint">{item.point?.fiscalLabel ?? t.none}</span>
                    {fx ? <span className="text-faint">{fx}</span> : null}
                  </span>
                  <ShareBar
                    pct={usd != null ? (usd / revenueMax) * 100 : 0}
                    color={color}
                    label={`${companyLabel(item.company, locale)} ${usd != null ? formatUsdMillion(usd, locale) : amount}`}
                  />
                </li>
              )
            })}
          </ul>
        </article>
        <article className="panel p-4">
          <h3 className="kicker">{t.profitChange}</h3>
          <ul className="meter-list mt-3">
            {companies.map((company) => {
              const change = yoyRatio(company, company.poolBasis)
              const metric = metricOf(company, company.poolBasis)
              const values = sortedPoints(metric).map((point) => point.value)
              const basis = company.poolBasis === "grossProfit" ? t.grossProfit : t.operatingProfit
              const label = `${companyLabel(company, locale)} · ${basis}`
              return (
                <li key={company.id} className="meter-row">
                  <button
                    type="button"
                    className="meter-name text-left hover:text-copper hover:underline"
                    onClick={() => onInspect(company.id)}
                  >
                    {label}
                  </button>
                  <span className="meter-fig">
                    <Sparkline values={values} color={color} label={label} />
                    <span className="font-mono font-semibold">{change ? formatPct(change.ratio, locale) : "—"}</span>
                  </span>
                  {change ? <DeltaBar ratio={change.ratio} label={`${label} ${formatPct(change.ratio, locale)}`} /> : null}
                </li>
              )
            })}
          </ul>
        </article>
        <article className="panel p-4">
          <h3 className="kicker">{t.metricCapex}</h3>
          <ul className="meter-list mt-3">
            {companies.map((company) => {
              const metric = metricOf(company, "capex")
              const point = latestPoint(company, "capex")
              const values = sortedPoints(metric).map((item) => item.value)
              const change = yoyRatio(company, "capex")
              const name = companyLabel(company, locale)
              const amount = point && metric ? formatValue(point.value, metric.unit, locale) : "—"
              return (
                <li key={company.id} className="meter-row">
                  <button
                    type="button"
                    className="meter-name text-left hover:text-copper hover:underline"
                    onClick={() => onInspect(company.id)}
                  >
                    {name}
                  </button>
                  <span className="meter-fig">
                    <Sparkline values={values} color={color} label={`${name} ${t.metricCapex}`} />
                    <span className="font-mono">{amount}</span>
                    {change ? <span className="font-mono text-faint">{formatPct(change.ratio, locale)}</span> : null}
                  </span>
                  {change ? <DeltaBar ratio={change.ratio} label={`${name} ${t.metricCapex} ${formatPct(change.ratio, locale)}`} /> : null}
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-[11px] text-faint">{t.capexPaceNote}</p>
        </article>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <MethodNote id="layer" title={t.foldLayer} conclusion={lastSentence(segment.profitChange[0] ?? segment.summary)}>
          {segment.profitChange.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {segment.capacityRhythm.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul className="list-disc space-y-1 pl-4">
            {segment.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
          <p className="text-paper">{segment.leftOut}</p>
          {companies
            .filter((company) => company.windowNote)
            .map((company) => (
              <p key={company.id}>
                <span className="text-clay">* </span>
                {companyLabel(company, locale)}: {company.windowNote}
              </p>
            ))}
        </MethodNote>
        <Fold id="companies" title={t.companiesInLayer}>
          <CompanyTable companies={companies} />
        </Fold>
      </div>
    </section>
  )
}

function CompanyTable({ companies }: { companies: Company[] }) {
  const { locale } = useLocale()
  const t = useT()
  return (
    <div className="space-y-3">
      <p className="text-xs text-faint">{t.scrollHint}</p>
      <div className="table-frame chart-scroll">
        <table className="data-table min-w-[780px]">
          <thead>
            <tr>
              <th>{t.colCompany}</th>
              <th>{t.colRevenue}</th>
              <th>{t.colPool}</th>
              <th>{t.colCapex}</th>
              <th>{t.colInventory}</th>
              <th>{t.colBlank}</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id}>
                <td>
                  <p className="font-medium text-paper">{companyLabel(company, locale)}</p>
                  <p className="font-mono text-xs text-faint">{company.ticker}</p>
                  <p className="mt-1 text-xs text-muted">{company.role}</p>
                </td>
                <td>
                  <MetricCell company={company} id="revenue" />
                </td>
                <td>
                  <MetricCell company={company} id={company.poolBasis} />
                  {company.poolBasis === "grossProfit" ? (
                    <div className="mt-2">
                      <MetricCell company={company} id="operatingProfit" optional />
                    </div>
                  ) : null}
                </td>
                <td>
                  <MetricCell company={company} id="capex" />
                </td>
                <td>
                  <MetricCell company={company} id="inventory" />
                </td>
                <td className="text-muted">
                  <p>{t.ordersBlank} —</p>
                  <p>{t.capacityBlank} —</p>
                  <p className="mt-1 text-xs text-faint">{metricOf(company, "orders")?.gap}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-2">
        {companies.map((company) => (
          <Fold
            key={company.id}
            id={`co-${company.id}`}
            title={
              <>
                {companyLabel(company, locale)}
                <span className="ml-2 font-mono text-xs text-faint">{t.dossier}</span>
              </>
            }
          >
            <div className="space-y-2">
              <p>
                <span className="font-semibold text-copper">{t.exposure}. </span>
                {company.exposure}
              </p>
              <ul className="list-disc space-y-1 pl-4">
                {company.metrics.map((metric) => (
                  <li key={metric.id}>
                    {metric.definition}
                    {metric.points.length === 0 && metric.gap ? <span className="mt-0.5 block text-xs text-faint">{metric.gap}</span> : null}
                  </li>
                ))}
              </ul>
              <ul className="list-disc space-y-1 pl-4">
                {company.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
              {company.anchors.length > 0 ? (
                <ul className="space-y-2">
                  {company.anchors.map((anchor) => (
                    <li key={anchor.label}>
                      <span className="font-semibold text-copper">{t.anchors}: {anchor.label}. </span>
                      <span className="text-paper">{anchor.value}</span>
                      <span className="mt-1 block text-xs text-faint">{anchor.caution}</span>
                      <span className="mt-1 block text-xs">{anchor.source}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Fold>
        ))}
      </div>
    </div>
  )
}

function MetricCell({ company, id, optional }: { company: Company; id: string; optional?: boolean }) {
  const { locale } = useLocale()
  const t = useT()
  const metric = metricOf(company, id)
  const point = latestPoint(company, id)
  if (!metric || !point) {
    if (optional) return null
    return (
      <p className="text-muted">
        — <span className="text-xs text-faint">{metric?.gap ?? t.blank}</span>
      </p>
    )
  }
  const values = sortedPoints(metric).map((item) => item.value)
  return (
    <div>
      <div className="flex items-center gap-2">
        <Sparkline values={values} label={`${companyLabel(company, locale)} ${point.fiscalLabel}`} />
        <p className="font-mono font-medium text-paper">{formatValue(point.value, metric.unit, locale)}</p>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
        <span>{point.fiscalLabel}</span>
        <KindBadge kind={point.kind} />
      </p>
    </div>
  )
}
