import { useState, type KeyboardEvent } from "react"
import { AnnualChart } from "../components/AnnualChart.tsx"
import { Callout, Gate, KindBadge } from "../components/States.tsx"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { axisScale, formatValue } from "../lib/format.ts"
import { gapText, indexSeries, plotMetric, sameUnit, type PlotSeries } from "../lib/analytics.ts"
import { companyLabel } from "../lib/labels.ts"
import { nextTab } from "../lib/tabs.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"

const METRICS = ["revenue", "grossMargin", "inventory", "capex", "capacity", "orders"] as const
const LAYERS = ["materials", "devices", "systems", "all"] as const

export function TimelinePage() {
  return <Gate>{(data) => <TimelineDesk data={data} />}</Gate>
}

function TimelineDesk({ data }: { data: ChainFile }) {
  const [segment, setSegment] = useState<SegmentId | "all">("devices")
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("grossMargin")
  const [align, setAlign] = useState<"calendar" | "fiscal">("calendar")
  const [scale, setScale] = useState<"index" | "level">("index")
  const [outputProxy, setOutputProxy] = useState(false)
  const [picked, setPicked] = useState<string[] | null>(null)
  const { locale } = useLocale()
  const t = useT()

  const metricLabel: Record<(typeof METRICS)[number], string> = {
    revenue: t.metricRevenue,
    grossMargin: t.metricMargin,
    inventory: t.metricInventory,
    capex: t.metricCapex,
    capacity: t.metricCapacity,
    orders: t.metricOrders,
  }
  const segmentLabelText = (id: SegmentId | "all") =>
    id === "materials" ? t.segMaterials : id === "devices" ? t.segDevices : id === "systems" ? t.segSystems : t.segAll

  const pool = segment === "all" ? data.companies : data.companies.filter((company) => company.segment === segment)
  const selectedIds = picked ?? pool.map((company) => company.id)
  const selected = pool.filter((company) => selectedIds.includes(company.id))

  const plottedMetric = metric === "capacity" && outputProxy ? "waferShipments" : metric
  const blank = metric === "orders" || (metric === "capacity" && !outputProxy)
  const rawSeries = blank || selected.length === 0 ? [] : plotMetric(selected, plottedMetric, align)
  const levelUnit = sameUnit(rawSeries)
  const canUseLevel = Boolean(levelUnit) && metric !== "grossMargin" && metric !== "orders" && metric !== "capacity"
  const useIndex =
    !blank &&
    plottedMetric !== "grossMargin" &&
    plottedMetric !== "waferShipments" &&
    (scale === "index" || !levelUnit)
  const indexed = useIndex ? rawSeries.map(indexSeries) : rawSeries
  const dropped = useIndex
    ? rawSeries.filter((series, index) => series.points.length > 0 && (indexed[index]?.points.length ?? 0) === 0)
    : []
  const series: PlotSeries[] = indexed
  const axisValues = series.flatMap((item) => item.points.map((point) => point.y))
  const unit = series.find((item) => item.unit)?.unit ?? ""
  const axis = axisScale(unit, axisValues, locale)
  const yFormat = (value: number) => axis.format(value)
  const chooseMetric = (id: (typeof METRICS)[number]) => {
    setMetric(id)
    setScale(id === "grossMargin" ? "level" : "index")
  }
  const onMetricKey = (event: KeyboardEvent<HTMLButtonElement>, id: (typeof METRICS)[number]) => {
    const next = nextTab(METRICS, id, event.key)
    if (!next) return
    event.preventDefault()
    chooseMetric(next)
    window.requestAnimationFrame(() => document.getElementById(`metric-tab-${next}`)?.focus())
  }
  const onLayerKey = (event: KeyboardEvent<HTMLButtonElement>, id: (typeof LAYERS)[number]) => {
    const next = nextTab(LAYERS, id, event.key)
    if (!next) return
    event.preventDefault()
    setSegment(next)
    setPicked(null)
    window.requestAnimationFrame(() => document.getElementById(`layer-tab-${next}`)?.focus())
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl">{t.timelineTitle}</h2>
        <p className="text-sm text-muted">{data.meta.alignment}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.metricTabs}>
        {METRICS.map((id) => (
          <button
            key={id}
            id={`metric-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={metric === id}
            aria-controls="timeline-panel"
            tabIndex={metric === id ? 0 : -1}
            className={`inline-flex min-h-11 items-center rounded-full border px-3 text-sm ${metric === id ? "border-copper text-paper" : "border-line text-muted"}`}
            onClick={() => chooseMetric(id)}
            onKeyDown={(event) => onMetricKey(event, id)}
          >
            {metricLabel[id]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.segmentTabs}>
        {LAYERS.map((id) => (
          <button
            key={id}
            id={`layer-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={segment === id}
            aria-controls="timeline-panel"
            tabIndex={segment === id ? 0 : -1}
            className={`inline-flex min-h-11 items-center rounded-full border px-3 text-sm ${segment === id ? "border-copper text-paper" : "border-line text-muted"}`}
            onClick={() => {
              setSegment(id)
              setPicked(null)
            }}
            onKeyDown={(event) => onLayerKey(event, id)}
          >
            {segmentLabelText(id)}
          </button>
        ))}
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">{t.legendCompanies}</legend>
        {pool.map((company) => {
          const on = selectedIds.includes(company.id)
          return (
            <label
              key={company.id}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3 text-sm ${on ? "border-line bg-panel text-paper" : "border-line text-faint"}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => {
                  const current = new Set(selectedIds)
                  if (current.has(company.id)) current.delete(company.id)
                  else current.add(company.id)
                  setPicked([...current])
                }}
              />
              {companyLabel(company, locale)}
            </label>
          )
        })}
      </fieldset>
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          aria-pressed={align === "calendar"}
          className={`inline-flex min-h-11 items-center rounded border px-3 ${align === "calendar" ? "border-copper text-paper" : "border-line text-muted"}`}
          onClick={() => setAlign("calendar")}
        >
          {t.alignCalendar}
        </button>
        <button
          type="button"
          aria-pressed={align === "fiscal"}
          className={`inline-flex min-h-11 items-center rounded border px-3 ${align === "fiscal" ? "border-copper text-paper" : "border-line text-muted"}`}
          onClick={() => setAlign("fiscal")}
        >
          {t.alignFiscal}
        </button>
        {canUseLevel ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded border border-line px-3 text-muted"
            onClick={() => setScale((value) => (value === "index" ? "level" : "index"))}
          >
            {useIndex ? t.scaleIndex : t.scaleLevel}
          </button>
        ) : null}
      </div>
      {align === "fiscal" ? (
        <Callout title={t.fiscalWarningTitle}>
          <p>{t.fiscalWarningBody}</p>
        </Callout>
      ) : null}
      {!blank && !canUseLevel && metric !== "grossMargin" && metric !== "capacity" ? (
        <Callout title={t.scaleIndex}>
          <p>{t.mixedCurrency}</p>
        </Callout>
      ) : null}
      {metric === "capacity" ? (
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" checked={outputProxy} onChange={(event) => setOutputProxy(event.target.checked)} />
          <span>{t.outputProxy}</span>
        </label>
      ) : null}
      <div id="timeline-panel" role="tabpanel" aria-labelledby={`metric-tab-${metric}`}>
      {selected.length === 0 ? (
        <p role="status" aria-live="polite" className="rounded-lg border border-dashed border-line bg-panel px-4 py-6 text-sm text-muted">
          {t.noCompanies}
        </p>
      ) : blank ? (
        <EmptyLane
          kind={metric === "orders" ? "orders" : "capacity"}
          compiledAt={data.meta.compiledAt}
          companies={selected}
          onCapex={metric === "capacity" ? () => chooseMetric("capex") : undefined}
        />
      ) : (
        <>
          {metric === "capacity" && outputProxy ? <p className="text-sm text-copper">{t.proxyBanner}</p> : null}
          {dropped.length > 0 ? (
            <p className="text-sm text-clay">
              {fill(t.droppedIndex, { names: dropped.map((item) => companyLabel(item.company, locale)).join(locale === "en" ? ", " : "、") })}
            </p>
          ) : null}
          {series.every((item) => item.points.length === 0) ? (
            <p role="status" aria-live="polite" className="text-sm text-muted">
              {t.noPoints}
            </p>
          ) : (
            <div className="rounded-lg border border-line bg-panel p-3">
              <AnnualChart series={series} yFormat={yFormat} unitCaption={axis.caption} />
            </div>
          )}
          <p className="text-xs text-faint">{t.chartNote}</p>
          <SeriesTable series={rawSeries} />
          <ul className="space-y-1 text-sm text-muted">
            {selected
              .filter((company) => gapText(company, plottedMetric))
              .map((company) => (
                <li key={company.id}>
                  {companyLabel(company, locale)}: {gapText(company, plottedMetric)}
                </li>
              ))}
          </ul>
        </>
      )}
      </div>
    </div>
  )
}

function EmptyLane({
  kind,
  compiledAt,
  companies,
  onCapex,
}: {
  kind: "orders" | "capacity"
  compiledAt: string
  companies: ChainFile["companies"]
  onCapex?: () => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const titleKey = kind === "orders" ? "emptyOrdersTitle" : "emptyCapacityTitle"
  const bodyKey = kind === "orders" ? "emptyOrdersBody" : "emptyCapacityBody"
  const primary = locale === "en" ? messages.en : messages.zh
  const secondary = locale === "en" ? messages.zh : messages.en
  return (
    <section role="status" aria-live="polite" className="rounded-lg border border-dashed border-line bg-panel px-4 py-6">
      <h3 className="font-serif text-xl">{primary[titleKey]}</h3>
      <p className="mt-2 max-w-2xl text-sm text-paper" lang={locale === "en" ? "en" : "zh-CN"}>
        {fill(primary[bodyKey], { date: compiledAt })}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-muted" lang={locale === "en" ? "zh-CN" : "en"}>
        {fill(secondary[bodyKey], { date: compiledAt })}
      </p>
      {onCapex ? (
        <button type="button" onClick={onCapex} className="mt-3 inline-flex min-h-11 items-center rounded border border-line px-3 text-sm text-paper">
          {t.showCapex}
        </button>
      ) : null}
      <ul className="mt-4 space-y-2 text-sm">
        {companies.map((company) => (
          <li key={company.id}>
            <span className="text-paper">{companyLabel(company, locale)}</span>
            <span className="ml-2 text-muted">{gapText(company, kind)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SeriesTable({ series }: { series: PlotSeries[] }) {
  const { locale } = useLocale()
  const t = useT()
  const rows = series.flatMap((item) =>
    item.points.map((point) => ({
      company: companyLabel(item.company, locale),
      unit: item.unit,
      point,
    })),
  )
  if (rows.length === 0) {
    return (
      <p role="status" className="text-sm text-muted">
        {t.noPoints}
      </p>
    )
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <p className="px-3 pt-2 text-xs text-faint">{t.scrollHint}</p>
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-panel-2 text-xs text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">{t.colCompany}</th>
            <th className="px-3 py-2 font-medium">{t.colFiscal}</th>
            <th className="px-3 py-2 font-medium">{t.colPeriod}</th>
            <th className="px-3 py-2 font-medium">{t.colValue}</th>
            <th className="px-3 py-2 font-medium">{t.colKind}</th>
            <th className="px-3 py-2 font-medium">{t.colSource}</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => a.point.periodEnd.localeCompare(b.point.periodEnd) || a.company.localeCompare(b.company, locale === "en" ? "en" : "zh"))
            .map((row) => (
              <tr key={`${row.company}-${row.point.periodEnd}-${row.point.kind}`} className="border-t border-line align-top">
                <td className="px-3 py-2">{row.company}</td>
                <td className="px-3 py-2">{row.point.fiscalLabel}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.point.periodEnd}</td>
                <td className="px-3 py-2 font-mono">{formatValue(row.point.y, row.unit, locale)}</td>
                <td className="px-3 py-2">
                  <KindBadge kind={row.point.kind} />
                </td>
                <td className="px-3 py-2 text-xs text-muted">
                  {row.point.source}
                  {row.point.note ? <span className="mt-1 block">{row.point.note}</span> : null}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
