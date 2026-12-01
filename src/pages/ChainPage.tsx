import { Fragment, type CSSProperties, type KeyboardEvent } from "react"
import { Fold, MethodNote } from "../components/Fold.tsx"
import { PoolBars } from "../components/PoolBars.tsx"
import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { Gate, KindBadge, NextStep } from "../components/States.tsx"
import { DeltaBar, ShareBar, Sparkline } from "../components/Viz.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { latestPoint, metricOf, poolRow, sortedPoints, toUsd, yoyRatio } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { segmentsForView } from "../lib/cycle-analytics.ts"
import { cn, formatPct, formatUsdMillion, formatValue } from "../lib/format.ts"
import { companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { lastSentence } from "../lib/lead.ts"
import { applySharedShock, patchShare } from "../lib/share.ts"
import { nextTab } from "../lib/tabs.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile, Company, Segment, SegmentId } from "../lib/types.ts"
import { CycleCoupling } from "../components/CycleCoupling.tsx"
import { CompanyDuel } from "../components/CompanyDuel.tsx"
import { DiagnosisBanner } from "../components/DiagnosisBanner.tsx"
import { SmileCurve } from "../components/SmileCurve.tsx"

export function ChainPage() {
  return (
    <Gate>
      {(data) => <ChainDesk data={data} />}
    </Gate>
  )
}

function layerRevenueUsd(data: ChainFile, id: SegmentId): number {
  return data.companies
    .filter((company) => company.segment === id)
    .reduce((total, company) => {
      const metric = metricOf(company, "revenue")
      const point = latestPoint(company, "revenue")
      const usd = point && metric ? toUsd(point, metric.unit) : null
      return total + (usd?.usdMillion ?? 0)
    }, 0)
}

function ChainDesk({ data }: { data: ChainFile }) {
  const share = useShare()
  const view = share.view
  const ORDER = segmentsForView(view)
  const activeSegmentId = ORDER.includes(share.segment) ? share.segment : "devices"
  const segmentId = activeSegmentId
  const setSegmentId = (id: SegmentId) => patchShare({ segment: id })
  const setView = (next: "five" | "baseline") => {
    const segment = next === "baseline" && !segmentsForView(next).includes(share.segment) ? "devices" : share.segment
    patchShare({ view: next, segment })
  }
  const segment = data.segments.find((item) => item.id === segmentId) ?? data.segments[0]
  const companies = data.companies.filter((company) => company.segment === segmentId)
  const rows = data.companies.filter((company) => ORDER.includes(company.segment)).map(poolRow)
  const { locale } = useLocale()
  const t = useT()
  const revenueByLayer = ORDER.map((id) => layerRevenueUsd(data, id))
  const revenueMax = Math.max(...revenueByLayer, 1)
  const chainGrid =
    ORDER.length === 5
      ? "lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]"
      : "lg:grid-cols-[1fr_auto_1fr_auto_1fr]"
  if (!segment) return null
  const onChainKey = (event: KeyboardEvent<HTMLButtonElement>, id: SegmentId) => {
    const next = nextTab(ORDER, id, event.key)
    if (!next) return
    event.preventDefault()
    setSegmentId(next)
    window.requestAnimationFrame(() => document.getElementById(`chain-tab-${next}`)?.focus())
  }

  return (
    <div className="swap-in space-y-6">
      <DiagnosisBanner data={data} view={view} />
      <MethodNote id="read-chain" title={t.foldRead} conclusion={t.concludeChain}>
        <p>
          {t.mapArrows} {data.meta.alignment}
        </p>
      </MethodNote>
      <NextStep to="/timeline">{t.nextChain}</NextStep>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.viewLabel}>
        <span className="text-sm text-muted">{t.viewLabel}</span>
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
      <p className="text-xs text-faint lg:hidden">{t.chartScrollHint}</p>
      <div
        className={cn(
          "chart-scroll -mx-4 flex snap-x snap-mandatory items-stretch gap-2 px-4 pb-2 lg:mx-0 lg:grid lg:snap-none lg:items-stretch lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0",
          chainGrid,
        )}
        role="tablist"
        aria-label={t.chainTabs}
      >
        {ORDER.map((id, index) => {
          const item = data.segments.find((segmentItem) => segmentItem.id === id)
          const names = data.companies.filter((company) => company.segment === id)
          const revenueUsd = revenueByLayer[index] ?? 0
          if (!item) return null
          return (
            <Fragment key={id}>
              {index > 0 ? (
                <div aria-hidden className="flex w-8 shrink-0 items-center justify-center text-faint lg:w-auto lg:flex-col lg:gap-1">
                  <span className="hidden font-mono text-[11px] tracking-widest lg:inline">{t.productFlow}</span>
                  <span className="flow-mark" aria-hidden="true">→</span>
                </div>
              ) : null}
              <button
                type="button"
                id={`chain-tab-${id}`}
                role="tab"
                aria-selected={segmentId === id}
                aria-controls="segment-panel"
                tabIndex={segmentId === id ? 0 : -1}
                onClick={() => setSegmentId(id)}
                onKeyDown={(event) => onChainKey(event, id)}
                className={cn("chain-card press", segmentId === id && "chain-card-on")}
                style={{ "--seg": SEGMENT_COLOR[id] } as CSSProperties}
              >
                <p className="font-mono text-[11px] tracking-widest text-faint">{segmentKicker(item, locale)}</p>
                <h2 className="card-title">{segmentLabel(item, locale)}</h2>
                <p className="mt-2 truncate font-mono text-[11px] text-faint">{names.map((company) => company.ticker).join(" · ")}</p>
                <p className="mt-1 font-mono text-sm text-paper">{revenueUsd > 0 ? formatUsdMillion(revenueUsd, locale) : "—"}</p>
                <div className="chain-meter">
                  <ShareBar
                    pct={(revenueUsd / revenueMax) * 100}
                    color={SEGMENT_COLOR[id]}
                    label={`${segmentLabel(item, locale)} ${revenueUsd > 0 ? formatUsdMillion(revenueUsd, locale) : t.sampleSumNone}`}
                  />
                </div>
              </button>
            </Fragment>
          )
        })}
      </div>
      <CycleCoupling data={data} view={view} />
      <SmileCurve data={data} view={view} />
      <CompanyDuel data={data} />
      <SegmentDetail segment={segment} companies={companies} />
      <PoolBars rows={rows} highlight={segmentId} view={view} />
      <ScenarioBoard
        data={data}
        highlight={segmentId}
        detail={false}
        shock={share.shock}
        onShock={(next) => applySharedShock(data.scenario, next)}
      />
      <Fold id="companies" title={t.companiesInLayer}>
        <CompanyTable companies={companies} />
      </Fold>
      <MethodNote id="gaps" title={t.leftBlank} conclusion={t.concludeGaps}>
        <div className="grid gap-3 md:grid-cols-2">
          {data.gaps.map((gap) => (
            <article key={gap.topic}>
              <h3 className="font-medium text-paper">{gap.topic}</h3>
              <p className="mt-1">{gap.detail}</p>
            </article>
          ))}
        </div>
        <p className="mt-3">
          {t.notInV1}: {data.meta.notInScope.join(locale === "en" ? "; " : "；")}.
        </p>
      </MethodNote>
    </div>
  )
}

function SegmentDetail({ segment, companies }: { segment: Segment; companies: Company[] }) {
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
      <h2 className="section-title">{segmentLabel(segment, locale)}</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        <article className="panel p-4">
          <h3 className="kicker">{t.revenueScale}</h3>
          <ul className="meter-list mt-3">
            {revenue.map((item) => {
              const amount = item.point && item.metric ? formatValue(item.point.value, item.metric.unit, locale) : "—"
              const usd = item.usd?.usdMillion
              const fx = item.usd?.fxKind === "proxy" ? t.fxProxy : item.usd?.fxKind === "derived" ? t.fxDerived : ""
              return (
                <li key={item.company.id} className="meter-row">
                  <span className="meter-name">
                    {companyLabel(item.company, locale)}
                    {item.company.windowNote ? (
                      <span className="ml-1 text-clay" title={item.company.windowNote}>
                        *
                      </span>
                    ) : null}
                  </span>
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
              const label = `${companyLabel(company, locale)} ${basis}`
              return (
                <li key={company.id} className="meter-row">
                  <span className="meter-name">{label}</span>
                  <span className="meter-fig">
                    <Sparkline values={values} color={color} label={label} />
                    <span className="font-mono">{change ? formatPct(change.ratio, locale) : "—"}</span>
                  </span>
                  {change ? <DeltaBar ratio={change.ratio} label={`${label} ${formatPct(change.ratio, locale)}`} /> : null}
                </li>
              )
            })}
          </ul>
        </article>
        <article className="panel p-4 lg:col-span-2">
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
                  <span className="meter-name">{name}</span>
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
          <p className="mt-3 text-xs text-faint">{t.capexPaceNote}</p>
        </article>
      </div>
      <MethodNote id="layer" title={t.foldLayer} conclusion={lastSentence(segment.summary)}>
        <p>{segment.summary}</p>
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
      <MethodNote
        id="sample"
        title={t.foldSample}
        conclusion={convertible.length > 0 ? fill(t.sampleSumLead, { amount: formatUsdMillion(revenueSum, locale) }) : t.sampleSumNone}
      >
        <p>
          {convertible.length > 0 ? fill(t.sampleSum, { amount: formatUsdMillion(revenueSum, locale) }) : t.sampleSumNone}
          {convertible.length !== revenue.length ? ` ${t.noBridgeExcluded}` : ""}
        </p>
      </MethodNote>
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
        <table className="data-table min-w-[860px]">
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
                  <p>{companyLabel(company, locale)}</p>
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
                <span className="text-copper">{t.exposure}. </span>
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
                      <span className="text-copper">{t.anchors}: {anchor.label}. </span>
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
        <p className="font-mono">{formatValue(point.value, metric.unit, locale)}</p>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
        <span>{point.fiscalLabel}</span>
        <KindBadge kind={point.kind} />
      </p>
    </div>
  )
}
